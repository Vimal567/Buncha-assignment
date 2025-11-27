const { MongoClient } = require('mongodb');
const axios = require('axios');
const uri = "mongodb://mongo:27017/buncha";
const CHANNEL = "email";

async function main() {
  const client = new MongoClient(uri);
  await client.connect();
  const messages = client.db().collection('messages');
  const cs = messages.watch([{ $match: { 'fullDocument.channel': CHANNEL, operationType: 'insert' } }]);

  cs.on('change', async (change) => {
    const doc = change.fullDocument;
    try {
      await messages.updateOne({ message_id: doc.message_id }, { $set: { status: "sent" } });
      await axios.post("http://logging-service:3100/logs", { service: "worker", event: "sent", message_id: doc.message_id });
    } catch (err) {
      console.log(err.message)
    }
  });
}
main();
