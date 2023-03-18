import { ConsumerTopicConfig } from "node-rdkafka";

const kafkaSecurityProtocols = ["plaintext","ssl", "sasl_plaintext" , "sasl_ssl" , undefined] as const;
type KafkaSecurityProtocols = (typeof kafkaSecurityProtocols)[number];

const KafkaSecurityProtocol = (securityProtocol: string | undefined) : "plaintext" | "ssl" | "sasl_plaintext" | "sasl_ssl" | undefined => {
  // @ts-ignore
  if (!kafkaSecurityProtocols.includes(securityProtocol)) {
    throw new Error(`Kafka security protocol provided: ${securityProtocol} must be one of ${kafkaSecurityProtocols}`)
  }
  return securityProtocol as KafkaSecurityProtocols
}

const kafkaOffsetResets = ['smallest', 'earliest', 'beginning', 'largest', 'latest', 'end', 'error'] as const;

const KafkaAutoOffSetReset = (offsetReset: string | undefined) : ConsumerTopicConfig['auto.offset.reset'] => {
  // @ts-ignore
  if (!kafkaOffsetResets.includes(offsetReset)) {
    throw new Error(`Kafka auto offset reset provided: ${offsetReset} must be one of ${kafkaOffsetResets}`)
  }
  return offsetReset as ConsumerTopicConfig['auto.offset.reset']
}

export default {
    bootstrapServers: process.env.KAFKA_BOOTSTRAP_SERVERS || 'http://localhost:9092',
    security: {
      protocol: KafkaSecurityProtocol(process.env.KAFKA_SECURITY_PROTOCOL || undefined),
      saslUsername: process.env.KAFKA_SASL_USERNAME || "",
      saslPassword: process.env.KAFKA_SASL_PASSWORD || "",
      saslMechanism: process.env.KAFKA_SASL_MECHANISMS || "",
    },
    topics: {
      email: { 
        name: process.env.KAFKA_TOPIC_EMAIL_NAME || 'email-topic' ,
        partition: process.env.KAFKA_TOPIC_EMAIL_PARTITION || 3,
        retryQueue: process.env.KAFKA_TOPIC_EMAIL_RETRY || 'email-queue-retry',
        dltQueue: process.env.KAFKA_TOPIC_EMAIL_DLT || 'email-queue-dlt',        
      },
      sms: {
        name: process.env.KAFKA_TOPIC_SMS || 'sms-queue',
        dlx: process.env.KAFKA_TOPIC_SMS_DLX || 'sms-queue-dlx',
        retryQueue: process.env.KAFKA_TOPIC_SMS_RETRY || 'sms-queue-retry',
        dltQueue: process.env.KAFKA_TOPIC_SMS_DLT || 'sms-queue-dlt',
      },
      iospn: { 
        name: process.env.KAFKA_TOPIC_PN || 'pn-queue', 
        dlx: process.env.KAFKA_TOPIC_PN_DLX || 'pn-queue-dlx',
        retryQueue: process.env.KAFKA_TOPIC_PN_RETRY || 'pn-queue-retry',
        dltQueue: process.env.KAFKA_TOPIC_PN_DLT || 'pn-queue-dlt',
      },
      androidpn: {

      }    
    },
    consumer: {
      offsetReset: KafkaAutoOffSetReset(process.env.KAFKA_CONSUMER_TOPIC_OFFSET_RESET || 'latest')
    }
}
