const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const db = require('./db');

const PROTO_PATH = path.join(__dirname, '../proto/user.proto');
const packageDef = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true
});
const userProto = grpc.loadPackageDefinition(packageDef).user;

function createUser(call, callback) {
  try {
    const { name, email } = call.request;
    if (!name || !email)
      return callback({ code: grpc.status.INVALID_ARGUMENT, message: 'Name and email are required' });
    const user = db.createUser(name, email);
    callback(null, user);
  } catch (err) {
    callback({ code: grpc.status.INTERNAL, message: err.message });
  }
}

function getUser(call, callback) {
  const user = db.getUser(call.request.id);
  if (!user) return callback({ code: grpc.status.NOT_FOUND, message: 'User not found' });
  callback(null, user);
}

function updateUser(call, callback) {
  try {
    const { id, name, email } = call.request;
    const user = db.updateUser(id, name, email);
    if (!user) return callback({ code: grpc.status.NOT_FOUND, message: 'User not found' });
    callback(null, user);
  } catch (err) {
    callback({ code: grpc.status.INTERNAL, message: err.message });
  }
}

function deleteUser(call, callback) {
  const success = db.deleteUser(call.request.id);
  callback(null, { success, message: success ? 'User deleted' : 'User not found' });
}

function listUsers(call, callback) {
  const users = db.listUsers();
  callback(null, { users });
}

function main() {
  const server = new grpc.Server();
  server.addService(userProto.UserService.service, {
    createUser, getUser, updateUser, deleteUser, listUsers
  });
  server.bindAsync('0.0.0.0:50051', grpc.ServerCredentials.createInsecure(), (err, port) => {
    if (err) { console.error(err); return; }
    console.log(`✅ User Service running on port ${port}`);
  });
}

main();