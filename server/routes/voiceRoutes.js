const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    enrollVoice,
    verifyVoice
} = require('../controllers/voiceController');

router.post('/enroll', protect, enrollVoice);
router.post('/verify', verifyVoice);

module.exports = router;