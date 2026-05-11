const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, '../../proto/order.proto');
const packageDef = protoLoader.loadSync(PROTO_PATH, { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true });
const orderProto = grpc.loadPackageDefinition(packageDef).order;

const client = new orderProto.OrderService(
  process.env.ORDER_SERVICE_URL || 'localhost:50052',
  grpc.credentials.createInsecure()
);

const call = (method, request) =>
  new Promise((resolve, reject) =>
    client[method](request, (err, response) => (err ? reject(err) : resolve(response)))
  );

module.exports = {
  createOrder:       (data) => call('createOrder', data),
  getOrder:          (data) => call('getOrder', data),
  listOrders:        (data) => call('listOrders', data),
  updateOrderStatus: (data) => call('updateOrderStatus', data),
  deleteOrder:       (data) => call('deleteOrder', data),
};
