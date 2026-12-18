FROM node:26-bookworm-slim AS assets
WORKDIR /app
RUN npm install --global corepack && corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY tsconfig.json vite.config.ts ./
COPY resources resources
RUN pnpm run build
# toggle:ssr:start
RUN mkdir -p bootstrap/ssr \
    && if [ -f resources/js/ssr.tsx ]; then \
        pnpm exec vp build --ssr && install -D /usr/local/bin/node bootstrap/ssr/bin/node; \
    fi
# toggle:ssr:end

FROM rust:1.100-bookworm AS server
WORKDIR /app
COPY Cargo.toml Cargo.lock ./
COPY database database
COPY src src
RUN cargo build --release --locked

FROM debian:bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && install -d -o 10001 -g 10001 storage
COPY --from=server /app/target/release/h3ystack /usr/local/bin/h3ystack
COPY --from=assets /app/public/build public/build
COPY resources/views resources/views
# toggle:ssr:start
RUN apt-get update && apt-get install -y --no-install-recommends libatomic1 libstdc++6 \
    && rm -rf /var/lib/apt/lists/*
COPY --from=assets /app/bootstrap/ssr bootstrap/ssr
ENV INERTIA_SSR=true PATH=/app/bootstrap/ssr/bin:$PATH
# toggle:ssr:end
ENV APP_NAME=h3ystack APP_ENV=production APP_DEBUG=false SERVER_HOST=0.0.0.0 SERVER_PORT=8000
USER 10001:10001
EXPOSE 8000
CMD ["h3ystack", "serve"]
