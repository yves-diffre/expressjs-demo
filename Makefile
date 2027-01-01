-include ./.env

analyze:
	@echo "Analyze…"
	docker build \
	  --file=./sonda.Dockerfile \
	  --tag=sonda .
	docker run -it \
	  --rm \
	  --volume=${PWD}/src:/www/src \
	  --volume=${PWD}/sonda.toml:/www/sonda.toml \
	  sonda scan --config=./sonda.toml ./src
	@echo "Analyze complete"
.PHONY: analyze

benchmark:
	@echo "Benchmark…"
	$(MAKE) seed
	rm -rf ./artillery-report
	mkdir --parents ./artillery-report
	find ./benchmark -name "*.spec.yaml" -type f | while IFS= read -r file; do \
	  output=$$(basename "$$file" .spec.yaml); \
	  output=$${output#benchmark.}; \
	  output=./artillery-report/"$$output".json; \
	  npm exec -- artillery run \
	    --config=./artillery.config.yaml \
	    --env-file=./.env \
	    --insecure \
	    --output="$$output" \
	    --quiet \
	    "$$file"; \
	done
	@echo "Benchmark complete"
.PHONY: benchmark

bundle:
	@echo "Bundle…"
	rm -rf ./dist
	mkdir --parents ./dist
	./bundle.sh
	@echo "Bundle complete"
.PHONY: bundle

e2e:
	@echo "E2E…"
	$(MAKE) seed
	docker build \
	  --file=./playwright.Dockerfile \
	  --tag=playwright .
	docker run -it \
	  --env-file=${PWD}/.env \
	  --ipc=host \
	  --network=host \
	  --rm \
	  --volume=${PWD}/e2e:/www/e2e \
	  --volume=${PWD}/fixtures:/www/fixtures \
	  --volume=${PWD}/playwright-report:/www/playwright-report \
	  --volume=${PWD}/test-results:/www/test-results \
	  --volume=${PWD}/playwright.config.js:/www/playwright.config.js \
	  playwright --update-snapshots
	@echo "E2E complete"
.PHONY: e2e

lint:
	@echo "Lint…"
	npm exec -- biome check --unsafe --write
	npm exec -- tsc
	@echo "Lint complete"
.PHONY: lint

openapi:
	@echo "OpenAPI…"
	npm exec -- @redocly/cli lint
	npm exec -- @redocly/cli build-docs ${APP_NAME} --output=./openapi.html
	sed --expression="s|\$${APP_DOMAIN}|$(APP_DOMAIN)|g" --in-place ./openapi.html
	npm exec -- @redocly/cli bundle ${APP_NAME} --output=./openapi.json
	sed --expression="s|\$${APP_DOMAIN}|$(APP_DOMAIN)|g" --in-place ./openapi.json
	@echo "OpenAPI complete"
.PHONY: openapi

seed:
	@echo "Seed…"
	docker compose exec floci rm -rf /app/seed
	docker compose cp ./seeds/s3 floci:/app/seed
	docker compose exec --tty floci sh ./seed/seed.sh
	docker compose exec postgres rm -rf /seed
	docker compose cp ./seeds/postgres postgres:/seed
	docker compose exec --tty postgres sh ./seed/seed.sh
	@echo "Seed complete"
.PHONY: seed

setup:
	@echo "Setup…"
	cp ./.env.example ./.env
	mkcert -install
	npm install
	npm exec -- husky
	@echo "Setup complete"
.PHONY: setup

start:
	@echo "Start…"
	rm -rf ./services/nginx/certs
	mkdir --parents ./services/nginx/certs
	mkcert \
	  -cert-file ./services/nginx/certs/default.crt \
	  -key-file ./services/nginx/certs/default.key \
	  ${APP_DOMAIN} www.${APP_DOMAIN} 127.0.0.1 ::1
	docker compose up --build --detach --force-recreate --remove-orphans
	$(MAKE) seed
	docker compose logs --follow app
	@echo "Start complete"
.PHONY: start

stop:
	@echo "Stop…"
	docker compose down
	@echo "Stop complete"
.PHONY: stop

teardown:
	@echo "Teardown…"
	docker system prune --all --volumes
	git clean -Xfd
	@echo "Teardown complete"
.PHONY: teardown

test:
	@echo "Test…"
	node \
	  --env-file=./.env \
	  --experimental-vm-modules \
	  ./node_modules/.bin/jest --runInBand --update-snapshot
	@echo "Test complete"
.PHONY: test
