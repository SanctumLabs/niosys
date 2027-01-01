FROM node:14

# setting working directory in the container
WORKDIR /usr/src/app

# grant permission of node project directory to node user
COPY build/server.js server.js
COPY package.json package.json
COPY ecosystem.config.js ecosystem.config.js

RUN npm install --production && npm install -g pm2@5.4.3

# container exposed network port number
EXPOSE 4000

# command to run within the container
CMD [ "pm2-runtime", "start", "ecosystem.config.js" ]