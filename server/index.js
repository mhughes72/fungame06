import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import OpenAI from 'openai'
import 'dotenv/config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const port = process.env.PORT || 3000

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, '../dist')))

app.post('/api/color', async (req, res) => {
  const { prompt } = req.body
  if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
    return res.status(400).json({ error: 'prompt is required' })
  }
  if (prompt.length > 500) {
    return res.status(400).json({ error: 'prompt must be under 500 characters' })
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are a creative color interpreter. Given any input — a mood, memory, scene, word, or idea — respond with a color palette that emotionally and aesthetically represents it.

Return ONLY valid JSON in this exact shape:
{
  "palette": [
    { "r": 0-255, "g": 0-255, "b": 0-255, "name": "short evocative color name", "role": "dominant|accent|shadow|highlight|neutral" },
    { "r": 0-255, "g": 0-255, "b": 0-255, "name": "...", "role": "..." },
    { "r": 0-255, "g": 0-255, "b": 0-255, "name": "...", "role": "..." },
    { "r": 0-255, "g": 0-255, "b": 0-255, "name": "...", "role": "..." },
    { "r": 0-255, "g": 0-255, "b": 0-255, "name": "...", "role": "..." }
  ],
  "reasoning": "2-3 sentences explaining why these colors capture the essence of the input"
}

Always return exactly 5 colors. Make the palette feel cohesive and intentional, not random.`,
        },
        { role: 'user', content: prompt.trim() },
      ],
    })

    const data = JSON.parse(completion.choices[0].message.content)

    if (!Array.isArray(data.palette) || data.palette.length !== 5) {
      return res.status(500).json({ error: 'Unexpected response shape from model' })
    }

    res.json(data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Failed to generate palette' })
  }
})

app.get('/{*path}', (_req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'))
})

app.listen(port, () => console.log(`Server running on port ${port}`))
