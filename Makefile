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

lint:
	# Add linters later (flake8, eslint)
	echo "No linters configured"
