const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type User {
    id: Int
    name: String
    email: String
    created_at: String
  }

  type Order {
    id: Int
    user_id: Int
    product: String
    quantity: Int
    price: Float
    status: String
    created_at: String
  }

  type Notification {
    id: String
    user_id: Int
    message: String
    type: String
    created_at: String
  }

  type DeleteResult {
    success: Boolean
    message: String
  }

  type Query {
    users: [User]
    user(id: Int!): User
    orders(user_id: Int): [Order]
    order(id: Int!): Order
    notifications(user_id: Int): [Notification]
    notification(id: String!): Notification
  }

  type Mutation {
    createUser(name: String!, email: String!): User
    updateUser(id: Int!, name: String, email: String): User
    deleteUser(id: Int!): DeleteResult
    createOrder(user_id: Int!, product: String!, quantity: Int!, price: Float!): Order
    updateOrderStatus(id: Int!, status: String!): Order
    deleteOrder(id: Int!): DeleteResult
  }
`;

module.exports = typeDefs;