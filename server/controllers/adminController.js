const Issue = require('../models/issue');

// For admins to get all issues, with filtering by status
exports.getAllIssues = async (req, res) => {
    const { status } = req.query;
    const query = {};
    if (status) {
        query.status = status;
    }
    try {
        const issues = await Issue.find(query).sort({ createdAt: -1 });
        res.json(issues);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};

// For admins to update the status of an issue
exports.updateIssueStatus = async (req, res) => {
    const { status } = req.body;
    try {
        const issue = await Issue.findById(req.params.id);
        if (!issue) {
            return res.status(404).json({ msg: 'Issue not found' });
        }

        const updateData = { status };
        if (status === 'In Progress' && !issue.processStartDate) {
            updateData.processStartDate = new Date();
        } else if (status === 'Resolved' && !issue.processFinishedDate) {
            updateData.processFinishedDate = new Date();
        }

        const updatedIssue = await Issue.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            { new: true }
        );
        res.json(updatedIssue);
    } catch (err) {
        res.status(500).send('Server Error');
    }
};