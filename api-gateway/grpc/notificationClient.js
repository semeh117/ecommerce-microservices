const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, '../../proto/notification.proto');
const packageDef = protoLoader.loadSync(PROTO_PATH, { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true });
const notifProto = grpc.loadPackageDefinition(packageDef).notification;

const client = new notifProto.NotificationService(
  process.env.NOTIFICATION_SERVICE_URL || 'localhost:50053',
  grpc.credentials.createInsecure()
);

const call = (method, request) =>
  new Promise((resolve, reject) =>
    client[method](request, (err, response) => (err ? reject(err) : resolve(response)))
  );

module.exports = {
  getNotifications: (data) => call('getNotifications', data),
  getNotification:  (data) => call('getNotification', data),
};
