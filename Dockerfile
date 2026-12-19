FROM node:24-alpine
WORKDIR /app
COPY --chown=node:node server.mjs release.txt ./
USER node
CMD ["node", "server.mjs"]
