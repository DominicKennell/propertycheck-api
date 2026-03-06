# ── Build stage (nothing to build — zero deps, pure Node) ─────────────────────
FROM node:22-alpine

LABEL org.opencontainers.image.title="PropertyCheck Compliance API"
LABEL org.opencontainers.image.version="1.0.0"
LABEL org.opencontainers.image.description="Compliance intelligence for residential lettings"

WORKDIR /app

# Copy source — no node_modules needed
COPY src/ ./src/

# Non-root user for security
RUN addgroup -S pcapi && adduser -S pcapi -G pcapi
USER pcapi

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health',r=>{process.exit(r.statusCode===200?0:1)}).on('error',()=>process.exit(1))"

CMD ["node", "src/server.js"]
