const { Kafka } = require('kafkajs');
const { createNotification } = require('../db');

const kafka = new Kafka({
  clientId: 'notification-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
});

const consumer = kafka.consumer({ groupId: 'notification-group' });

async function startConsumer() {
  await consumer.connect();
  console.log('✅ Kafka consumer connected');

  await consumer.subscribe({ topics: ['order.placed', 'order.status_updated'], fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      try {
        const data = JSON.parse(message.value.toString());
        console.log(`📥 Event received [${topic}]:`, data);

        if (topic === 'order.placed') {
          await createNotification(
            data.userId,
            `Your order #${data.orderId} for "${data.product}" (x${data.quantity}) has been placed successfully!`,
            'ORDER_PLACED'
          );
        }

        if (topic === 'order.status_updated') {
          await createNotification(
            data.userId,
            `Your order #${data.orderId} status has been updated to: ${data.status}`,
            'ORDER_STATUS_UPDATED'
          );
        }

        console.log(`✅ Notification saved for user #${data.userId}`);
      } catch (err) {
        console.error('Error processing Kafka message:', err.message);
      }
    },
  });
}

module.exports = { startConsumer };
