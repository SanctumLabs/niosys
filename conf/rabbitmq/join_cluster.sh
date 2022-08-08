#!/bin/sh
docker exec -it niosys-queue-secondary-one bash -c "rabbitmqctl stop_app"
docker exec -it niosys-queue-secondary-one bash -c "rabbitmqctl join_cluster queue-primary@niosys-queue-primary"
docker exec -it niosys-queue-secondary-one bash -c "rabbitmqctl start_app"

docker exec -it niosys-queue-secondary-two bash -c "rabbitmqctl stop_app"
docker exec -it niosys-queue-secondary-two bash -c "rabbitmqctl join_cluster queue-primary@niosys-queue-primary"
docker exec -it niosys-queue-secondary-two bash -c "rabbitmqctl start_app"
