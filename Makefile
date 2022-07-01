setup-trivy:
	curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b ./bin v0.16.0

install:
	yarn install

start:
	yarn start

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

build-docker:
	./scripts/docker/build_docker.sh

push-docker:
	./scripts/docker/push_docker.sh

all: install lint lint-docker test