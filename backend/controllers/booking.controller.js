const Booking = require('../models/Booking');
const Expert = require('../models/Expert');
const mongoose = require('mongoose');

// @route   POST /api/bookings
// @desc    Create a new booking, handles double booking race condition
// @access  Public
exports.createBooking = async (req, res) => {
    try {
        const { expertId, user, date, time, notes } = req.body;

        // Validate request
        if (!expertId || !user || !date || !time) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        // Verify expert exists
        const expert = await Expert.findById(expertId);
        if (!expert) return res.status(404).json({ message: 'Expert not found' });

        // Check if the slot is actually in the expert's available list (optional security step)
        const isValidSlot = expert.availableSlots.some(slot => slot.date === date && slot.time === time);
        if (!isValidSlot) {
            return res.status(400).json({ message: 'Invalid slot or not offered by expert' });
        }

        try {
            // 1. Critical Requirement: Prevent Double Booking
            // The compound unique index on { expertId, date, time } in Mongoose model 
            // will throw a duplicate key error (code 11000) if a race condition occurs.
            const newBooking = new Booking({
                expertId,
                user,
                date,
                time,
                notes,
            });

            await newBooking.save();

            // Remove the slot from the expert's availableSlots array
            await Expert.updateOne(
                { _id: expertId },
                { $pull: { availableSlots: { date, time } } }
            );

            // 2. Real-Time Requirement: Broadcast slot booked event
            const io = req.app.get('io');
            if (io) {
                // Broadcast to clients specifically viewing this expert
                io.to(`expert_${expertId}`).emit('slot_booked', { expertId, date, time });
            }

            res.status(201).json({ message: 'Booking successful', booking: newBooking });

        } catch (dbError) {
            // Handle MongoDB duplicate key error (11000) specifically
            if (dbError.code === 11000) {
                return res.status(409).json({ message: 'Slot already booked by another user' });
            }
            throw dbError; // Rethrow other database errors
        }

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// @route   PATCH /api/bookings/:id/status
// @desc    Update booking status
// @access  Public
exports.updateBookingStatus = async (req, res) => {
    try {
        const { status } = req.body;

        // Status validation
        if (!['Pending', 'Confirmed', 'Completed'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const booking = await Booking.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        res.status(200).json({ message: 'Status updated', booking });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// @route   GET /api/bookings
// @desc    Get bookings by user email
// @access  Public
exports.getBookingsByEmail = async (req, res) => {
    try {
        const { email } = req.query;

        if (!email) {
            return res.status(400).json({ message: 'Email query parameter is required' });
        }

        const bookings = await Booking.find({ 'user.email': email })
            .populate('expertId', 'name category') // Get basic expert info
            .sort({ createdAt: -1 });

        res.status(200).json(bookings);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
