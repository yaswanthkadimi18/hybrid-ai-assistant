const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    mode: {
        type: String,
        enum: ['chat', 'voice'],
        required: true
    },
    messages: [{
        role: {
            type: String,
            enum: ['user', 'assistant'],
            required: true
        },
        content: String,
        timestamp: {
            type: Date,
            default: Date.now
        },
        offline: {
            type: Boolean,
            default: false
        }
    }],
    startedAt: {
        type: Date,
        default: Date.now
    },
    endedAt: Date
});

module.exports = mongoose.model('Conversation', conversationSchema);