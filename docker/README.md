# Docker

This directory contains Dockerfiles and docker-compose files that are used to build the application images and run other services
in containers respectively.

Each docker-compose file contains related services:

1. [Cockroach DB](./docker-compose-cockroachdb.yml)
2. [Cassandra DB](./docker-compose-cassandra.yml)
3. [Email Services](./docker-compose-email.yml)
4. [Kafka](./docker-compose-kafka.yml)
5. [Mongo](./docker-compose-mongo.yml)
6. [RabbitMQ](./docker-compose-rabbitmq.yml)
7. [Redis](./docker-compose-redis.yml)

You can run each separately(in a separate terminal session) with the command:

```shell
cd docker
docker compose -f docker-compose-<SERVICE_NAME>.yml
```

> where `<SERVICE_NAME>` is the name of the service you want to run. For example for Kafka:

```shell
docker compose -f docker-compose-kafka.yml
```

If you want to run all the services at once, there is a docker-compose file that has all the services defined [here](./docker-compose.yml). This can be run with the command:

```shell
cd docker
docker compose up
```

> By default, `docker-compose` uses a `docker-compose.yml` file if available, so no need to use the `-f` flag to specify a filename.
