# Use Node.js 22 on Alpine Linux for a small footprint and security
FROM node:22-alpine

# Set the working directory inside the container
WORKDIR /app

# Copy package.json first to leverage Docker layer caching for dependencies
COPY package.json .

# OpenSSL is required by Prisma CLI for database connections and generation
RUN apk add --no-cache openssl

# Install project dependencies, ignoring scripts to prevent unwanted execution during installation
RUN npm install --ignore-scripts

# Copy the rest of the application source code
COPY . .

# Generate Prisma client for database interaction
RUN npx prisma generate

# Build the TypeScript worker application
RUN npm run build

# Start the worker process using node directly on the compiled output
CMD ["node", "dist/index.js"]

