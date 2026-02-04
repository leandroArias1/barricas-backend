const express = require('express');
const router = express.Router();

const authMiddleware = require('../middlewares/auth.middleware');
const { getMovements } = require('../controllers/movements.controller');

router.get('/', authMiddleware, getMovements);

module.exports = router;
