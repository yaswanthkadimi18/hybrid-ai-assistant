const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: function () {
            return !this.voiceOnly; // Password required if not voice-only user
        }
    },
    voiceOnly: {
        type: Boolean,
        default: false
    },
    isVoiceEnrolled: {
        type: Boolean,
        default: false
    },
    voicePrintId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'VoicePrint'
    },
    preferences: {
        theme: { type: String, default: 'dark' },
        voiceSpeed: { type: Number, default: 1.0 },
        voicePitch: { type: Number, default: 1.0 },
        wakeWord: { type: String, default: 'hey anvi' }
    },
    offlineCapabilities: {
        type: [String],
        default: ['basic-commands', 'time', 'date', 'alarms']
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    lastActive: {
        type: Date,
        default: Date.now
    }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password') || !this.password) return next();

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
    if (!this.password) return false;
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);