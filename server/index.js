import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import categoryRoutes from './routes/categoryRoutes.js';
import choiceRoutes from './routes/choicesRoutes.js';
import menuRoutes from './routes/menuRoute.js';
import areaRoutes from './routes/areaRoutes.js';
import tableRoutes from './routes/tableRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import ordersRoutes from './routes/ordersRoutes.js';
import billsRoutes from './routes/billsRoutes.js';
import path from 'path';
import db from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send('✅ Backend is working!');
});

app.use('/api', authRoutes);

app.use('/api/bills', billsRoutes);
app.get('/bills/:bill_id/print', async (req, res) => {
    const { bill_id } = req.params;
    // ดึงข้อมูลบิล bill_id จากฐานข้อมูล
    // render เป็น html หรือ pdf หรือส่ง json กลับ
    res.send(`<h1>Bill ID: ${bill_id}</h1><p>...ใบแจ้งหนี้...</p>`);
});

app.use('/api/order', ordersRoutes)

app.use('/api/cart', cartRoutes);

app.use('/api', tableRoutes);

app.use('/api', areaRoutes);

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use('/api/menus', menuRoutes);

app.use('/api/choices', choiceRoutes);

app.use('/api/categories', categoryRoutes);

app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});