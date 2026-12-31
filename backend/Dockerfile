
# Use Node.js 22 Alpine image
FROM node:22-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev

# Copy application source code
COPY . .

# Run as non-root user
USER node

# Backend port
EXPOSE 5000

# Start backend in production mode
CMD ["npm", "start"]
