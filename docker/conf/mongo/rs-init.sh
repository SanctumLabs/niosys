#!/bin/bash

# Replica Set initialization script

DELAY=25

until mongo --host niosys-mongodb-primary --eval "print(\"waited for connection\")"
do
    sleep 2
done
echo "Connection finished"
echo "Creating replica set"

mongo --host niosys-mongodb-primary <<EOF
var config = {
    "_id": "dbrs",
    "version": 1,
    "members": [
        {
            "_id": 1,
            "host": "niosys-mongodb-primary:27017",
            "priority": 3
        },
        {
            "_id": 2,
            "host": "niosys-mongodb-secondary-one:27017",
            "priority": 2
        },
        {
            "_id": 3,
            "host": "niosys-mongodb-secondary-two:27017",
            "priority": 1
        }
    ]
};
rs.initiate(config, { force: true });
rs.status();

db.createUser({
  user: 'niosysUser',
  pwd: 'niosysPassword',
  roles: [{ role: 'root', db: 'admin' }],
});
EOF

echo "****** Waiting for ${DELAY} seconds for replicaset configuration to be applied ******"

sleep $DELAY

echo "replica set created"