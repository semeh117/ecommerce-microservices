const { createRxDatabase } = require('rxdb');
const { getRxStorageLoki } = require('rxdb/plugins/storage-lokijs');
const { LokiMemoryAdapter } = require('lokijs');
const { v4: uuidv4 } = require('uuid');

const notificationSchema = {
  version: 0,
  primaryKey: 'id',
  type: 'object',
  properties: {
    id:         { type: 'string', maxLength: 100 },
    user_id:    { type: 'number' },
    message:    { type: 'string' },
    type:       { type: 'string' },
    created_at: { type: 'string' },
  },
  required: ['id', 'user_id', 'message', 'type', 'created_at'],
};

let db;
let collection;

async function getDb() {
  if (db) return { db, collection };

  db = await createRxDatabase({
    name: 'notifications',
    storage: getRxStorageLoki({
      adapter: new LokiMemoryAdapter(),
    }),
    ignoreDuplicate: true,
  });

  await db.addCollections({ notifications: { schema: notificationSchema } });
  collection = db.notifications;

  console.log('✅ RxDB (LokiJS) initialized');
  return { db, collection };
}

async function createNotification(user_id, message, type) {
  const { collection } = await getDb();
  const doc = {
    id: uuidv4(),
    user_id,
    message,
    type,
    created_at: new Date().toISOString(),
  };
  await collection.insert(doc);
  return doc;
}

async function getNotification(id) {
  const { collection } = await getDb();
  const doc = await collection.findOne(id).exec();
  return doc ? doc.toJSON() : null;
}

async function getNotifications(user_id) {
  const { collection } = await getDb();
  const query = user_id
    ? collection.find({ selector: { user_id: { $eq: user_id } } })
    : collection.find();
  const docs = await query.exec();
  return docs.map(d => d.toJSON());
}

module.exports = { createNotification, getNotification, getNotifications };