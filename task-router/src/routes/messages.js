const express = require('express');
const Joi = require('joi');
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');

const router = express.Router();
const messageSchema = Joi.object({
  message_id: Joi.string().optional(),
  channel: Joi.string().valid('email','sms','whatsapp').required(),
  to: Joi.string().required(),
  subject: Joi.string().optional().allow(''),
  body: Joi.string().required(),
  metadata: Joi.object().optional()
});

module.exports = (db) => {
  const messagesCol = db.collection('messages');
  const LOG_SERVICE = "http://logging-service:3100/logs";

  router.post('/', async (req, res) => {
    const { error, value } = messageSchema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const message_id = value.message_id || uuidv4();
    const trace_id = uuidv4();
    const doc = {
      message_id,
      channel: value.channel,
      to: value.to,
      subject: value.subject || '',
      body: value.body,
      metadata: value.metadata || {},
      status: 'pending',
      attempt: 0,
      createdAt: new Date(),
      trace_id
    };

    try {
      await messagesCol.insertOne(doc);
    } catch (err) {
      // duplicate insertion detected -> idempotency
      if (err.code === 11000) {
        const existing = await messagesCol.findOne({ message_id });
        return res.status(200).json({ message: 'duplicate', message_id, status: existing.status });
      }
      return res.status(500).json({ error: 'db_error', detail: err.message });
    }

    // Emit a log to Logging Service
    try {
      await axios.post(LOG_SERVICE, {
        timestamp: new Date().toISOString(),
        trace_id,
        service: 'task-router',
        event: 'message_received',
        message_id,
        channel: value.channel
      }, { timeout: 2000 });
    } catch (e) {
      // non-blocking
      console.warn('log post failed', e.message || e);
    }

    res.status(202).json({ message: 'accepted', message_id, trace_id });
  });

  return router;
};