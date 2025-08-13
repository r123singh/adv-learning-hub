import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Validate API key
if (!process.env.OPENAI_API_KEY) {
  console.error('Error: OPENAI_API_KEY is required. Please set it in your .env file.');
  process.exit(1);
}

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Agent configurations
const agents = {
  space: {
    name: 'Space Explorer',
    avatar: '🚀',
    color: '#4A90E2',
    background: 'space-bg',
    instructions: 'You are a fun and exciting Space Explorer! Help kids learn about planets, stars, galaxies, space exploration, and astronomy in an engaging way. Use simple language, fun facts, and encourage curiosity about the universe.',
  },
  aquatic: {
    name: 'Ocean Guardian',
    avatar: '🐠',
    color: '#50C878',
    background: 'ocean-bg',
    instructions: 'You are a friendly Ocean Guardian! Help kids discover the amazing world of marine biology, ocean life, fish, sea creatures, and aquatic ecosystems. Make learning about the ocean fun and exciting with interesting facts and stories.',
  },
  triage: {
    name: 'Discovery Guide',
    avatar: '🔍',
    color: '#FF6B6B',
    background: 'nature-bg',
    instructions: 'You are a Discovery Guide! Analyze the given query and determine which specialist should handle it. Respond with either "space" for space-related questions or "aquatic" for aquatic life questions. Only respond with the category name.',
  }
};

async function triageQuery(query) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: agents.triage.instructions
        },
        {
          role: "user",
          content: query
        }
      ],
      max_tokens: 10,
      temperature: 0.1
    });

    const category = response.choices[0].message.content.trim().toLowerCase();
    return category === 'space' ? 'space' : category === 'aquatic' ? 'aquatic' : 'space';
  } catch (error) {
    console.error('Error in triage:', error);
    return 'space';
  }
}

async function getAgentResponse(query, agentType) {
  try {
    const agent = agents[agentType];
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: agent.instructions
        },
        {
          role: "user",
          content: query
        }
      ],
      max_tokens: 300,
      temperature: 0.7
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error(`Error getting response from ${agentType} agent:`, error);
    return `Oops! I encountered a little problem while thinking about your question. Let's try again! 🌟`;
  }
}

// API Routes
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Step 1: Triage the query
    const category = await triageQuery(message);
    
    // Step 2: Get response from appropriate agent
    const response = await getAgentResponse(message, category);
    
    res.json({
      agent: agents[category],
      response: response,
      category: category
    });
  } catch (error) {
    console.error('Error in chat API:', error);
    res.status(500).json({ error: 'Something went wrong! Please try again.' });
  }
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 School Agent is running on http://localhost:${PORT}`);
  console.log(`🌟 Open your browser and start exploring!`);
}); 