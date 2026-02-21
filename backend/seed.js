const mongoose = require('mongoose');
require('dotenv').config();
const Expert = require('./models/Expert');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/expert_booking';

const seedExperts = [
    {
        name: 'Dr. Alice Carter',
        category: 'Medical',
        experience: 15,
        rating: 4.8,
        availableSlots: [
            { date: '2026-03-01', time: '10:00 AM' },
            { date: '2026-03-01', time: '11:00 AM' },
            { date: '2026-03-02', time: '02:00 PM' }
        ]
    },
    {
        name: 'John Smith, CPA',
        category: 'Finance',
        experience: 8,
        rating: 4.5,
        availableSlots: [
            { date: '2026-03-01', time: '09:00 AM' },
            { date: '2026-03-01', time: '01:00 PM' }
        ]
    },
    {
        name: 'Jane Doe',
        category: 'Legal',
        experience: 12,
        rating: 4.9,
        availableSlots: [
            { date: '2026-03-03', time: '03:00 PM' },
            { date: '2026-03-03', time: '04:00 PM' }
        ]
    },
    {
        name: 'Mark Johnson',
        category: 'Tech Consulting',
        experience: 5,
        rating: 4.2,
        availableSlots: [
            { date: '2026-03-04', time: '10:00 AM' },
            { date: '2026-03-04', time: '11:00 AM' },
            { date: '2026-03-05', time: '01:00 PM' }
        ]
    }
];

mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log('Connected to MongoDB');

        // Clear existing experts
        await Expert.deleteMany({});
        console.log('Cleared existing experts');

        // Insert seeds
        await Expert.insertMany(seedExperts);
        console.log('Database seeded successfully!');

        process.exit(0);
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    });
