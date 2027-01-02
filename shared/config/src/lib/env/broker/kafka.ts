import { ConsumerTopicConfig } from "node-rdkafka";

const kafkaSecurityProtocols = ["plaintext","ssl", "sasl_plaintext" , "sasl_ssl" , undefined] as const;
type KafkaSecurityProtocols = (typeof kafkaSecurityProtocols)[number];

const KafkaSecurityProtocol = (securityProtocol: string | undefined) : "plaintext" | "ssl" | "sasl_plaintext" | "sasl_ssl" | undefined => {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  if (!kafkaSecurityProtocols.includes(securityProtocol)) {
    throw new Error(`Kafka security protocol provided: ${securityProtocol} must be one of ${kafkaSecurityProtocols}`)
  }
  return securityProtocol as KafkaSecurityProtocols
}

const kafkaOffsetResets = ['smallest', 'earliest', 'beginning', 'largest', 'latest', 'end', 'error'] as const;

const KafkaAutoOffSetReset = (offsetReset: string | undefined) : ConsumerTopicConfig['auto.offset.reset'] => {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  if (!kafkaOffsetResets.includes(offsetReset)) {
    throw new Error(`Kafka auto offset reset provided: ${offsetReset} must be one of ${kafkaOffsetResets}`)
  }
  return offsetReset as ConsumerTopicConfig['auto.offset.reset']
}

// -1 lets librdkafka's partitioner choose the partition; a fixed index fails
// for topics that have fewer partitions.
const KafkaPartition = (partition: string | undefined): number =>
  partition === undefined || partition === '' ? -1 : Number(partition);

export default {
    // host:port list; librdkafka does not accept an http:// scheme and silently drops messages with one
    bootstrapServers: process.env.KAFKA_BOOTSTRAP_SERVERS || 'localhost:9092',
    partition: KafkaPartition(process.env.KAFKA_DEFAULT_PARTITION),
    security: {
      protocol: KafkaSecurityProtocol(process.env.KAFKA_SECURITY_PROTOCOL || undefined),
      saslUsername: process.env.KAFKA_SASL_USERNAME || "",
      saslPassword: process.env.KAFKA_SASL_PASSWORD || "",
      saslMechanism: process.env.KAFKA_SASL_MECHANISMS || "",
    },
    topics: {
      email: { 
        name: process.env.KAFKA_TOPIC_EMAIL_NAME || 'email-topic' ,
        partition: KafkaPartition(process.env.KAFKA_TOPIC_EMAIL_PARTITION),
        retryTopic: process.env.KAFKA_TOPIC_EMAIL_RETRY || 'email-topic-retry',
        deadLetterTopic: process.env.KAFKA_TOPIC_EMAIL_DLT || 'email-dead-letter-topic',        
      },
      sms: {
        name: process.env.KAFKA_TOPIC_SMS || 'sms-topic',
        retryQueue: process.env.KAFKA_TOPIC_SMS_RETRY || 'sms-topic-retry',
        partition: KafkaPartition(process.env.KAFKA_TOPIC_SMS_PARTITION),
        deadLetterTopic: process.env.KAFKA_TOPIC_SMS_DLT || 'sms-dead-letter-topic',
      },
      iospn: { 
        name: process.env.KAFKA_TOPIC_IOS_PN || 'iospn-topic', 
        partition: KafkaPartition(process.env.KAFKA_TOPIC_PN_PARTITION),
        retryTopic: process.env.KAFKA_TOPIC_PN_RETRY || 'iospn-topic-retry',
        deadLetterTopic: process.env.KAFKA_TOPIC_IOS_PN_DLT || 'iospn-dead-letter-topic',
      },
      androidpn: {
        name: process.env.KAFKA_TOPIC_ANDROID_PN || 'android-pn-topic', 
        partition: KafkaPartition(process.env.KAFKA_TOPIC_PN_PARTITION),
        retryTopic: process.env.KAFKA_TOPIC_PN_RETRY || 'android-pn-topic-retry',
        deadLetterTopic: process.env.KAFKA_TOPIC_ANDROID_PN_DLT || 'android-pn-dead-letter-topic',
      }    
    },
    consumer: {
      groupId: process.env.KAFKA_CONSUMER_GROUP_ID || 'niosys-consumer',
      // earliest: a new consumer group also reads notifications published before it first started
      offsetReset: KafkaAutoOffSetReset(process.env.KAFKA_CONSUMER_TOPIC_OFFSET_RESET || 'earliest')
    }
}
