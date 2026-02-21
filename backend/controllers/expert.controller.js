const Expert = require('../models/Expert');

// @route   GET /api/experts
// @desc    Get all experts with pagination, filtering and search
// @access  Public
exports.getExperts = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', category = '' } = req.query;

        const query = {};

        // Search by name (case insensitive)
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        // Filter by category
        if (category) {
            query.category = category;
        }

        const experts = await Expert.find(query)
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();

        const count = await Expert.countDocuments(query);

        res.status(200).json({
            experts,
            totalPages: Math.ceil(count / limit),
            currentPage: Number(page),
            totalExperts: count,
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// @route   GET /api/experts/:id
// @desc    Get single expert details
// @access  Public
exports.getExpertById = async (req, res) => {
    try {
        const expert = await Expert.findById(req.params.id);
        if (!expert) {
            return res.status(404).json({ message: 'Expert not found' });
        }
        res.status(200).json(expert);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
