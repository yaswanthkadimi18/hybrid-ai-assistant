// test-final.js
require('dotenv').config();
const aiService = require('./services/aiService');

async function testAI() {
    console.log('🧪 Testing AI Service with fixes...\n');

    // Wait for initialization with timeout
    console.log('⏳ Waiting for AI service to initialize...');
    const ready = await aiService.waitForInitialization(5000);

    if (!ready) {
        console.log('❌ AI Service not ready after waiting');
        console.log('Model info:', aiService.getModelInfo());
        return;
    }

    console.log('✅ AI Service is ready!\n');
    console.log('Model info:', aiService.getModelInfo());

    const testMessages = [
        "Hello, what's your name?",
        "Tell me a joke",
        "What's the weather like?",
        "How are you today?",
        "What can you do?"
    ];

    for (const msg of testMessages) {
        console.log(`\n📤 Testing: "${msg}"`);
        try {
            const response = await aiService.getAIResponse(msg, { name: 'Test User' });
            console.log(`📥 Response: "${response}"`);
        } catch (error) {
            console.log(`❌ Error: ${error.message}`);
        }
    }
}

// Run the test
testAI();