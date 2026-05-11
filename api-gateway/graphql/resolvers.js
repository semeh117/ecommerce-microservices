const userClient = require('../grpc/userClient');
const orderClient = require('../grpc/orderClient');
const notifClient = require('../grpc/notificationClient');

const resolvers = {
  Query: {
    users:    async () => (await userClient.listUsers()).users,
    user:     async (_, { id }) => userClient.getUser({ id }),

    orders:   async (_, { user_id }) => (await orderClient.listOrders({ user_id: user_id || 0 })).orders,
    order:    async (_, { id }) => orderClient.getOrder({ id }),

    notifications: async (_, { user_id }) => (await notifClient.getNotifications({ user_id: user_id || 0 })).notifications,
    notification:  async (_, { id }) => notifClient.getNotification({ id }),
  },

  Mutation: {
    createUser:        async (_, args) => userClient.createUser(args),
    updateUser:        async (_, args) => userClient.updateUser(args),
    deleteUser:        async (_, { id }) => userClient.deleteUser({ id }),

    createOrder:       async (_, args) => orderClient.createOrder(args),
    updateOrderStatus: async (_, args) => orderClient.updateOrderStatus(args),
    deleteOrder:       async (_, { id }) => orderClient.deleteOrder({ id }),
  },
};

module.exports = resolvers;