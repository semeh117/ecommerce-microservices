const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const { getNotification, getNotifications } = require('./db');
const { startConsumer } = require('./kafka/consumer');

const PROTO_PATH = path.join(__dirname, '../proto/notification.proto');
const packageDef = protoLoader.loadSync(PROTO_PATH, { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true });
const notificationProto = grpc.loadPackageDefinition(packageDef).notification;

async function getNotificationsRpc(call, callback) {
  try {
    const notifications = await getNotifications(call.request.user_id);
    callback(null, { notifications });
  } catch (err) {
    callback({ code: grpc.status.INTERNAL, message: err.message });
  }
}

async function getNotificationRpc(call, callback) {
  try {
    const notification = await getNotification(call.request.id);
    if (!notification) return callback({ code: grpc.status.NOT_FOUND, message: 'Notification not found' });
    callback(null, notification);
  } catch (err) {
    callback({ code: grpc.status.INTERNAL, message: err.message });
  }
}

async function main() {
  // Start Kafka consumer
  try {
    await startConsumer();
  } catch (err) {
    console.warn('⚠️  Kafka not available, running without consumer:', err.message);
  }

  const server = new grpc.Server();
  server.addService(notificationProto.NotificationService.service, {
    getNotifications: getNotificationsRpc,
    getNotification: getNotificationRpc,
  });
  server.bindAsync('0.0.0.0:50053', grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) { console.error(err); return; }
    console.log(`✅ Notification Service running on port ${port}`);
  });
}

main();
