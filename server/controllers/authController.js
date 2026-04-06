const User = require('../models/User');
const VoicePrint = require('../models/VoicePrint');
const jwt = require('jsonwebtoken');

const generateToken = (user) => {
    return jwt.sign(
        { id: user._id, phone: user.phone },
        process.env.JWT_SECRET,
        { expiresIn: '30d' }
    );
};

const cosineSimilarity = (a, b) => {
    const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0)
    const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0))
    const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0))
    return dotProduct / (magnitudeA * magnitudeB)
}


// Register with password
exports.register = async (req, res) => {
    try {
        const { name, phone, password } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ phone });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Phone number already registered'
            });
        }

        // Create user
        const user = await User.create({
            name,
            phone,
            password
        });

        // Generate token
        const token = generateToken(user);

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                isVoiceEnrolled: user.isVoiceEnrolled,
                preferences: user.preferences
            }
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed'
        });
    }
};

// Complete registration with voice enrollment
exports.completeRegistration = async (req, res) => {
    try {
        const { name, phone, password, voiceFeatures, samples } = req.body;

        // Check if user exists
        const existingUser = await User.findOne({ phone });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Phone number already registered'
            });
        }

        // Create user
        const user = await User.create({
            name,
            phone,
            password
        });

        // Prepare voice samples for storage
        const voiceSamples = samples.map(sample => ({
            audioBuffer: Buffer.from(sample.audioBuffer, 'base64'),
            timestamp: new Date(sample.timestamp),
            quality: sample.quality
        }));

        // Create voice print
        const voicePrint = await VoicePrint.create({
            userId: user._id,
            voiceFeatures,
            samples: voiceSamples,
            enrolledAt: new Date(),
            confidenceThreshold: 0.8
        });

        // Update user as voice enrolled
        user.isVoiceEnrolled = true;
        user.voicePrintId = voicePrint._id;
        await user.save();

        // Generate token
        const token = generateToken(user);

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                isVoiceEnrolled: true,
                preferences: user.preferences
            },
            message: 'Registration and voice enrollment completed successfully'
        });
    } catch (error) {
        console.error('Complete registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed'
        });
    }
};

// Login with password
exports.login = async (req, res) => {
    try {
        const { phone, password } = req.body;

        // Find user
        const user = await User.findOne({ phone });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check password
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Update last active
        user.lastActive = Date.now();
        await user.save();

        // Generate token
        const token = generateToken(user);

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                isVoiceEnrolled: user.isVoiceEnrolled,
                preferences: user.preferences
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed'
        });
    }
};

// Voice-only registration/login
exports.voiceLogin = async (req, res) => {
    try {
        const { phone, voiceFeatures } = req.body;

        let user = await User.findOne({ phone });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found. Please register first.'
            });
        }

        // Check if user has voice enrolled
        if (!user.isVoiceEnrolled) {
            return res.status(401).json({
                success: false,
                message: 'Voice not enrolled. Please use password login or complete voice enrollment.'
            });
        }

        // Get voice print
        const voicePrint = await VoicePrint.findOne({ userId: user._id });
        if (!voicePrint) {
            return res.status(401).json({
                success: false,
                message: 'Voice print not found'
            });
        }


        const storedMfcc = voicePrint.voiceFeatures.mfcc
        const newMfcc = voiceFeatures.mfcc

        console.log('storedMfcc:', storedMfcc)
        console.log('newMfcc:', newMfcc)


        const confidence = cosineSimilarity(storedMfcc, newMfcc)
        const verified = confidence > (voicePrint.confidenceThreshold || 0.8)

        if (!verified) {
            return res.status(401).json({
                success: false,
                message: 'Voice verification failed',
                confidence
            });
        }

        // Update last verified
        voicePrint.lastVerified = new Date();
        await voicePrint.save();

        // Update user last active
        user.lastActive = Date.now();
        await user.save();

        const token = generateToken(user);

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                isVoiceEnrolled: user.isVoiceEnrolled,
                preferences: user.preferences
            },
            confidence
        });
    } catch (error) {
        console.error('Voice login error:', error);
        res.status(500).json({
            success: false,
            message: 'Voice authentication failed'
        });
    }
};

// Enroll voice for existing user
exports.enrollVoice = async (req, res) => {
    try {
        const { phone, voiceFeatures, samples } = req.body;

        // Find user
        const user = await User.findOne({ phone });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if already enrolled
        if (user.isVoiceEnrolled) {
            // Delete old voice print if exists
            await VoicePrint.findOneAndDelete({ userId: user._id });
        }

        // Prepare voice samples for storage
        const voiceSamples = samples.map(sample => ({
            audioBuffer: Buffer.from(sample.audioBuffer, 'base64'),
            timestamp: new Date(sample.timestamp),
            quality: sample.quality
        }));

        // Create voice print
        const voicePrint = await VoicePrint.create({
            userId: user._id,
            voiceFeatures,
            samples: voiceSamples,
            enrolledAt: new Date(),
            confidenceThreshold: 0.8
        });

        // Update user as voice enrolled
        user.isVoiceEnrolled = true;
        user.voicePrintId = voicePrint._id;
        await user.save();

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
        const { phone, voiceFeatures } = req.body;

        const user = await User.findOne({ phone });
        if (!user || !user.isVoiceEnrolled) {
            return res.status(404).json({
                success: false,
                message: 'User not found or voice not enrolled'
            });
        }

        const voicePrint = await VoicePrint.findOne({ userId: user._id });
        if (!voicePrint) {
            return res.status(404).json({
                success: false,
                message: 'Voice print not found'
            });
        }

        const storedMfcc = voicePrint.voiceFeatures.mfcc
        const newMfcc = voiceFeatures.mfcc

        console.log('storedMfcc:', storedMfcc)
        console.log('storedMfcc length:', storedMfcc?.length)
        console.log('newMfcc length:', newMfcc?.length)
        const confidence = cosineSimilarity(storedMfcc, newMfcc)
        const verified = confidence > (voicePrint.confidenceThreshold || 0.8)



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

// Get user by phone
exports.getUserByPhone = async (req, res) => {
    try {
        const { phone } = req.params;

        const user = await User.findOne({ phone }).select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                phone: user.phone,
                isVoiceEnrolled: user.isVoiceEnrolled,
                preferences: user.preferences
            }
        });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user'
        });
    }
};