const aiService = require('../services/aiService');
const Conversation = require('../models/Conversation');

// Process chat message
exports.processChat = async (req, res) => {
    try {
        const { message, mode = 'voice' } = req.body;
        const userId = req.user._id;

        if (!message) {
            return res.status(400).json({
                success: false,
                message: 'Message is required'
            });
        }

        console.log(`📨 Processing ${mode} message from user ${userId}: "${message}"`);

        // Get AI response
        const aiResponse = await aiService.getAIResponse(message, req.user);

        // Save to conversation history (optional)
        try {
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

            conversation.messages.push({
                role: 'user',
                content: message
            }, {
                role: 'assistant',
                content: aiResponse
            });

            await conversation.save();
        } catch (dbError) {
            console.error('Database error:', dbError);
            // Continue even if saving fails
        }

        res.json({
            success: true,
            response: aiResponse,
            mode
        });

    } catch (error) {
        console.error('❌ AI processing error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to process message',
            response: "I'm having trouble connecting right now. Please try again."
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