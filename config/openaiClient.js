const axios = require('axios');
require('dotenv').config();


const openai = axios.create({
baseURL: process.env.OPENAI_API_BASE_URL, // e.g. https://openrouter.ai/api/v1
headers: {
Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
'Content-Type': 'application/json'
},
timeout: 60000
});


module.exports = openai;