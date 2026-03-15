const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');

router.get('/health', async (req, res) => {
    const modelInfo = aiService.getModelInfo();

    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        ai: modelInfo,
        environment: process.env.NODE_ENV || 'development'
    });
});

module.exports = router;