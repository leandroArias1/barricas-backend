const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');
const scanController = require('../controllers/scan.controller');

const { scanBatch } = require('../controllers/scanBatch.controller');

router.post('/batch', authMiddleware, scanBatch);

router.post('/barrel', authMiddleware, scanController.scanBarrel);

module.exports = router;
