import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // This serves your HTML file automatically

app.post('/api/paraphrase', async(req, res) => {
    const { text, isPremium } = req.body;
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

    // The $1 Gatekeeper logic
    if (wordCount > 1000 && !isPremium) {
        return res.status(403).json({ error: "Limit reached. Upgrade for $1." });
    }

    try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                model: "llama-3.3-70b-versatile",
                messages: [{ role: "user", content: `Paraphrase this: ${text}` }]
            })
        });
        const data = await response.json();
        res.json({ result: data.choices[0].message.content });
    } catch (err) {
        res.status(500).json({ error: "AI Error" });
    }
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));