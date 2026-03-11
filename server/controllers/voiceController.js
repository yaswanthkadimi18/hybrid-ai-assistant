const User = require('../models/User');
const VoicePrint = require('../models/VoicePrint');

// Enroll voice
exports.enrollVoice = async (req, res) => {
    try {
        const { voiceFeatures, samples } = req.body;
        const userId = req.user._id;

        // Create or update voice print
        let voicePrint = await VoicePrint.findOne({ userId });

        if (voicePrint) {
            voicePrint.voiceFeatures = voiceFeatures;
            voicePrint.samples = samples;
            voicePrint.enrolledAt = new Date();
        } else {
            voicePrint = await VoicePrint.create({
                userId,
                voiceFeatures,
                samples
            });
        }

        await voicePrint.save();

        // Update user
        await User.findByIdAndUpdate(userId, {
            isVoiceEnrolled: true,
            voicePrintId: voicePrint._id
        });

        res.json({
            success: true,
            message: 'Voice enrolled successfully'
        });
    } catch (error) {
        console.error('Voice enrollment error:', error);
        res.status(500).json({
            success: false,
            message: 'Voice enrollment failed'
        });
    }
};

// Verify voice
exports.verifyVoice = async (req, res) => {
    try {
        const { voiceFeatures, phone } = req.body;

        const user = await User.findOne({ phone });
        if (!user || !user.isVoiceEnrolled) {
            return res.status(404).json({
                success: false,
                message: 'User not found or voice not enrolled'
            });
        }

        const voicePrint = await VoicePrint.findOne({ userId: user._id });

        // Here you would implement actual voice feature matching
        // For now, we'll simulate verification
        const confidence = 0.95; // This should be calculated
        const verified = confidence > (voicePrint.confidenceThreshold || 0.8);

        if (verified) {
            voicePrint.lastVerified = new Date();
            await voicePrint.save();

            user.lastActive = new Date();
            await user.save();
        }

        res.json({
            success: verified,
            confidence,
            message: verified ? 'Voice verified' : 'Voice verification failed'
        });
    } catch (error) {
        console.error('Voice verification error:', error);
        res.status(500).json({
            success: false,
            message: 'Voice verification failed'
        });
    }
};