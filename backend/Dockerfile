FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production
# ถ้าใช้ ESM ให้แน่ใจว่า package.json มี "type":"module"
EXPOSE 5000
CMD ["node", "server.js"]