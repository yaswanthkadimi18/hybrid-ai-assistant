const mongoose = require('mongoose');

const voicePrintSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    voiceFeatures: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    samples: [{
        audioBuffer: Buffer,
        timestamp: {
            type: Date,
            default: Date.now  // Fixed: Changed from Date.now to Date.now (no parentheses)
        },
        quality: Number
    }],
    enrolledAt: {
        type: Date,
        default: Date.now  // Fixed: Changed from Date.now to Date.now
    },
    lastVerified: {
        type: Date
    },
    confidenceThreshold: {
        type: Number,
        default: 0.8
    }
});

module.exports = mongoose.model('VoicePrint', voicePrintSchema);