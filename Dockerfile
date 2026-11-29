FROM node:20 AS build
ARG VITE_BACKEND_URL=https://friendly-computing-machine-rrp7x477qwcg4p-3001.app.github.dev/api/v1
WORKDIR /build
COPY package*.json .
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
#Start the SSR server
CMD ["npm", "start"]