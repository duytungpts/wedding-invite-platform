# Multi-stage production Dockerfile cho instance đại lý (Next.js standalone + sharp + auto-migrate)
FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.9 --activate
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json ./
COPY packages/core/package.json packages/core/
COPY packages/templates/package.json packages/templates/
COPY packages/ui/package.json packages/ui/
COPY apps/web/package.json apps/web/
RUN pnpm install --frozen-lockfile

FROM deps AS builder
COPY packages ./packages
COPY apps/web ./apps/web
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_OUTPUT_STANDALONE=1
RUN pnpm --filter web build && pnpm --filter web build:scripts

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# Chữ trên ảnh chia sẻ cần có font trong máy chủ
RUN apk add --no-cache fontconfig ttf-dejavu

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/public ./apps/web/public
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/src/db/migrations ./apps/web/src/db/migrations
COPY --from=builder --chown=nextjs:nodejs /app/apps/web/dist-scripts ./apps/web/scripts
COPY --chown=nextjs:nodejs infra/docker-entrypoint.sh ./infra/docker-entrypoint.sh
RUN chmod +x ./infra/docker-entrypoint.sh

RUN mkdir -p /app/.media && chown nextjs:nodejs /app/.media
VOLUME ["/app/.media"]

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

ENTRYPOINT ["/app/infra/docker-entrypoint.sh"]
