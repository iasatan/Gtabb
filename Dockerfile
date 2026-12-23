# Dockerfile - GTABB Multiplayer Server Container
# Production-ready Docker image

FROM node:20-alpine

# Set working directory
WORKDIR /app

# Install dumb-init to handle signals properly
RUN apk add --no-cache dumb-init

# Copy package files
COPY package*.json ./

# Install dependencies (production only)
RUN npm ci --only=production

# Copy application code
COPY server.js ./
COPY multiplayer-client.js ./
COPY multiplayer-init.js ./
COPY index.html ./
COPY models.js ./
COPY mission-system.js ./
COPY vendor/ ./vendor/
COPY Miskolc.osm ./

# Expose ports
EXPOSE 3000 8889

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:3000/', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Use dumb-init to run Node
# This ensures proper signal handling and prevents zombie processes
ENTRYPOINT ["dumb-init", "--"]

# Start server
CMD ["node", "server.js"]
