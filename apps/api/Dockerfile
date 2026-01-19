# Use Node.js 22 on Alpine Linux for a small footprint and security
FROM node:22-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package.json first to leverage Docker layer caching for dependencies
COPY package.json .

# Install build dependencies for native modules (e.g., node-gyp) and OpenSSL for Prisma
RUN apk add --no-cache python3 make g++ openssl

# Install project dependencies
RUN npm install

# Copy the rest of the application source code
COPY . .

# Rebuild native dependencies to ensure they're compiled for the container's architecture
RUN npm rebuild bcrypt --build-from-source

# Generate Prisma client for database interaction
RUN npx prisma generate

# Build the TypeScript application
RUN npm run build

# Define the command to start the API server
CMD ["npm", "start"]

