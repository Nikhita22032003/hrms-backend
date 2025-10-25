const openai = require('../config/openaiClient');
const { db } = require("../firebase/firebaseAdmin");
const { jobDescriptionPrompt } = require('../utils/promptTemplates');


exports.generateJobDescription = async (req, res) => {
try {
const { role, skills, level, extra } = req.body;
if (!role) return res.status(400).json({ success: false, message: 'role required' });


const prompt = jobDescriptionPrompt({ role, skills: skills || '', level: level || 'Mid', extra: extra || '' });


const payload = { model: 'gpt-4o-mini', messages: [ { role: 'user', content: prompt } ] };
const aiResp = await openai.post('/chat/completions', payload);
const content = aiResp.data.choices?.[0]?.message?.content || aiResp.data.choices?.[0]?.text;


await db.collection('job_descriptions').add({ role, skills, level, extra, aiResult: content, createdAt: new Date() });


res.json({ success: true, data: content });
} catch (err) {
console.error(err.response?.data || err.message || err);
res.status(500).json({ success: false, message: 'Job generation failed' });
}
};