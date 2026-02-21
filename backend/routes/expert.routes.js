const express = require('express');
const router = express.Router();
const expertController = require('../controllers/expert.controller');

router.get('/', expertController.getExperts);
router.get('/:id', expertController.getExpertById);

module.exports = router;
