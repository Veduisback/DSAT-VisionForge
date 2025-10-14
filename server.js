const express = require("express");
const cors = require("cors");
const fetch = (...args) => import("node-fetch").then(({ default: fetch }) => fetch(...args));

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// ⬇️ PASTE YOUR HUGGING FACE TOKEN HERE
const HUGGING_FACE_TOKEN = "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";

app.post("/ask", async (req, res) => {
  const { prompt } = req.body;

  // Simple check to make sure you've added your token
  if (!HUGGING_FACE_TOKEN || HUGGING_FACE_TOKEN === "hf_your_token_here") {
    return res.status(500).json({ error: "Server is missing Hugging Face API token." });
  }

  try {
    const response = await fetch(
  "https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${HUGGING_FACE_TOKEN}`
        },
        body: JSON.stringify({ inputs: prompt })
      }
    );

    const text = await response.text();
    let data;

    try {
      data = JSON.parse(text);
    } catch {
      console.error("⚠️ Raw HF response:", text);
      return res.status(502).json({ error: "Invalid response from Hugging Face." });
    }

    res.json(data);
  } catch (err) {
    console.error("❌ Server error:", err);
    res.status(500).json({ error: "Server error contacting Hugging Face." });
  }
});

app.listen(3000, () =>
  console.log("✅ NivraBot running — open http://localhost:3000/ai.html")
);