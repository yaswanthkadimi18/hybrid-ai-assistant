const Groq = require('groq-sdk');

class GroqService {
    constructor() {
        this.apiKey = process.env.GROQ_API_KEY;
        this.model = process.env.GROQ_MODEL || 'llama3-8b-8192';

        if (!this.apiKey) {
            console.error('❌ GROQ_API_KEY is not set in environment variables');
        } else {
            console.log(`✅ Groq initialized with model: ${this.model}`);
        }

        this.groq = new Groq({
            apiKey: this.apiKey
        });
    }

    async getAIResponse(message, user) {
        try {
            console.log(`🎤 Processing message from ${user?.name || 'user'}: "${message}"`);

            const completion = await this.groq.chat.completions.create({
                messages: [
                    {
                        role: "system",
                        content: `You are ANVI (Artificial Neural Voice Interface), a friendly AI voice assistant. 
                        
                        RULES:
                        - Keep responses VERY brief (1-2 sentences max)
                        - Be conversational and friendly
                        - No markdown or special characters
                        - Respond naturally for voice output
                        
                        User: ${user?.name || 'Guest'}`
                    },
                    {
                        role: "user",
                        content: message
                    }
                ],
                model: this.model,
                temperature: 0.7,
                max_tokens: 100,
                top_p: 1,
            });

            const responseText = completion.choices[0]?.message?.content ||
                "I'm sorry, I couldn't process that request.";

            console.log(`🤖 Response: "${responseText}"`);

            return {
                success: true,
                response: responseText,
                offline: false
            };

        } catch (error) {
            console.error('❌ Groq API error:', error.message);

            // Fallback to offline responses
            return {
                success: true,
                response: this.getOfflineResponse(message),
                offline: true
            };
        }
    }

    getOfflineResponse(message) {
        const lower = message.toLowerCase();

        if (lower.includes('time')) {
            return `The time is ${new Date().toLocaleTimeString()}.`;
        }
        if (lower.includes('date')) {
            return `Today is ${new Date().toDateString()}.`;
        }
        if (lower.includes('how are you')) {
            return "I'm doing great! Ready to help you.";
        }
        if (lower.includes('hello') || lower.includes('hi')) {
            return "Hello! I'm ANVI. How can I assist you?";
        }
        if (lower.includes('your name')) {
            return "My name is ANVI, your voice assistant.";
        }
        if (lower.includes('thank')) {
            return "You're welcome!";
        }

        return "I'm here to help. What would you like to know?";
    }
}

module.exports = new GroqService();