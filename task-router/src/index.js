const express = require('express');
const { connect } = require('./db');

const app = express();
app.use(express.json());

async function start() {
  const db = await connect();
  const messagesRouter = require('./routes/messages')(db);
  app.use('/api/messages', messagesRouter);

  const PORT = 3000;
  app.listen(PORT, () => console.log('Task Router running on', PORT));
}

start().catch(err => {
  console.error('Failed to start task-router', err);
  process.exit(1);
});