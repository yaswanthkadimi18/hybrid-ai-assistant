const Groq = require('groq-sdk');

class AIService {
    constructor() {
        this.apiKey = process.env.GROQ_API_KEY;
        this.provider = process.env.AI_PROVIDER || 'groq';
        this.currentModel = null;
        this.initialized = false;
        this.initPromise = null;

        // Try different models in order of preference
        this.modelCandidates = [
            process.env.GROQ_MODEL,
            'llama-3.1-8b-instant',
            'llama-3.3-70b-versatile',
            'mixtral-8x7b-32768',
            'gemma2-9b-it'
        ].filter(Boolean);

        if (!this.apiKey) {
            console.warn('⚠️ GROQ_API_KEY not found. Using offline mode only.');
            this.initialized = true;
        } else {
            this.groq = new Groq({ apiKey: this.apiKey });
            // Start initialization immediately
            this.initPromise = this.initializeModel();
        }
    }

    async initializeModel() {
        if (this.initialized) return;

        console.log('🔍 Initializing AI service...');

        for (const model of this.modelCandidates) {
            try {
                console.log(`Testing model: ${model}...`);
                const completion = await this.groq.chat.completions.create({
                    messages: [
                        { role: "user", content: "test" }
                    ],
                    model: model,
                    max_tokens: 5
                });

                if (completion.choices[0]?.message?.content) {
                    this.currentModel = model;
                    this.initialized = true;
                    console.log(`✅ Using model: ${model}`);
                    return;
                }
            } catch (error) {
                console.log(`❌ Model ${model} not available: ${error.message}`);
            }
        }

        console.warn('⚠️ No working models found. Will use offline mode.');
        this.initialized = true; // Mark as initialized even if no model found
    }

    async waitForInitialization(timeout = 5000) {
        if (this.initialized) return true;

        if (!this.initPromise) return false;

        try {
            await Promise.race([
                this.initPromise,
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Initialization timeout')), timeout)
                )
            ]);
            return true;
        } catch (error) {
            console.error('Initialization failed:', error.message);
            return false;
        }
    }

    async getAIResponse(message, user) {
        // Wait for initialization with timeout
        const ready = await this.waitForInitialization(3000);

        if (!ready || !this.currentModel) {
            console.log('📴 AI not ready, using offline mode');
            return this.getOfflineResponse(message);
        }

        try {
            console.log(`🌐 Using Groq model: ${this.currentModel}`);
            console.log(`👤 Message: "${message}"`);

            const userName = user?.name || 'there';

            const completion = await this.groq.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `You are ANVI, a friendly voice assistant. Keep responses brief (1-2 sentences). Address user as ${userName}.`
                    },
                    {
                        role: "user",
                        content: message
                    }
                ],
                model: this.currentModel,
                temperature: 0.7,
                max_tokens: 100,
            });

            const responseText = completion.choices[0]?.message?.content;

            if (responseText) {
                console.log(`✅ Response: "${responseText}"`);
                return responseText;
            }

        } catch (error) {
            console.error('❌ Groq API error:', error.message);
        }

        return this.getOfflineResponse(message);
    }

    getOfflineResponse(message) {
        const lowerMessage = message.toLowerCase();

        if (lowerMessage.includes('time')) {
            return `The time is ${new Date().toLocaleTimeString()}.`;
        }
        if (lowerMessage.includes('date')) {
            return `Today is ${new Date().toDateString()}.`;
        }
        if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
            return "Hello! I'm ANVI. How can I help you?";
        }
        if (lowerMessage.includes('how are you')) {
            return "I'm doing great! Ready to assist you.";
        }
        if (lowerMessage.includes('your name')) {
            return "My name is ANVI, your voice assistant.";
        }
        if (lowerMessage.includes('joke')) {
            return "Why don't scientists trust atoms? Because they make up everything!";
        }

        return "I'm here to help. What would you like to know?";
    }

    isReady() {
        return this.initialized && this.currentModel !== null;
    }

    getModelInfo() {
        return {
            provider: this.provider,
            model: this.currentModel,
            initialized: this.initialized,
            ready: this.isReady()
        };
    }
}

module.exports = new AIService();