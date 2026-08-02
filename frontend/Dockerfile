FROM node:20-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm config set registry https://registry.npmmirror.com
# 构建与 CI 一律使用 npm ci（锁定 package-lock.json），禁止 npm install
RUN npm ci
COPY . .
# 生产构建关闭 sourcemap（与 frontend/.env.production 一致，双保险）
ENV GENERATE_SOURCEMAP=false
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
