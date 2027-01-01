#!/bin/sh
set -eu

npm exec -- esbuild ./bin/*.ts \
  --banner:js='import { createRequire } from "module";const require = createRequire(import.meta.url);' \
  --bundle \
  --format=esm \
  --keep-names \
  --minify-syntax \
  --minify-whitespace \
  --outdir=./dist/bin \
  --platform=node \
  --sourcemap &

npm exec -- esbuild ./public/styles/*.css \
  --bundle \
  --minify \
  --outdir=./dist/public/styles \
  --sourcemap &

npm exec -- html-minifier-next \
  --collapse-whitespace \
  --file-ext=hbs \
  --ignore-custom-fragments="/\{\{[\s\S]{0,1000}?\}\}/" \
  --input-dir=./views \
  --minify-css \
  --minify-js \
  --output-dir=./dist/views \
  --remove-comments &

find ./locales ./public ! -name "*.css" -type f | while IFS= read -r file; do
  destination=./dist/"$file"
  mkdir --parents "$(dirname "$destination")"
  case "$file" in
    *.json|*.webmanifest)
      jq --compact-output . "$file" > "$destination"
      ;;
    *)
      cp "$file" "$destination"
      ;;
  esac
done &

wait
