FROM node:20-alpine
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install --production --silent
COPY . .
CMD ["node","src/worker.js"]
