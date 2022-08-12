export default {
    bootstrapServers: process.env.BROKER_BOOTSTRAP_SERVERS || 'http://localhost:9092',
    // @ts-ignore
    offsetReset: process.env.BROKER_OFFSET_RESET || 'smallest' | 'earliest' | 'beginning' | 'largest' | 'latest' | 'end' | 'error',
}
