# Mako: common tasks. Run `make` to list them.
#
# Local development uses its own Postgres container (port DB_PORT) so the
# Compose stack's database never has to be exposed on the host.

.DEFAULT_GOAL := help

CONTAINER    ?= $(shell command -v docker 2>/dev/null || command -v podman 2>/dev/null)
COMPOSE      ?= $(CONTAINER) compose
DB_CONTAINER ?= mako-dev-db
DB_VOLUME    ?= mako-dev-pgdata
DB_PORT      ?= 5432
DATABASE_URL ?= postgres://mako:mako@localhost:$(DB_PORT)/mako
MAKO_DATA_DIR ?= ./data

export DATABASE_URL MAKO_DATA_DIR

.PHONY: help install dev build start check db-up db-down db-reset db-generate db-migrate key \
        up down logs compose-key backup clean

help: ## List the targets
	@awk 'BEGIN { FS = ":.*## " } /^[a-z][a-z-]*:.*## / { printf "  %-12s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

## Local development

install: ## Install dependencies from the lockfile
	npm ci

dev: db-up ## Start the dev server on http://localhost:3000 (starts Postgres first)
	npm run dev

build: ## Production build
	npm run build

start: ## Run the production build (after make build)
	cp -r public drizzle .next/standalone/
	cp -r .next/static .next/standalone/.next/
	node .next/standalone/server.js

check: ## Typecheck and lint
	npm run typecheck
	npm run lint

db-up: ## Start the local Postgres for development
	@$(CONTAINER) start $(DB_CONTAINER) >/dev/null 2>&1 || \
	  $(CONTAINER) run -d --name $(DB_CONTAINER) \
	    -e POSTGRES_USER=mako -e POSTGRES_PASSWORD=mako -e POSTGRES_DB=mako \
	    -p $(DB_PORT):5432 -v $(DB_VOLUME):/var/lib/postgresql/data \
	    docker.io/library/postgres:17-alpine >/dev/null
	@until $(CONTAINER) exec $(DB_CONTAINER) pg_isready -U mako -d mako >/dev/null 2>&1; do sleep 1; done
	@echo "Postgres is ready at $(DATABASE_URL)"

db-down: ## Stop the local Postgres (its data is kept)
	-$(CONTAINER) stop $(DB_CONTAINER)

db-reset: ## Delete the local Postgres and all of its data
	-$(CONTAINER) rm -f $(DB_CONTAINER)
	-$(CONTAINER) volume rm $(DB_VOLUME)

db-generate: ## Generate a migration after changing src/db/schema.ts
	npm run db:generate

db-migrate: db-up ## Apply migrations to the local database
	npm run db:migrate

key: ## Print the admin key of the local setup
	@cat $(MAKO_DATA_DIR)/admin-key.txt

## Docker Compose (self-hosting)

up: ## Build and start Mako and its database
	$(COMPOSE) up -d --build

down: ## Stop the stack (volumes are kept)
	$(COMPOSE) down

logs: ## Follow Mako's logs
	$(COMPOSE) logs -f mako

compose-key: ## Print the admin key of the running stack
	$(COMPOSE) exec mako cat /app/data/admin-key.txt

backup: ## Dump the stack's database to mako-backup-<date>.sql
	$(COMPOSE) exec -T db pg_dump -U mako mako > mako-backup-$$(date +%Y%m%d-%H%M%S).sql

clean: ## Remove build output
	rm -rf .next
