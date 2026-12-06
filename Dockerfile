# Flowroute SMS -> email proxy (fork of FredLackey's 1.0.4 with fixes, see README).
FROM node:22.23.5-alpine3.25

LABEL org.opencontainers.image.source="https://github.com/rhazegh/flowroute-sms-email-proxy"
LABEL org.opencontainers.image.description="Receive Flowroute SMS/MMS webhooks and forward them by email"
LABEL org.opencontainers.image.licenses="Apache-2.0"

WORKDIR /var/www

# Install exactly what package-lock.json says, without dev dependencies. Then remove the package managers that
# come with the Node image (npm, corepack, yarn): the app runs with plain `node` and never needs them, and their own
# bundled libraries were most of the image's vulnerability findings (e.g. cross-spawn, tar).
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force \
 && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /opt/yarn-v* \
           /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg \
           /root/.npm

COPY . .
# Readable by the non-root user regardless of the build machine's umask.
RUN chmod -R a+rX /var/www

# No need for root: the app only listens on 3000 and reads its own files.
USER node
EXPOSE 3000
CMD ["node", "./server.js"]
