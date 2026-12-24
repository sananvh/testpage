FROM node:22-alpine
WORKDIR /app
COPY index.html server.js ./
USER node
CMD ["node", "server.js"]
