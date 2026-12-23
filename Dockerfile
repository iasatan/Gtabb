# Dockerfile - GTABB Multiplayer Server Container
# Production-ready Docker image

FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install dumb-init to handle signals properly
RUN apk add --no-cache dumb-init

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies (production only)
RUN npm ci --omit=dev

# Copy application code
COPY server.js ./
COPY multiplayer-client.js ./
COPY multiplayer-init.js ./
COPY index.html ./
COPY models.js ./
COPY mission-system.js ./
COPY map-tiles.js ./
COPY tiles/ ./tiles/
COPY vendor/ ./vendor/
COPY Miskolc.osm ./

# Expose ports
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "require('http').get({host:'127.0.0.1',port:process.env.PORT || 3000}, r => {r.resume(); if (r.statusCode !== 200) process.exitCode = 1})"

# Use dumb-init to run Node
# This ensures proper signal handling and prevents zombie processes
ENTRYPOINT ["dumb-init", "--"]

# Start server
CMD ["node", "server.js"]
