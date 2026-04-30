# ========================================
# Stage 1: Install dependencies
# ========================================
FROM node:22-alpine AS deps
WORKDIR /app

# Install build tools needed for native modules
RUN apk add --no-cache libc6-compat

# Copy dependency definitions
COPY package.json yarn.lock ./

# Install ALL dependencies (including devDeps needed for build)
RUN yarn install --frozen-lockfile

# ========================================
# Stage 2: Build the app
# ========================================
FROM node:22-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js can collect anonymous telemetry data — disable it
ENV NEXT_TELEMETRY_DISABLED=1

# Build
RUN yarn build

# ========================================
# Stage 3: Production runner
# ========================================
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# Copy public assets
COPY --from=builder /app/public ./public

# Copy the standalone output (Next.js produces this when output: "standalone" is set in next.config.ts)
# If not using standalone output, fall back to copying the full .next folder
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

# Set correct permissions
RUN chown -R nextjs:nodejs .

USER nextjs

# Expose the port Next.js runs on
EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Start the server
CMD ["node", "server.js"]
