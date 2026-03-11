const Conversation = require('../models/Conversation');
const aiService = require('../services/aiService');
const offlineService = require('../services/offlineService');

// Process chat message
exports.processChat = async (req, res) => {
    try {
        const { message, mode = 'chat' } = req.body;
        const userId = req.user._id;

        // Check if it's a wake word
        const wakeWord = req.user.preferences.wakeWord.toLowerCase();
        const isWakeWord = message.toLowerCase().includes(wakeWord);

        // Find or create conversation
        let conversation = await Conversation.findOne({
            userId,
            mode,
            endedAt: null
        });

        if (!conversation) {
            conversation = await Conversation.create({
                userId,
                mode,
                messages: []
            });
        }

        // Add user message
        conversation.messages.push({
            role: 'user',
            content: message
        });

        // Try to process offline first for basic commands
        const offlineResponse = await offlineService.processCommand(message, req.user);

        let aiResponse;
        if (offlineResponse) {
            aiResponse = offlineResponse;
        } else {
            // Use online AI service
            aiResponse = await aiService.getAIResponse(message, req.user);
        }

        // Add AI response
        conversation.messages.push({
            role: 'assistant',
            content: aiResponse,
            offline: !!offlineResponse
        });

        await conversation.save();

        res.json({
            success: true,
            response: aiResponse,
            mode,
            offline: !!offlineResponse,
            wakeWordDetected: isWakeWord
        });
    } catch (error) {
        console.error('AI processing error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to process message'
        });
    }
};

// Get conversation history
exports.getHistory = async (req, res) => {
    try {
        const { mode } = req.query;
        const userId = req.user._id;

        const query = { userId };
        if (mode) query.mode = mode;

        const conversations = await Conversation.find(query)
            .sort('-startedAt')
            .limit(20);

        res.json({
            success: true,
            conversations
        });
    } catch (error) {
        console.error('History fetch error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch history'
        });
    }
};