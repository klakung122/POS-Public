# frontend/Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# ถ้าเป็น Vite
RUN npm run build

FROM nginx:alpine
# รีดไฟล์ build เข้่า nginx html
COPY --from=build /app/dist /usr/share/nginx/html
# ใช้ nginx.conf ที่เรากำหนดเอง
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
