#!/bin/sh
DELAY=10

rabbitmqctl stop_app

echo ">>>>>>>> Joining cluster"

sleep $DELAY

rabbitmqctl join_cluster queue-primary@queue-primary

sleep $DELAY

rabbitmqctl start_app
