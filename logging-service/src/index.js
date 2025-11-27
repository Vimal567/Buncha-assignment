const express = require('express');
let client;
const ES_URL = "http://elasticsearch:9200";

if (ES_URL) {
  try {
    const { Client } = require('@elastic/elasticsearch');
    client = new Client({ node: ES_URL });
    console.log('Logging service will index to Elasticsearch at', ES_URL);
  } catch (e) {
    console.warn('Elasticsearch client failed to initialize', e.message);
    client = null;
  }
} else {
  console.log('ELASTICSEARCH_URL not configured');
  client = null;
}

const app = express();
app.use(express.json());

app.post('/logs', async (req, res) => {
  const doc = req.body;
  if (client) {
    try {
      await client.index({ index: 'comm-logs', document: doc });
      return res.status(201).json({ ok: true });
    } catch (err) {
      console.error('ES index error', err.message || err);
      console.log(JSON.stringify(doc));
      return res.status(500).json({ ok: false, error: err.message });
    }
  } else {
    console.log('LOG:', JSON.stringify(doc));
    return res.status(201).json({ ok: true, fallback: 'console' });
  }
});

const PORT = 3100;
app.listen(PORT, () => console.log('Logging service on', PORT));
