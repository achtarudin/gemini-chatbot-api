import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import { extractText } from "./utils.js";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const GEMINI_MODEL = process.env.GEMINI_MODEL;
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")))

app.post("/api/chat", async (req, res) => {
  try {
    const messages = req.body?.messages;

    if (!messages) {
      throw new Error("Prompt is required!");
    }

    if (!Array.isArray(messages)) {
      throw new Error("Messages must be an array!");
    }

    const payload = messages.map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.content }],
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: payload,
      config: {
        systemInstruction: "Anda adalah chatter terhandal.",
      },
    });

    // const response = await ai.models.generateContent({
    //   model: GEMINI_MODEL,
    //   contents: payload[0].part[0].text,
    // });

    return res.json({ result: extractText(response) });
  } catch (error) {
    console.log(error.message);

    res.status(500).json({ message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
