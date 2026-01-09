# Useful local dev commands
.PHONY: seed run compose test lint

seed:
	python scripts/seed_load.py

run-agent:
	python agent/agent.py

compose:
	docker-compose -f docker-compose.dev.yml up --build

test:
	pytest -q

test-integration:
	docker-compose -f docker-compose.dev.yml up -d --build
	pytest tests/integration -q
	docker-compose -f docker-compose.dev.yml down

lint:
	# Add linters later (flake8, eslint)
	echo "No linters configured"
