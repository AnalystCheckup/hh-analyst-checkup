.PHONY: start-dev start-prod

start-dev:
	docker compose -f docker-compose.dev.yml up -d --build

start-prod:
	docker compose -f docker-compose.yml up -d --build