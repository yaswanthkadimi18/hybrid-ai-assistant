// test-ai.js
require('dotenv').config();
const aiService = require('./services/aiService');

async function testAI() {
    console.log('🧪 Testing AI Service with Groq...');
    console.log('API Key:', process.env.GROQ_API_KEY ? '✅ Set' : '❌ Not set');
    console.log('Model:', process.env.GROQ_MODEL);
    console.log('Provider:', process.env.AI_PROVIDER);

    // Mock user
    const testUser = {
        _id: 'test123',
        name: 'Test User',
        preferences: {
            wakeWord: 'hey anvi',
            voiceSpeed: 1
        }
    };

    // Test different messages
    const testMessages = [
        'Hello, what is your name?',
        'What time is it?',
        'Tell me a joke',
        'How are you today?'
    ];

    for (const msg of testMessages) {
        console.log(`\n📤 Testing: "${msg}"`);
        const response = await aiService.getAIResponse(msg, testUser);
        console.log(`📥 Response: "${response}"`);
    }
}

testAI();