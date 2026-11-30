
import express from "express";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "100kb" }));
app.use(express.static(path.join(__dirname, "public")));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: "AI key is not configured." });
    }

    const messages = req.body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "No messages provided." });
    }

    const history = messages.slice(-20).map((m) => {
      if (!["user", "assistant"].includes(m.role) ||
          typeof m.content !== "string") {
        throw new Error("Invalid message format.");
      }

      return {
        role: m.role,
        content: m.content.slice(0, 4000)
      };
    });

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
      instructions: "Ты DARKGPT RED — дружелюбный, умный ИИ-ассистент. Отвечай на русском, если пользователь пишет по-русски. Будь полезным и понятным.",
      input: history
    });

    res.json({ reply: response.output_text });
  } catch (error) {
    console.error("Chat error:", error.message);
    res.status(500).json({
      error: "Не удалось получить ответ от ИИ. Проверь настройки сервера."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`DARKGPT RED running on port ${PORT}`);
});
