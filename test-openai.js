const OpenAI = require("openai");
require("dotenv").config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1", // ✅ for free OpenRouter API
});

async function testAI() {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are a resume analyzer assistant." },
        { role: "user", content: "Analyze this resume summary: 'Software engineer with 3 years experience in MERN stack.'" }
      ],
    });

    console.log("✅ AI Response:");
    console.log(response.choices[0].message.content);
  } catch (error) {
    console.error("❌ Error:", error);
  }
}

testAI();
