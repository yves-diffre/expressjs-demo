FROM alpine:3.22

ENV PATH="/root/.local/bin:$PATH"
ENV SHELL=/bin/sh

RUN apk add --no-cache ca-certificates curl \
 && curl -fsSL https://sonda.sh/install | sh \
 && apk del curl

WORKDIR /www

COPY --parents ./src ./sonda.toml .

ENTRYPOINT ["sonda"]
