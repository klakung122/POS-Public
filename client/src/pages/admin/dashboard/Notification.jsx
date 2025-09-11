const API_BASE = import.meta.env.VITE_API_BASE;
import { useEffect, useState } from "react";
import axios from "axios";
import { socket } from "../../../socket.js";
import { toThaiTime } from "../../../utils/dateUtils.js";

function Notification() {
    const [notifications, setNotifications] = useState([]);

    const fetchNotifications = async () => {
        const res = await axios.get(`${API_BASE}/api/notifications`);
        setNotifications(res.data);
    };

    useEffect(() => {
        fetchNotifications(); // โหลดครั้งแรก

        // ฟัง event notification:changed
        socket.on("notification:changed", fetchNotifications);

        // ทำความสะอาดเมื่อ unmount
        return () => {
            socket.off("notification:changed", fetchNotifications);
        };
    }, []);

    const handleDelete = async (id) => {
        await axios.delete(`${API_BASE}/api/notifications/${id}`);
        setNotifications((prev) => prev.filter((x) => x.id !== id));
    };

    return (
        <div className='con'>
            <span className='sub-head'>
                แจ้งเตือน
            </span>
            {notifications.length === 0 &&
                <div className="no-data-message">
                    <span>ไม่มีแจ้งเตือน</span>
                </div>
            }
            <div className="alert-con">
                {notifications.map((n) => (
                    <div className="popalert" key={n.id}>
                        <span>{n.table_name}</span>
                        <span className='time'>
                            {toThaiTime(n.created_at, "HH:mm")}
                        </span>
                        <span>{n.area}</span>
                        <span>{n.note}</span>
                        <button
                            type="button"
                            className='btn-el'
                            onClick={() => handleDelete(n.id)}
                        >เรียบร้อย</button>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Notification