import OpenAI from 'openai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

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
    name: 'Space Tutor',
    instructions: 'You are a space tutor. Provide assistance with space-related queries. Answer questions about planets, stars, galaxies, space exploration, and astronomy.',
  },
  aquatic: {
    name: 'Aquatic Tutor',
    instructions: 'You are an aquatic tutor. Provide assistance with aquatic life-related queries. Answer questions about marine biology, ocean life, fish, sea creatures, and aquatic ecosystems.',
  },
  triage: {
    name: 'Triage Agent',
    instructions: 'You are a triage agent. Analyze the given query and determine which specialist agent should handle it. Respond with either "space" for space-related questions or "aquatic" for aquatic life questions. Only respond with the category name.',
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
    return category === 'space' ? 'space' : category === 'aquatic' ? 'aquatic' : 'space'; // default to space
  } catch (error) {
    console.error('Error in triage:', error);
    return 'space'; // default fallback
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
      max_tokens: 500,
      temperature: 0.7
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error(`Error getting response from ${agentType} agent:`, error);
    return `Sorry, I encountered an error while processing your ${agentType}-related question.`;
  }
}

async function main() {
  const query = 'What is the earth made of?';
  console.log(`Query: ${query}`);
  
  // Step 1: Triage the query
  console.log('\n🔍 Analyzing query...');
  const category = await triageQuery(query);
  console.log(`📋 Category: ${category}`);
  
  // Step 2: Get response from appropriate agent
  console.log(`\n🤖 Getting response from ${agents[category].name}...`);
  const response = await getAgentResponse(query, category);
  
  console.log(`\n💬 Response:`);
  console.log(response);
}

main().catch((e) => {
  console.error('Error in main:', e);
});

// To run this code using npm, make sure you have a `package.json` file with the following script:
// 
// "scripts": {
//   "start": "node index.js"
// }
// 
// Then, in your terminal, run:
// 
//     npm start
// 
// This will execute `index.js` using Node.js.
