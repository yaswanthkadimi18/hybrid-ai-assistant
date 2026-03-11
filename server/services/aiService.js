const axios = require('axios');

class AIService {
    constructor() {
        this.apiKey = process.env.AI_API_KEY;
        this.model = process.env.GEMINI_MODEL || 'gemini-pro';
        this.apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models';
    }

    async getAIResponse(message, user) {
        try {
            if (!this.apiKey) {
                console.log('No API key found, using fallback response');
                return {
                    success: true,
                    response: this.getFallbackResponse(message),
                    mode: 'chat',
                    offline: true
                };
            }

            console.log(`Using Gemini model: ${this.model}`);
            console.log(`Message from ${user.name}: ${message}`);

            // Construct the API URL with the specific model
            const url = `${this.apiUrl}/${this.model}:generateContent?key=${this.apiKey}`;

            const response = await axios.post(
                url,
                {
                    contents: [{
                        parts: [{
                            text: `You are ANVI (Artificial Neural Voice Interface), a friendly AI assistant like JARVIS from Iron Man. 
                            You're helping ${user.name || 'a user'}. Be helpful, concise, and friendly. Use a warm, professional tone.
                            
                            User: ${message}`
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 150,
                        topP: 0.8,
                        topK: 40
                    }
                },
                {
                    headers: {
                        'Content-Type': 'application/json',
                    }
                }
            );

            // Parse Gemini response
            if (response.data &&
                response.data.candidates &&
                response.data.candidates[0] &&
                response.data.candidates[0].content &&
                response.data.candidates[0].content.parts &&
                response.data.candidates[0].content.parts[0]) {

                const aiResponse = response.data.candidates[0].content.parts[0].text;

                return {
                    success: true,
                    response: aiResponse,
                    mode: 'chat',
                    offline: false
                };
            } else {
                console.error('Unexpected Gemini API response structure:', JSON.stringify(response.data, null, 2));
                return {
                    success: true,
                    response: this.getFallbackResponse(message),
                    mode: 'chat',
                    offline: true
                };
            }

        } catch (error) {
            console.error('AI API error:', error.response?.data || error.message);

            // Check for specific API key error
            if (error.response?.data?.error?.message?.includes('API key')) {
                console.error('Invalid or expired API key');
                return {
                    success: true,
                    response: "I'm having trouble connecting to my AI service. Please check the API configuration.",
                    mode: 'chat',
                    offline: true
                };
            }

            return {
                success: true,
                response: this.getFallbackResponse(message),
                mode: 'chat',
                offline: true
            };
        }
    }

    getFallbackResponse(message) {
        // Check message content for better fallback responses
        const lowerMessage = message.toLowerCase();

        if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
            return "Hello! I'm ANVI, your personal AI assistant. How can I help you today?";
        }
        if (lowerMessage.includes('how are you')) {
            return "I'm functioning optimally, thank you for asking! How can I assist you?";
        }
        if (lowerMessage.includes('what can you do')) {
            return "I can help with various tasks, answer questions, have conversations, and assist you with information. I'm connected to the internet for real-time responses when available.";
        }
        if (lowerMessage.includes('thank')) {
            return "You're welcome! Is there anything else I can help with?";
        }
        if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
            return "Goodbye! Feel free to chat with me anytime.";
        }
        if (lowerMessage.includes('time')) {
            const now = new Date();
            return `The current time is ${now.toLocaleTimeString()}.`;
        }
        if (lowerMessage.includes('date')) {
            const now = new Date();
            return `Today is ${now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}.`;
        }

        // Default random responses
        const responses = [
            "I'm here to help! What would you like to know?",
            "That's interesting! Tell me more.",
            "I understand. How can I assist you further?",
            "Let me think about that for a moment.",
            "I'm processing your request. Just a moment please.",
            "I'm here to assist you with anything you need.",
            "How can I make your day better?",
            "I'm listening. Please go ahead."
        ];

        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Method to switch models if needed
    async setModel(modelName) {
        const validModels = [
            'gemini-pro',
            'gemini-pro-vision',
            'gemini-1.5-pro',
            'gemini-1.5-flash',
            'gemini-1.0-pro'
        ];

        if (validModels.includes(modelName)) {
            this.model = modelName;
            console.log(`Switched to model: ${modelName}`);
            return true;
        } else {
            console.error(`Invalid model: ${modelName}. Using ${this.model}`);
            return false;
        }
    }
}

module.exports = new AIService();