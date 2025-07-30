import { useEffect, useRef } from "react";
import { socket } from "../socket";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

export default function useNotificationSound() {
    const audioRef = useRef();

    useEffect(() => {
        if (!audioRef.current) {
            audioRef.current = new window.Audio("/sound/notify.mp3");
        }

        const playSoundAndToast = (msg = "แจ้งเตือนใหม่") => {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => { });

            Swal.fire({
                toast: true,
                position: "top-end",
                icon: "info",
                title: msg,
                showConfirmButton: false,
                timer: 5000,
                timerProgressBar: true,
                background: "#fff",
                color: "#333",
            });
        };

        socket.on("notification:new", () => playSoundAndToast("แจ้งเตือนใหม่"));
        socket.on("orders:new", () => playSoundAndToast("ออเดอร์ใหม่"));
        return () => {
            socket.off("notification:new", playSoundAndToast)
            socket.off("orders:new", playSoundAndToast);
        };
    }, []);
}