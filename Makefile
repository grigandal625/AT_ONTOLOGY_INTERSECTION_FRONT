-include .env

IMAGE ?= grigandal625/at-ontology-intersection-front:latest
CONTAINER ?= at-ontology-intersection-front
PORT ?= 5000

build:
	docker build -t "${IMAGE}" .

start:
	docker run --name "${CONTAINER}" -d -p "${PORT}:${PORT}" --env-file .env "${IMAGE}"

stop:
	-docker kill "${CONTAINER}"
	-docker rm "${CONTAINER}"

push:
	docker push "${IMAGE}"
