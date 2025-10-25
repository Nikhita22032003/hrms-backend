// backend/services/openaiClient.js
// Uses official OpenAI Node SDK (v4+ style). If using OpenRouter, adapt baseURL & key.
const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  // If using OpenRouter, you might need to pass base URL in requests; here we keep default.
});

module.exports = client;
