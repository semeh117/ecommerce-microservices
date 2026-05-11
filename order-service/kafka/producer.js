const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  clientId: 'order-service',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
});

const producer = kafka.producer();
let connected = false;

async function connect() {
  if (!connected) {
    await producer.connect();
    connected = true;
    console.log('✅ Kafka producer connected');
  }
}

async function publishOrderPlaced(order) {
  await connect();
  await producer.send({
    topic: 'order.placed',
    messages: [
      {
        key: String(order.id),
        value: JSON.stringify({
          orderId: order.id,
          userId: order.user_id,
          product: order.product,
          quantity: order.quantity,
          price: order.price,
          status: order.status,
          timestamp: new Date().toISOString(),
        }),
      },
    ],
  });
  console.log(`📤 Event published: order.placed for order #${order.id}`);
}

async function publishOrderStatusUpdated(order) {
  await connect();
  await producer.send({
    topic: 'order.status_updated',
    messages: [
      {
        key: String(order.id),
        value: JSON.stringify({
          orderId: order.id,
          userId: order.user_id,
          status: order.status,
          timestamp: new Date().toISOString(),
        }),
      },
    ],
  });
  console.log(`📤 Event published: order.status_updated for order #${order.id}`);
}

module.exports = { publishOrderPlaced, publishOrderStatusUpdated };
