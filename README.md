# 🛒 E-Commerce Microservices

> Node.js microservices architecture with gRPC, REST, GraphQL, Kafka, SQLite3, and RxDB

## Architecture

```
Client
  │
  ▼
API Gateway (port 3000)        ← REST + GraphQL
  │   │   │
  │   │   └─── gRPC ──► Notification Service (port 50053) ── RxDB (LokiJS)
  │   └──────── gRPC ──► Order Service       (port 50052) ── SQLite3
  └──────────── gRPC ──► User Service        (port 50051) ── SQLite3
                              │
                              ▼
                        Kafka Broker (port 9092)
                              │
                              ▼
                     Notification Service (consumer)
```

## Kafka Topics

| Topic | Producer | Consumer | Trigger |
|---|---|---|---|
| `order.placed` | Order Service | Notification Service | New order created |
| `order.status_updated` | Order Service | Notification Service | Order status changed |

## Services

| Service | Port | DB | Role |
|---|---|---|---|
| API Gateway | 3000 | — | REST + GraphQL entry point |
| User Service | 50051 | SQLite3 | User CRUD via gRPC |
| Order Service | 50052 | SQLite3 | Order CRUD + Kafka producer |
| Notification Service | 50053 | RxDB (LokiJS) | Kafka consumer + notifications |

## Installation & Setup

### 1. Install dependencies
```bash
cd user-service && npm install
cd ../order-service && npm install
cd ../notification-service && npm install
cd ../api-gateway && npm install
```

### 2. Start all services (4 terminals)
```bash
# Terminal 1
cd user-service && npm start

# Terminal 2
cd order-service && npm start

# Terminal 3
cd notification-service && npm start

# Terminal 4
cd api-gateway && npm start
```

## REST API Endpoints

### Users
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/users` | Create user |
| GET | `/api/users` | List all users |
| GET | `/api/users/:id` | Get user by ID |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |

### Orders
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/orders` | Create order (triggers Kafka) |
| GET | `/api/orders` | List orders (filter: `?user_id=1`) |
| GET | `/api/orders/:id` | Get order by ID |
| PATCH | `/api/orders/:id/status` | Update order status |
| DELETE | `/api/orders/:id` | Delete order |

### Notifications
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications` | List notifications (filter: `?user_id=1`) |
| GET | `/api/notifications/:id` | Get notification by ID |

## GraphQL API

Playground: http://localhost:3000/graphql

### Example Queries

```graphql
# Get all users
query {
  users { id name email }
}

# Get orders for a specific user (only request what you need)
query {
  orders(user_id: 1) {
    id product quantity price status
  }
}

# Get notifications for user
query {
  notifications(user_id: 1) {
    id message type created_at
  }
}
```

### Example Mutations

```graphql
# Create a user
mutation {
  createUser(name: "Alice", email: "alice@example.com") {
    id name email
  }
}

# Place an order (triggers Kafka → Notification)
mutation {
  createOrder(user_id: 1, product: "Laptop", quantity: 1, price: 999.99) {
    id product status
  }
}
```

## Full Demo Scenario

1. Create a user → `POST /api/users`
2. Place an order → `POST /api/orders` → Kafka fires `order.placed`
3. Notification Service receives event → stores notification in RxDB
4. Query notifications via GraphQL → `{ notifications(user_id: 1) { message } }`

## Proto Files

- `proto/user.proto` — UserService (5 RPC methods)
- `proto/order.proto` — OrderService (5 RPC methods)
- `proto/notification.proto` — NotificationService (2 RPC methods)

## Tech Stack

- **Runtime**: Node.js
- **gRPC**: `@grpc/grpc-js` + `@grpc/proto-loader`
- **REST**: Express.js
- **GraphQL**: Apollo Server + Express
- **Messaging**: Kafka (`kafkajs`)
- **SQL DB**: SQLite3 (`better-sqlite3`)
- **NoSQL DB**: RxDB with LokiJS adapter
- **Kafka UI**: provectuslabs/kafka-ui
