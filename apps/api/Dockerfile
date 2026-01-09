FROM node:18-alpine
WORKDIR /app

COPY package.json .
RUN npm install

# Generate Prisma client
RUN npx prisma generate

COPY . .
RUN npm run build

CMD ["npm", "start"]
