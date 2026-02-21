const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    expertId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Expert',
        required: true,
    },
    user: {
        name: { type: String, required: true },
        email: { type: String, required: true, index: true },
        phone: { type: String, required: true },
    },
    date: {
        type: String,
        required: true,
    },
    time: {
        type: String,
        required: true,
    },
    notes: {
        type: String,
        default: '',
    },
    status: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Completed'],
        default: 'Pending',
    }
}, {
    timestamps: true,
});

// Critical Requirement: Prevent Double Booking
// Create a unique compound index so the database automatically rejects
// two bookings for the same expert, date, and time.
bookingSchema.index({ expertId: 1, date: 1, time: 1 }, { unique: true });

module.exports = mongoose.model('Booking', bookingSchema);
