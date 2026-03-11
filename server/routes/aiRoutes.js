const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    processChat,
    getHistory
} = require('../controllers/aiController');

router.post('/chat', protect, processChat);
router.get('/history', protect, getHistory);

module.exports = router;