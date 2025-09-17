const express = require('express');
const router = express.Router();
const { reportIssue, getMyIssues } = require('../controllers/issueController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// User-specific routes
router.post('/report', authMiddleware, upload, reportIssue);
router.get('/my-issues', authMiddleware, getMyIssues);

module.exports = router;