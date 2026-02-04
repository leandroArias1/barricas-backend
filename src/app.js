const express = require('express');

const app = express();

app.use(express.json());

const scanRoutes = require('./routes/scan.routes');

app.use('/api/scan', scanRoutes);

const movementsRoutes = require('./routes/movements.routes');

app.use('/api/movements', movementsRoutes);


app.use('/auth', require('../src/routes/auth.routes'));

app.get('/health', (req, res) => {
    res.json({ status: 'ok'});
});

const authMiddleware = require('./middlewares/auth.middleware');

app.get('/me', authMiddleware, (req, res) => {
    res.json({
        userId: req.userId,
    });
});


module.exports = app;