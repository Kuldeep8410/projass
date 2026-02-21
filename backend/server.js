const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);

// Enable CORS for frontend
app.use(cors());
app.use(express.json());

// Socket.io Setup
const io = new Server(server, {
    cors: {
        origin: "*", // Allows any origin, adjust for production if needed
        methods: ["GET", "POST", "PATCH"]
    }
});

// Basic connection test
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('join_expert_room', (expertId) => {
        socket.join(`expert_${expertId}`);
        console.log(`Socket ${socket.id} joined room expert_${expertId}`);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

// Pass io to routes by storing it in app locals
app.set('io', io);

// Database Connection
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/expert_booking';

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB');
        // Start server only after DB connection
        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err);
    });

// Routes
app.use('/api/experts', require('./routes/expert.routes'));
app.use('/api/bookings', require('./routes/booking.routes'));

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Server is running' });
});

module.exports = { app, server, io };
