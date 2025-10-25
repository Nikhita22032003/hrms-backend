// backend/controllers/chatbotController.js

const OpenAI = require("openai").default;
const { saveChatPair, loadConversationMessages } = require("./chatStorage");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_API_BASE_URL || "https://api.openai.com/v1",
});

exports.query = async (req, res) => {
  try {
    const { message, conversationId, uid } = req.body;

    // Load previous conversation (optional memory)
    const previousMessages = await loadConversationMessages(conversationId);
    const history = previousMessages.map((m) => ({
      role: m.role,
      content: m.text,
    }));

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a helpful HR recruiter assistant." },
        ...history,
        { role: "user", content: message },
      ],
    });

    const reply = completion.choices[0].message.content;

    // Save both user + AI messages to Firestore
    const newConversationId = await saveChatPair({
      uid: uid || "anonymous",
      conversationId,
      userMessage: message,
      aiMessage: reply,
    });

    res.json({ reply, conversationId: newConversationId });
  } catch (error) {
    console.error("Chatbot Error:", error);
    res.status(500).json({ error: "Chatbot failed", details: error.message });
  }
};
