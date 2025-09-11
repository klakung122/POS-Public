import React, { useRef, useLayoutEffect } from "react";

export default function DragScroll({ className = "", children }) {
    const ref = useRef(null);
    const st = useRef({
        down: false,
        startX: 0,
        startY: 0,
        startScroll: 0,
        moved: false,
        lastClientX: 0,
        lastClientY: 0,
    });

    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;

        const THRESHOLD = 9; // px

        const onDown = (e) => {
            st.current.down = true;
            st.current.startX = e.clientX;
            st.current.startY = e.clientY ?? 0;
            st.current.lastClientX = e.clientX;
            st.current.lastClientY = e.clientY ?? 0;
            st.current.startScroll = el.scrollLeft;
            st.current.moved = false;
        };

        const onMove = (e) => {
            if (!st.current.down) return;
            st.current.lastClientX = e.clientX;
            st.current.lastClientY = e.clientY ?? 0;

            const dx = e.clientX - st.current.startX;
            const dy = (e.clientY ?? 0) - st.current.startY;

            // ถ้าเกิน threshold ถือว่าลาก
            if (!st.current.moved && (Math.abs(dx) > THRESHOLD || Math.abs(dy) > THRESHOLD)) {
                st.current.moved = true;
            }

            // ลากแนวนอน
            el.scrollLeft = st.current.startScroll - dx;

            // ต้อง passive:false เพื่อ preventDefault ตอนลาก ป้องกัน browser ยิง click เอง
            if (st.current.moved) e.preventDefault();
        };

        const onUp = (e) => {
            if (!st.current.down) return;
            const wasMoved = st.current.moved;
            st.current.down = false;
            st.current.moved = false;

            if (!wasMoved) {
                // ไม่ได้ลาก = นับเป็น "คลิก"
                // เผื่อบาง browser suppress click เพราะมี movement เล็กน้อย → ยิงเองชัวร์ๆ
                const x = st.current.lastClientX || e.clientX;
                const y = st.current.lastClientY || e.clientY;
                const target = document.elementFromPoint(x, y);
                if (target) {
                    target.dispatchEvent(
                        new MouseEvent("click", {
                            bubbles: true,
                            cancelable: true,
                            view: window,
                        })
                    );
                }
            }
        };

        const onLeave = (e) => {
            // เม้าส์ลากออกนอกแล้วปล่อย – ปิดสถานะให้เรียบร้อย
            if (st.current.down) onUp(e);
        };

        el.addEventListener("pointerdown", onDown, { passive: true });
        el.addEventListener("pointermove", onMove, { passive: false });
        el.addEventListener("pointerup", onUp, { passive: true });
        el.addEventListener("pointercancel", onUp, { passive: true });
        el.addEventListener("pointerleave", onLeave, { passive: true });

        return () => {
            el.removeEventListener("pointerdown", onDown);
            el.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerup", onUp);
            el.removeEventListener("pointercancel", onUp);
            el.removeEventListener("pointerleave", onLeave);
        };
    }, []);

    return (
        <div ref={ref} className={`drag-scroll ${className}`} role="region" aria-label="horizontal drag scroll">
            {children}
        </div>
    );
}