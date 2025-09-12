import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import path from 'path'
import http from 'http'
import { Server } from 'socket.io'

import authRoutes from './routes/auth.js'
import categoryRoutes from './routes/categoryRoutes.js'
import choiceRoutes from './routes/choicesRoutes.js'
import menuRoutes from './routes/menuRoute.js'
import areaRoutes from './routes/areaRoutes.js'
import tableRoutes from './routes/tableRoutes.js'
import cartRoutes from './routes/cartRoutes.js'
import ordersRoutes from './routes/ordersRoutes.js'
import billsRoutes from './routes/billsRoutes.js'
import settingsRoutes from './routes/settingsRoutes.js'
import buffetRoutes from './routes/buffetRoutes.js'
import buffetMenuItemsRoutes from './routes/buffetMenuItemsRoutes.js'
import billbuffetsRoutes from './routes/billbuffetsRoutes.js'
import notiRoutes from './routes/notiRoutes.js'
import rolesRoutes from './routes/rolesRoutes.js'
import usersRoutes from './routes/usersRoutes.js'
import languageRoutes from './routes/languageRoutes.js'

import db from './db.js'
import { scheduleDailyFiveBills } from './jobs/dailyFiveBills.js'

dotenv.config()

const app = express()
const server = http.createServer(app)

const PORT = Number(process.env.PORT || 3000)
const ORIGINS = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)

// ให้ Express รู้ว่าอยู่หลัง proxy (Caddy/Nginx) จะได้ทำ trust X-Forwarded-* ถูก
app.set('trust proxy', 1)

// ==== CORS (Express) ====
app.use(cors({
    origin: (origin, cb) => {
        if (!origin) return cb(null, true)           // allow server-to-server / curl
        if (ORIGINS.length === 0) return cb(null, true)
        return cb(null, ORIGINS.includes(origin))
    },
    credentials: true
}))

app.use(express.json())
app.use(cookieParser())

// ==== Socket.io =====
const io = new Server(server, {
    cors: {
        origin: (origin, cb) => {
            if (!origin) return cb(null, true)
            if (ORIGINS.length === 0) return cb(null, true)
            return cb(null, ORIGINS.includes(origin))
        },
        credentials: true
    },
    // path: '/socket.io', // default; ถ้าเปลี่ยน path ต้องไปแก้ที่ proxy ด้วย
})
app.set('io', io)

// health สำหรับ Docker/Caddy เช็ค
app.get('/api/health', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT 1 AS ok')
        res.json({ ok: rows?.[0]?.ok === 1 })
    } catch (e) {
        res.status(500).json({ ok: false, error: e?.message })
    }
})

// liveness/ready แบบไม่พึ่ง DB (ใช้กับ Docker healthcheck)
app.get('/api/healthz', (req, res) => res.status(200).json({ ok: true }))

// root ping
app.get('/', (req, res) => {
    res.send('✅ Backend is working!')
})

// ===== Routes =====
app.use('/api', authRoutes)
app.use('/api/languages', languageRoutes)
app.use('/api/roles', rolesRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/notifications', notiRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/buffet-menu-items', buffetMenuItemsRoutes)
app.use('/api/bill-buffets', billbuffetsRoutes)
app.use('/api/buffets', buffetRoutes)
app.use('/api/bills', billsRoutes)
app.use('/api/order', ordersRoutes)
app.use('/api/cart', cartRoutes)
app.use('/api', tableRoutes)
app.use('/api', areaRoutes)
app.use('/api/menus', menuRoutes)
app.use('/api/choices', choiceRoutes)
app.use('/api/categories', categoryRoutes)

// static upload
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')))

// 404
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' })
})

// error handler
app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err)
    res.status(500).json({ error: 'Internal server error' })
})

// schedule (ป้องกันรันซ้ำในหลาย replica ด้วย env gate ถ้าต้องการ)
if (!process.env.DISABLE_SCHEDULE) {
    scheduleDailyFiveBills()
}

server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 API running on :${PORT} (mode=${process.env.NODE_ENV || 'dev'})`)
})