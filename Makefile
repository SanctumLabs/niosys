########################################################################################################################################
# Setup commands
########################################################################################################################################

setup-trivy:
	curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b ./bin v0.16.0

install:
	yarn install

########################################################################################################################################
# Application commands
########################################################################################################################################

start-app:
	yarn start:app
.PHONY: start-app

########################################################################################################################################

test:
	yarn test

test-cover:
	yarn test:cover

# Performs an audit on the frontend & scans dependencies on the production dependencies alone
audit:
	yarn audit --audit-level=critical --group dependencies

# Performs an audit on the frontend & scans all dependencies, devDependencies, dependencies, optionalDependencies
audit-all:
	yarn audit --audit-level=critical

# Perform audit on the licenses used in the project
scan-licenses:
	yarn scan:licenses --failOn 'GPL License'

scan-docker-image:
	@echo "Scanning Docker Image: $(IMAGE)"
	./bin/trivy $(IMAGE)

lint-docker:
	docker run --rm -i hadolint/hadolint < Dockerfile

lint:
	yarn lint

lint-fix:
	yarn lint:fix

build:
	yarn build

########################################################################################################################################
# Docker commands
########################################################################################################################################

# Builds docker image for consumer application
# Usage: make build-consumer-docker VERSION=1.0.0
build-consumer-docker:
	docker build -f Dockerfile.consumer -t consumer:"$(VERSION)" .
.PHONY: build-consumer-docker

# Build docker image for application
# Usage: make build-niosys-docker VERSION=1.0.0
build-niosys-docker:
	docker build -t niosys:"$(VERSION)" .
.PHONY: build-niosys-docker

# Starts all services
start-docker:
	COMPOSE_PROFILES=roachdb,kafka,monitoring,redis,mongodb,baruapepe docker compose up
.PHONY: start-docker

# Starts 3 Kafka brokers, 1 Zookeeper, 1 Schema Registry & 1 Kafka UI service
start-kafka:
	docker compose --profile kafka up
.PHONY: start-kafka

# Starts 1 Redis Proxy, 1 Redis cluster bootstrap service & 6 Redis nodes
start-redis:
	docker compose --profile redis up
.PHONY: start-redis

# Starts 3 RabbitMQ services
start-rabbitmq:
	docker compose --profile rabbitmq up
.PHONY: start-rabbitmq

# Starts 3 MongoDB services and a mongo client
start-mongodb:
	docker compose --profile mongo up
.PHONY: start-mongodb

# Starts PostgreSQL on localhost:5432 with the API's default credentials; then run `yarn db:migrate`
start-postgres:
	docker compose --profile postgres up
.PHONY: start-postgres

# Starts 3 Cockroach DB services and an initializer client
start-cockroachdb:
	docker compose --profile roachdb up
.PHONY: start-cockroachdb

# Starts Zipkin, Grafana and Prometheus
start-monitoring:
	docker compose --profile monitoring up
.PHONY: start-monitoring

# Starts Flower, SMTP, BaruaPepe API and Workers
start-baruapepe:
	docker compose --profile baruapepe up
.PHONY: start-baruapepe

########################################################################################################################################

all: install lint lint-docker test
########################################################################################################################
# Architecture diagrams (docs/architecture -> docs/diagrams), behind the project page (.portfolio.md)
########################################################################################################################

LIKEC4 = npx -y likec4@1.62.0
DIAGRAM_SOURCES = docs/architecture
DIAGRAM_HASH = docs/diagrams/SOURCES.sha256

# Archify draws the flows (docs/architecture/*.sequence.json). The skill is listed in skills-lock.json and
# kept out of git; `make diagrams-tools` restores it.
SKILLS = npx -y skills@1.12.2
ARCHIFY = node .claude/skills/archify/bin/archify.mjs
SEQUENCES = $(wildcard $(DIAGRAM_SOURCES)/*.sequence.json)

.PHONY: diagrams-tools
diagrams-tools: ## Restore the Archify skill pinned in skills-lock.json
	$(SKILLS) install --frozen-lockfile --agent claude-code --copy --no-telemetry

.PHONY: diagrams
diagrams: ## Export the LikeC4 views to PNGs and the Archify sequences to SVGs in docs/diagrams
	$(LIKEC4) validate $(DIAGRAM_SOURCES)
	$(LIKEC4) export png $(DIAGRAM_SOURCES) -o docs/diagrams --flat
	cat $(DIAGRAM_SOURCES)/*.c4 | sha256sum | cut -d' ' -f1 > $(DIAGRAM_HASH)
	@for f in $(SEQUENCES); do \
		name=$$(basename $$f .sequence.json); \
		$(ARCHIFY) validate sequence $$f --quality showcase --repo-root . \
			&& $(ARCHIFY) export-svg sequence $$f docs/diagrams/$$name.svg --theme light --repo-root . \
			|| exit 1; \
	done

.PHONY: diagrams-check
diagrams-check: ## Fail if a diagram source is invalid or changed since docs/diagrams was exported
	$(LIKEC4) validate $(DIAGRAM_SOURCES)
	@test "$$(cat $(DIAGRAM_SOURCES)/*.c4 | sha256sum | cut -d' ' -f1)" = "$$(cat $(DIAGRAM_HASH))" \
		|| (echo "docs/architecture changed since docs/diagrams was exported; run 'make diagrams' and commit the result" && exit 1)
	@for view in $$(sed -nE 's/^[[:space:]]*view[[:space:]]+([A-Za-z0-9_]+).*/\1/p' $(DIAGRAM_SOURCES)/*.c4); do \
		test -f docs/diagrams/$$view.png \
			|| { echo "docs/diagrams/$$view.png is missing; run 'make diagrams' and commit the result"; exit 1; }; \
	done
	@tmp=$$(mktemp -d); for f in $(SEQUENCES); do \
		name=$$(basename $$f .sequence.json); \
		$(ARCHIFY) validate sequence $$f --quality showcase --repo-root . || exit 1; \
		$(ARCHIFY) export-svg sequence $$f $$tmp/$$name.svg --theme light --repo-root . > /dev/null || exit 1; \
		cmp -s $$tmp/$$name.svg docs/diagrams/$$name.svg \
			|| { echo "$$f changed since docs/diagrams/$$name.svg was exported; run 'make diagrams' and commit the result"; exit 1; }; \
	done
