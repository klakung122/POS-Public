import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.js';
import categoryRoutes from './routes/categoryRoutes.js';
import choiceRoutes from './routes/choicesRoutes.js';
import menuRoutes from './routes/menuRoute.js';
import areaRoutes from './routes/areaRoutes.js';
import tableRoutes from './routes/tableRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import ordersRoutes from './routes/ordersRoutes.js';
import billsRoutes from './routes/billsRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import buffetRoutes from './routes/buffetRoutes.js';
import buffetMenuItemsRoutes from './routes/buffetMenuItemsRoutes.js';
import billbuffetsRoutes from './routes/billbuffetsRoutes.js';
import notiRoutes from './routes/notiRoutes.js';
import rolesRoutes from './routes/rolesRoutes.js';
import usersRoutes from './routes/usersRoutes.js';
import languageRoutes from './routes/languageRoutes.js';
import path from 'path';
import { Server } from 'socket.io';
import http from 'http';
import db from './db.js';
import { scheduleDailyFiveBills } from './jobs/dailyFiveBills.js'

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;
const io = new Server(server, {
    // path ไม่ต้องตั้ง ถ้าใช้ Caddy handle_path ตามข้างบน
    cors: {
        origin: process.env.CORS_ORIGIN, // ต้องเป็น https://pos.watcharakon.info
        methods: ['GET', 'POST'],
        credentials: true,
    },
});

io.on('connection', (socket) => {
    console.log('socket connected:', socket.id, 'via', socket.conn.transport.name);
    socket.conn.on('upgrade', () => {
        console.log('socket upgraded to', socket.conn.transport.name);
    });
});

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.set('io', io);

app.get('/', (req, res) => {
    res.send('✅ Backend is working!');
});

app.use('/api', authRoutes);

app.use('/api/languages', languageRoutes);

app.use('/api/roles', rolesRoutes);

app.use('/api/users', usersRoutes);

app.use('/api/notifications', notiRoutes);

app.use('/api/settings', settingsRoutes);

app.use("/api/buffet-menu-items", buffetMenuItemsRoutes);

app.use("/api/bill-buffets", billbuffetsRoutes);

app.use("/api/buffets", buffetRoutes);

app.use('/api/bills', billsRoutes);

app.use('/api/order', ordersRoutes)

app.use('/api/cart', cartRoutes);

app.use('/api', tableRoutes);

app.use('/api', areaRoutes);

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use('/api/menus', menuRoutes);

app.use('/api/choices', choiceRoutes);

app.use('/api/categories', categoryRoutes);

scheduleDailyFiveBills()

app.get('/health', (req, res) => res.json({ ok: true }));
app.get('/api/health', (req, res) => res.json({ ok: true })); // เผื่อสองทาง

server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});