const express = require('express');
const router = express.Router();
const { getAllIssues, updateIssueStatus } = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

// All admin routes are protected by both auth and admin middleware
router.get('/issues', authMiddleware, adminMiddleware, getAllIssues);
router.put('/issues/:id/status', authMiddleware, adminMiddleware, updateIssueStatus);

module.exports = router;