// api.js
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
});

export async function translateText(text, targetLang) {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "system",
        content: `You are a helpful assistant that translates text to ${targetLang}.`,
      },
      {
        role: "user",
        content: text,
      },
    ],
  });

  return response.choices[0].message.content.trim();
}
