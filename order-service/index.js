const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const db = require('./db');
const { publishOrderPlaced, publishOrderStatusUpdated } = require('./kafka/producer');

const PROTO_PATH = path.join(__dirname, '../proto/order.proto');
const packageDef = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true
});
const orderProto = grpc.loadPackageDefinition(packageDef).order;

async function createOrder(call, callback) {
  try {
    const { user_id, product, quantity, price } = call.request;
    if (!user_id || !product || !quantity || !price)
      return callback({ code: grpc.status.INVALID_ARGUMENT, message: 'All fields are required' });

    const order = db.createOrder(user_id, product, quantity, price);

    // Fire Kafka event (non-blocking)
    publishOrderPlaced(order).catch(err => console.error('Kafka error:', err.message));

    callback(null, order);
  } catch (err) {
    callback({ code: grpc.status.INTERNAL, message: err.message });
  }
}

function getOrder(call, callback) {
  const order = db.getOrder(call.request.id);
  if (!order) return callback({ code: grpc.status.NOT_FOUND, message: 'Order not found' });
  callback(null, order);
}

function listOrders(call, callback) {
  const orders = db.listOrders(call.request.user_id);
  callback(null, { orders });
}

async function updateOrderStatus(call, callback) {
  try {
    const { id, status } = call.request;
    const order = db.updateStatus(id, status);
    if (!order) return callback({ code: grpc.status.NOT_FOUND, message: 'Order not found' });

    publishOrderStatusUpdated(order).catch(err => console.error('Kafka error:', err.message));

    callback(null, order);
  } catch (err) {
    callback({ code: grpc.status.INTERNAL, message: err.message });
  }
}

function deleteOrder(call, callback) {
  const success = db.deleteOrder(call.request.id);
  callback(null, { success, message: success ? 'Order deleted' : 'Order not found' });
}

function main() {
  const server = new grpc.Server();
  server.addService(orderProto.OrderService.service, {
    createOrder, getOrder, listOrders, updateOrderStatus, deleteOrder,
  });
  server.bindAsync('0.0.0.0:50052', grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) { console.error(err); return; }
    console.log(`✅ Order Service running on port ${port}`);
  });
}

main();