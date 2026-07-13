# Stage 1: Build the Astro project
FROM node:22-slim AS builder

WORKDIR /app

# Copy package files and install ALL dependencies (including devDependencies required for build)
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy source code and build
COPY . .
RUN npm run build

# Stage 2: Setup production environment
FROM node:22-slim

WORKDIR /app

# Copy package files and install ONLY production dependencies
COPY package*.json ./

RUN npm install --omit=dev --legacy-peer-deps

COPY .env /app/.env

# Copy the built output and server scripts from the builder stage
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.mjs ./server.mjs
COPY --from=builder /app/db.js ./db.js

COPY

# Create uploads directory
RUN mkdir -p public/uploads

# Expose the Express port (3001)
EXPOSE 3001

# Start the Express server
CMD ["node", "server.mjs"]
