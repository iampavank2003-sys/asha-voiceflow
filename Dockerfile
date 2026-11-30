# ASHA VoiceFlow: runs with no secret keys and no .env file.
FROM oven/bun:1
WORKDIR /app
COPY package.json bun.lock* bunfig.toml ./
RUN bun install
COPY . .
EXPOSE 8080
# Dev server bound to all interfaces so the container port is reachable from the host.
CMD ["bun", "x", "vite", "dev", "--host", "0.0.0.0", "--port", "8080"]
