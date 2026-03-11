const express = require('express');
const router = express.Router();
const {
    register,
    completeRegistration,
    login,
    voiceLogin,
    enrollVoice,
    verifyVoice,
    getUserByPhone
} = require('../controllers/authController');

router.post('/register', register);
router.post('/complete-registration', completeRegistration);
router.post('/login', login);
router.post('/voice-login', voiceLogin);
router.post('/voice/enroll', enrollVoice);
router.post('/voice/verify', verifyVoice);
router.get('/user/:phone', getUserByPhone);

module.exports = router;