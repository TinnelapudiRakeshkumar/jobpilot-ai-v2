const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function chatWithAI(message) {
  const response = await client.chat.completions.create({
    model: "gpt-4.1-mini",

    messages: [
      {
        role: "system",
        content:
          "You are JobPilot AI, a career assistant. Help users improve resumes, ATS score, cover letters, interview preparation, and job search. Give clear, practical, professional advice.",
      },
      {
        role: "user",
        content: message,
      },
    ],
  });

  return response.choices[0].message.content;
}

module.exports = {
  chatWithAI,
};