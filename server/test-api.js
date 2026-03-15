// test-api.js
require('dotenv').config();
const aiService = require('./services/aiService');

async function test() {
    console.log('🧪 Testing AI Service...');
    console.log('API Key:', process.env.GROQ_API_KEY ? '✅ Set' : '❌ Not set');

    const response = await aiService.getAIResponse(
        'Hello, what is your name?',
        { name: 'Test User' }
    );

    console.log('Response:', response);
}

test();