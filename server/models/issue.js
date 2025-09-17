const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
    issueId: { type: String, required: true, unique: true },
    title: { type: String, trim: true },
    description: { type: String, required: true },
    category: {
        type: String,
        enum: ['Pothole', 'Garbage', 'Streetlight', 'Water Problem', 'General'],
        required: true
    },
    location: {
        type: { type: String, enum: ['Point'], default: 'Point' },
        coordinates: { type: [Number], required: true } // [longitude, latitude]
    },
    imageUrl: { type: String },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Resolved'],
        default: 'Pending'
    },
    upvotes: { type: Number, default: 0 },
    assignedTo: { type: String, default: 'Unassigned' },
    // New date fields for admin tracking
    processStartDate: { type: Date },
    processFinishedDate: { type: Date },
}, { timestamps: true });

issueSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Issue', issueSchema);