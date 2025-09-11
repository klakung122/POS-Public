# --- build stage (optional if you transpile) ---
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# ถ้ามี build step ให้ทำที่นี่ เช่น: RUN npm run build

# --- runtime stage ---
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps /app /app
EXPOSE 5000
CMD ["node", "src/index.js"]