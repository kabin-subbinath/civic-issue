const Issue = require('../models/issue');
const User = require('../models/user');
const shortid = require('shortid');

// For users to report a new issue
exports.reportIssue = async (req, res) => {
    const { title, description, category } = req.body;
    try {
        if (!req.file) {
            return res.status(400).json({ msg: 'Please upload a photo.' });
        }
        const location = JSON.parse(req.body.location);
        const newIssue = new Issue({
            issueId: shortid.generate(),
            title,
            description,
            category,
            location,
            reportedBy: req.user.id,
            imageUrl: req.file.path
        });
        const issue = await newIssue.save();
        await User.findByIdAndUpdate(req.user.id, { $inc: { points: 10 } });
        res.status(201).json(issue);
    } catch (err) {
        console.error("Error in reportIssue:", err.message);
        res.status(500).send('Server Error');
    }
};

// For users to get only their own reported issues
exports.getMyIssues = async (req, res) => {
    try {
        const issues = await Issue.find({ reportedBy: req.user.id }).sort({ createdAt: -1 });
        res.json(issues);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};