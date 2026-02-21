const mongoose = require('mongoose');

const expertSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    category: {
        type: String,
        required: true,
        index: true,
    },
    experience: {
        type: Number, // Years of experience
        required: true,
    },
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
    },
    // We represent available slots generically as Date and Time strings.
    // Example: date: "2023-11-20", time: "10:00 AM"
    // For simplicity, we define available slots on the expert.
    availableSlots: [
        {
            date: String,
            time: String,
        }
    ],
}, {
    timestamps: true,
});

module.exports = mongoose.model('Expert', expertSchema);
