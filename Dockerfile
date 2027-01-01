FROM node:lts-alpine
EXPOSE 8000

RUN apk add --no-cache aws-cli watchexec

WORKDIR /www

RUN --mount=type=bind,source=./.npmrc,target=/www/.npmrc \
    --mount=type=bind,source=./package.json,target=/www/package.json \
    --mount=type=bind,source=./package-lock.json,target=/www/package-lock.json \
    --mount=type=cache,target=/root/.npm \
    npm ci

COPY --parents ./bin ./locales ./public ./src ./views ./global.d.ts ./tsconfig.json ./watch.sh .

CMD ["./watch.sh"]
