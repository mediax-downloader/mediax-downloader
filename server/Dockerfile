
FROM node:22-slim

RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

RUN pip3 install --break-system-packages --no-cache-dir -U "yt-dlp[default]"
RUN yt-dlp --version
WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .

ENV PORT=4001
ENV DOWNLOAD_DIR=/app/downloads

RUN mkdir -p /app/downloads

EXPOSE 4001

CMD ["npm", "start"]
