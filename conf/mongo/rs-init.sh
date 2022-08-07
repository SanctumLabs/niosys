#!/bin/bash

# Replica Set initialization script

DELAY=25

mongo <<EOF
var config = {
    "_id": "dbrs",
    "version": 1,
    "members": [
        {
            "_id": 1,
            "host": "niosys-docdb-primary:27017",
            "priority": 3
        },
        {
            "_id": 2,
            "host": "niosys-docdb-secondary-one:27017",
            "priority": 2
        },
        {
            "_id": 3,
            "host": "niosys-docdb-secondary-two:27017",
            "priority": 1
        }
    ]
};
rs.initiate(config, { force: true });
rs.status();
EOF

echo "****** Waiting for ${DELAY} seconds for replicaset configuration to be applied ******"

sleep $DELAY
