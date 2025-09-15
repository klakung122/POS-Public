// hooks/useNotificationSound.js
import { useEffect, useRef } from "react";
import { socket } from "../socket";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const SOUND_URL = "/sound/notify.mp3";

export default function useNotificationSoundWebAudio() {
    const ctxRef = useRef(null);
    const gainRef = useRef(null);
    const bufferRef = useRef(null);
    const unlockedRef = useRef(false);

    // ----- load & init -----
    useEffect(() => {
        let cancelled = false;

        // สร้าง AudioContext แบบ lazy
        const ensureContext = () => {
            if (!ctxRef.current) {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                ctxRef.current = new Ctx();
                gainRef.current = ctxRef.current.createGain();
                gainRef.current.gain.value = 1.0; // ปรับระดับเสียงได้
                gainRef.current.connect(ctxRef.current.destination);
            }
        };

        const loadBuffer = async () => {
            try {
                ensureContext();
                const res = await fetch(SOUND_URL, { cache: "force-cache" });
                const arr = await res.arrayBuffer();
                if (cancelled) return;
                bufferRef.current = await ctxRef.current.decodeAudioData(arr);
            } catch {
                // ถ้าพัง ปล่อยผ่าน ไม่ error UX
            }
        };

        loadBuffer();

        // ----- iOS/Safari: unlock เมื่อ user แตะครั้งแรก -----
        const unlock = async () => {
            try {
                ensureContext();
                if (ctxRef.current.state === "suspended") {
                    await ctxRef.current.resume();
                }
                // เล่น-หยุดสั้น ๆ เพื่อให้ระบบอนุญาตเสียง
                if (bufferRef.current) {
                    const src = ctxRef.current.createBufferSource();
                    src.buffer = bufferRef.current;
                    src.connect(gainRef.current);
                    // เล่นแบบ super-short แล้วหยุด -> แค่ prime
                    src.start(0, 0, 0.001);
                }
                unlockedRef.current = true;
                removeUnlockListeners();
            } catch {
                // ถ้า resume ไม่ได้ เดี๋ยวค่อยลองใหม่รอบถัดไป
            }
        };

        const addUnlockListeners = () => {
            window.addEventListener("pointerdown", unlock, { once: true, passive: true });
            window.addEventListener("touchend", unlock, { once: true, passive: true });
            window.addEventListener("keydown", unlock, { once: true });
        };
        const removeUnlockListeners = () => {
            window.removeEventListener("pointerdown", unlock);
            window.removeEventListener("touchend", unlock);
            window.removeEventListener("keydown", unlock);
        };
        addUnlockListeners();

        // ----- auto resume เมื่อกลับมา foreground -----
        const onVisibility = async () => {
            if (!ctxRef.current) return;
            if (document.visibilityState === "visible" && ctxRef.current.state === "suspended") {
                try { await ctxRef.current.resume(); } catch { }
            }
        };
        document.addEventListener("visibilitychange", onVisibility);

        // ----- play util -----
        const play = async (title = "แจ้งเตือนใหม่") => {
            try {
                ensureContext();
                if (!bufferRef.current) {
                    // ถ้ายัง decode ไม่ทัน ลองโหลด/รอใหม่แบบขำ ๆ
                    await new Promise(r => setTimeout(r, 50));
                    if (!bufferRef.current) return;
                }
                // iOS บางที context จะกลับไป suspended
                if (ctxRef.current.state === "suspended") {
                    await ctxRef.current.resume();
                }
                if (!unlockedRef.current) return; // ยังไม่ได้ unlock

                const src = ctxRef.current.createBufferSource();
                src.buffer = bufferRef.current;
                src.connect(gainRef.current);
                src.start(0);

                Swal.fire({
                    toast: true,
                    position: "top-end",
                    icon: "info",
                    title,
                    showConfirmButton: false,
                    timer: 5000,
                    timerProgressBar: true,
                    background: "#fff",
                    color: "#333",
                });
            } catch {
                // no-op
            }
        };

        // เก็บ reference handler เพื่อ off ได้ตรงตัว
        const onNoti = () => play("แจ้งเตือนใหม่");
        const onOrder = () => play("ออเดอร์ใหม่");

        socket.on("notification:new", onNoti);
        socket.on("orders:new", onOrder);

        return () => {
            cancelled = true;
            socket.off("notification:new", onNoti);
            socket.off("orders:new", onOrder);
            document.removeEventListener("visibilitychange", onVisibility);
            removeUnlockListeners();
            // ไม่ close context เพื่อประหยัด time/permission
        };
    }, []);
}