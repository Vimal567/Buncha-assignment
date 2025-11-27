const { MongoClient } = require('mongodb');
const uri = 'mongodb://mongo:27017/buncha';
let client, db;

async function connect() {
  client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();
  db = client.db();
  // Ensuring unique index on message_id
  await db.collection('messages').createIndex({ message_id: 1 }, { unique: true });
  await db.collection('messages').createIndex({ nextAttemptAt: 1 });
  return db;
}

function getDb() { return db; }
module.exports = { connect, getDb };