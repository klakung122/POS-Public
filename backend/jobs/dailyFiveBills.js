import cron from 'node-cron'
import db from '../db.js'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc.js'
import tz from 'dayjs/plugin/timezone.js'
dayjs.extend(utc); dayjs.extend(tz)

const TZ = 'Asia/Bangkok'
const BILLS_PER_DAY = 5
const ITEMS_PER_BILL = 5
const BILL_STATUS = 'completed'

const q = (conn, sql, params = []) => conn.query(sql, params)

function billName(bkkDate, seq) {
    return `BLL${bkkDate.format('DDMMYY')}${String(seq).padStart(2, '0')}`
}

function applyRounding(total, mode = 'none') {
    let rounded = total
    if (mode === 'nearest') rounded = Math.round(total)
    else if (mode === 'up') rounded = Math.ceil(total)
    else if (mode === 'down') rounded = Math.floor(total)
    const roundingAmount = +(rounded - total).toFixed(2)
    return { finalPrice: +(+rounded).toFixed(2), roundingAmount }
}

async function loadBillSettings(conn) {
    const [vatRows] = await q(conn, "SELECT status,value,mode FROM settings WHERE name='vat_percent' LIMIT 1")
    const [scRows] = await q(conn, "SELECT status,value FROM settings WHERE name='service_charge_percent' LIMIT 1")
    const [rndRows] = await q(conn, "SELECT mode FROM settings WHERE name='rounding_mode' LIMIT 1")
    const vat_percent = vatRows[0]?.status === 1 ? Number(vatRows[0].value || 0) : 0
    const vat_mode = vatRows[0]?.mode === 'include' ? 'include' : 'exclude'
    const service_charge_percent = scRows[0]?.status === 1 ? Number(scRows[0].value || 0) : 0
    const rounding_mode = rndRows[0]?.mode || 'none'
    return { vat_percent, vat_mode, service_charge_percent, rounding_mode }
}

async function pickRandomUser(conn) {
    const [[user]] = await q(conn, `SELECT id, username, name FROM users ORDER BY RAND() LIMIT 1`)
    if (!user) throw new Error('No users')
    return user
}

async function pickRandomTable(conn) {
    const [[tbl]] = await q(conn, `
    SELECT t.id AS table_id, t.table_name, a.name AS area_name
    FROM tables t JOIN areas a ON a.id = t.area_id
    ORDER BY RAND() LIMIT 1
  `)
    if (!tbl) throw new Error('No tables')
    return tbl
}

async function pickRandomMenus(conn, count) {
    const safeCount = Math.max(1, Number(count) | 0)
    const [rows] = await q(conn, `
    SELECT id, name, price
    FROM menus
    WHERE is_active=1
    ORDER BY RAND()
    LIMIT ${safeCount}
  `)
    return rows
}

function calcTotals(subtotal, { vat_percent, vat_mode, service_charge_percent, rounding_mode }) {
    const service_charge_amount = +(subtotal * (service_charge_percent / 100)).toFixed(2)
    let vat_amount = 0
    let total_price = 0
    if (vat_mode === 'exclude') {
        vat_amount = +((subtotal + service_charge_amount) * (vat_percent / 100)).toFixed(2)
        total_price = +(subtotal + service_charge_amount + vat_amount).toFixed(2)
    } else {
        const totalBeforeVat = +(subtotal + service_charge_amount).toFixed(2)
        vat_amount = +(totalBeforeVat * vat_percent / (100 + vat_percent)).toFixed(2)
        total_price = totalBeforeVat
    }
    const { finalPrice, roundingAmount } = applyRounding(total_price, rounding_mode)
    return {
        subtotal_price: +(+subtotal).toFixed(2),
        vat_percent,
        vat_amount,
        vat_mode,
        service_charge_percent,
        service_charge_amount,
        rounding_mode,
        rounding_amount: roundingAmount,
        total_price,
        final_price: finalPrice
    }
}

/**
 * สร้าง bill โดยรับเวลา created/close ที่คำนวณมาจากฝั่ง caller
 */
async function createOneBill(conn, { bkkDate, seq, createdAtUtc, closeAtUtc }) {
    const user = await pickRandomUser(conn)
    const tbl = await pickRandomTable(conn)
    const menus = await pickRandomMenus(conn, ITEMS_PER_BILL)

    const items = menus.map(m => ({
        menu_id: m.id,
        menu_name: m.name,
        quantity: 1,
        total_price: Number(m.price) * 1
    }))

    const settings = await loadBillSettings(conn)
    const subtotal = items.reduce((s, i) => s + (Number(i.total_price) || 0), 0)
    const totals = calcTotals(subtotal, settings)

    const name = billName(bkkDate, seq)

    const [ins] = await q(conn, `
    INSERT INTO bill_headers
      (bill_name, user_id, username, user_name, table_id, table_name, area_name,
       subtotal_price, vat_percent, vat_amount, vat_mode, service_charge_percent, service_charge_amount,
       rounding_mode, rounding_amount, total_price, final_price, status, created_at, close_at)
    VALUES (?,?,?,?,?,?,?,
            ?,?,?,?,?,?,
            ?,?,?,?, ?, ?, ?)
  `, [
        name, user.id, user.username, user.name,
        tbl.table_id, tbl.table_name, tbl.area_name,
        totals.subtotal_price, totals.vat_percent, totals.vat_amount, totals.vat_mode,
        totals.service_charge_percent, totals.service_charge_amount,
        totals.rounding_mode, totals.rounding_amount, totals.total_price, totals.final_price,
        BILL_STATUS,
        // created_at = UTC timestamp, close_at = UTC datetime string
        createdAtUtc, closeAtUtc
    ])
    const billId = ins.insertId

    for (const it of items) {
        await q(conn, `
      INSERT INTO bill_items (bill_id, menu_id, menu_name, quantity, total_price, note)
      VALUES (?, ?, ?, ?, ?, NULL)
    `, [billId, it.menu_id, it.menu_name, it.quantity, it.total_price])
    }

    return { billId, billName: name }
}

export function scheduleDailyFiveBills() {
    // รันทุกวัน 00:05 น. ตามเวลาไทย
    cron.schedule('5 0 * * *', async () => {
        const conn = await db.getConnection()
        try {
            await conn.beginTransaction()

            const bkkToday = dayjs().tz(TZ).startOf('day').hour(9)
            const todayStr = bkkToday.format('YYYY-MM-DD')

            // นับบิลของวันนี้ (แปลง created_at จาก UTC -> BKK เพื่อให้แม่น)
            const [[cnt]] = await q(conn, `
        SELECT COUNT(*) AS bill_count
        FROM bill_headers
        WHERE DATE(CONVERT_TZ(created_at, '+00:00', '+07:00')) = ?
      `, [todayStr])
            const start = Number(cnt.bill_count) || 0

            // สร้างเวลาทีละ 1 นาที: index 0 = 00:00, 1 = 00:01, ...
            for (let i = 1; i <= BILLS_PER_DAY; i++) {
                const minuteIndex = start + (i - 1)

                const createdAtBkk = bkkToday.add(minuteIndex, 'minute')            // Asia/Bangkok
                const closeAtBkk = createdAtBkk.add(5, 'minute')

                // เก็บลง DB เป็น UTC string ให้สอดคล้องกับการใช้งาน
                const createdAtUtc = createdAtBkk.utc().format('YYYY-MM-DD HH:mm:ss')
                const closeAtUtc = closeAtBkk.utc().format('YYYY-MM-DD HH:mm:ss')

                await createOneBill(conn, {
                    bkkDate: bkkToday,
                    seq: start + i,
                    createdAtUtc,
                    closeAtUtc
                })
            }

            await conn.commit()
            console.log(`✅ seeded ${BILLS_PER_DAY} bills (1-min spacing) for ${todayStr}`)
        } catch (e) {
            await conn.rollback()
            console.error('❌ daily seed bills failed:', e)
        } finally {
            conn.release()
        }
    }, { timezone: TZ })
}