const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, '../../proto/user.proto');
const packageDef = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true
});
const userProto = grpc.loadPackageDefinition(packageDef).user;

const client = new userProto.UserService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

const call = (method, request) =>
  new Promise((resolve, reject) =>
    client[method](request, (err, response) => (err ? reject(err) : resolve(response)))
  );

module.exports = {
  createUser:  (data) => call('createUser', data),
  getUser:     (data) => call('getUser', data),
  updateUser:  (data) => call('updateUser', data),
  deleteUser:  (data) => call('deleteUser', data),
  listUsers:   ()     => call('listUsers', {}),
};