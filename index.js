import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Seguridad básica
app.use(cors());
app.use(express.json({ limit: "10kb" }));

// Anti-abuso (protege tu API 💀)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50
});
app.use("/generate", limiter);

// Endpoint principal
app.post("/generate", async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt vacío" });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "Eres una AI experta en crear contenido viral para redes sociales." },
          { role: "user", content: prompt }
        ],
        temperature: 0.8
      })
    });

    const data = await response.json();
    res.json({ result: data.choices[0].message.content });

  } catch (error) {
    res.status(500).json({ error: "Error del servidor" });
  }
});

// Test
app.get("/", (req, res) => {
  res.send("AutoPost AI Backend activo 🚀");
});

app.listen(PORT, () => {
  console.log("Servidor activo en puerto", PORT);
});
