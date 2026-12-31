FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN --mount=type=secret,id=ca if [ -s /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi && npm ci --no-audit --no-fund --fetch-retries=1
COPY . .
RUN npm run check && npm prune --offline --omit=dev --no-audit --no-fund

FROM node:24-bookworm-slim
ENV NODE_ENV=production PORT=3000 DB_FILE=/data/students.sqlite
WORKDIR /app
RUN mkdir /data && chown node:node /data
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/marketing.mjs /app/package.json /app/password-hash.mjs /app/password-policy.mjs /app/server.mjs /app/ai.mjs /app/admin.mjs /app/accounts.mjs /app/content.js /app/syntax.js /app/wordsets.js /app/curriculum.js /app/library.js /app/services.mjs /app/seo.mjs /app/identity.mjs /app/resources.js /app/walkthroughs.js /app/backup.mjs /app/listening.json ./
USER node
VOLUME ["/data"]
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 CMD ["node","-e","fetch('http://localhost:3000/readyz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node","server.mjs"]
