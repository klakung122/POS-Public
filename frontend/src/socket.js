import { io } from "socket.io-client";
const API_BASE = import.meta.env.VITE_API_BASE;
// ใช้ path เริ่มต้น ("/socket.io") ได้เลย
export const socket = io(API_BASE, { withCredentials: true });