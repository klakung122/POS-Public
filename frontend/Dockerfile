# --- build stage ---
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build   # ต้องมี "build" ใน package.json ของ Vite

# --- serve with nginx ---
FROM nginx:alpine
WORKDIR /usr/share/nginx/html
COPY --from=build /app/dist ./
# เอา default.conf ออก ให้ nginx proxy ไป backend ผ่านไฟล์หลัก (เราจะใช้ตัว reverse proxy แยกอีกตัว)
RUN rm -f /etc/nginx/conf.d/default.conf
# เฉพาะ serve static (ถ้าใช้ nginx proxy แยก จะไม่ต้อง expose ตรงนี้)
EXPOSE 80
CMD ["nginx","-g","daemon off;"]