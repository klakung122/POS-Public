---

## 🟢 เริ่มรัน (build + start)

```bash
docker compose -f docker-compose.dev.yml up -d --build
```

* `--build` = บังคับ build image ใหม่ (กรณีแก้ Dockerfile/โค้ด base)
* `-d` = รันแบบ background

---

## 🛑 หยุดและลบ container

```bash
docker compose -f docker-compose.dev.yml down
```

ถ้าจะลบ volume (reset DB dev ใหม่หมด):

```bash
docker compose -f docker-compose.dev.yml down -v
```

---

## 🔄 รีสตาร์ท service บางตัว

เช่นรีสตาร์ท backend อย่างเดียว:

```bash
docker compose -f docker-compose.dev.yml up -d --no-deps --build backend
docker compose -f docker-compose.dev.yml logs -f backend
```

รีสตาร์ท frontend:

```bash
docker compose -f docker-compose.dev.yml up -d --no-deps --build frontend
docker compose -f docker-compose.dev.yml logs -f frontend
```

---

## 📜 ดู logs

ทั้งหมด:

```bash
docker compose -f docker-compose.dev.yml logs -f
```

เฉพาะ backend:

```bash
docker compose -f docker-compose.dev.yml logs -f backend
```

เฉพาะ db:

```bash
docker compose -f docker-compose.dev.yml logs -f db
```

---

## 🛠 เข้าไปใน container

เข้า shell ของ backend:

```bash
docker compose -f docker-compose.dev.yml exec backend sh
```

เข้า MySQL ด้วย user:

```bash
docker compose -f docker-compose.dev.yml exec db \
  mysql -uuser -ppos12345 -D pos_dev
```

---

## 📦 ดูสถานะ

```bash
docker compose -f docker-compose.dev.yml ps
```

จะเห็นว่ามี service ไหนรันอยู่, port mapping อะไรบ้าง

---

## 🧹 เคลียร์ image/volume ที่ไม่ใช้

```bash
docker system prune -af
docker volume ls
docker volume prune
```

---