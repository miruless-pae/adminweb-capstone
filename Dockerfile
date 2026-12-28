# Tahap 1: build Next.js (output standalone)
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
# Nilai ini tertanam saat build, bukan saat container dijalankan.
ARG API_BASE_URL=http://api:3000/api
ARG NEXT_PUBLIC_API_URL=/api/backend
ARG NEXT_PUBLIC_DEV_LOGIN=false
ENV API_BASE_URL=$API_BASE_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_DEV_LOGIN=$NEXT_PUBLIC_DEV_LOGIN
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# Tahap 2: image runtime yang kecil
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3200 HOSTNAME=0.0.0.0 NEXT_TELEMETRY_DISABLED=1
COPY --from=build /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3200
CMD ["node", "server.js"]
