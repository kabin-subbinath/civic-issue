import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AdminDashboard = () => {
    const [issues, setIssues] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('Pending'); // Default to Pending
    const [categoryFilter, setCategoryFilter] = useState('All');

    const fetchIssues = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            // Fetch issues based on the selected status filter
            const res = await api.get(`/admin/issues?status=${statusFilter}`, {
                headers: { 'x-auth-token': token }
            });
            setIssues(res.data);
        } catch (error) {
            console.error("Failed to fetch issues for admin", error);
        } finally {
            setLoading(false);
        }
    };

    // This runs whenever the 'statusFilter' changes
    useEffect(() => {
        fetchIssues();
    }, [statusFilter]);

    // This function is called when an admin clicks a button
    const handleStatusUpdate = async (issueId, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            await api.put(`/admin/issues/${issueId}/status`, { status: newStatus }, {
                headers: { 'x-auth-token': token }
            });
            fetchIssues(); // Refresh the list after updating
        } catch (error) {
            console.error("Failed to update status", error);
        }
    };

    // This logic handles the client-side category sorting
    const filteredIssues = categoryFilter === 'All'
        ? issues
        : issues.filter(issue => issue.category === categoryFilter);

    if (loading) return <div className="text-center p-10">Loading issues...</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>

            {/* Filter Controls */}
            <div className="flex space-x-4 mb-6 bg-white p-4 rounded-lg shadow-sm">
                <div>
                    <label htmlFor="status" className="block text-sm font-medium text-gray-700">Filter by Status</label>
                    <select id="status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field">
                        <option>Pending</option>
                        <option>In Progress</option>
                        <option>Resolved</option>
                    </select>
                </div>
                <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700">Sort by Category</label>
                    <select id="category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input-field">
                        <option>All</option><option>Pothole</option><option>Garbage</option><option>Streetlight</option><option>Water Problem</option><option>General</option>
                    </select>
                </div>
            </div>

            {/* Issues List */}
            <div className="space-y-4">
                {filteredIssues.length > 0 ? filteredIssues.map(issue => (
                    <div key={issue._id} className="bg-white p-4 rounded-lg shadow-md flex items-start space-x-4">
                        {/* Media Preview */}
                        {issue.imageUrl.includes('webm') || issue.imageUrl.includes('mp4') ? (
                            <video src={`http://localhost:5000/${issue.imageUrl.replace(/\\/g, '/')}`} controls className="w-48 h-32 object-cover rounded-md bg-black" />
                        ) : (
                            <img src={`http://localhost:5000/${issue.imageUrl.replace(/\\/g, '/')}`} alt="Issue" className="w-48 h-32 object-cover rounded-md" />
                        )}
                        {/* Issue Details */}
                        <div className="flex-1">
                            <p className="text-xs text-gray-500">Reported on: {new Date(issue.createdAt).toLocaleString('en-IN')}</p>
                            <p className="font-semibold text-gray-800">{issue.category}</p>
                            <p className="text-sm text-gray-600 mt-1">{issue.description}</p>
                            <p className="text-xs text-gray-500 mt-2">Location: {issue.location.coordinates[1].toFixed(4)}, {issue.location.coordinates[0].toFixed(4)}</p>
                        </div>
                        {/* Action Buttons */}
                        <div className="flex flex-col space-y-2 items-center">
                            <span className="text-sm font-bold">{issue.status}</span>
                            {issue.status === 'Pending' &&
                             (
                                <button onClick={() => handleStatusUpdate(issue._id, 'In Progress')} className="btn-secondary border-4 text-xs">Start Progress</button>
                            )}
                            {issue.status === 'In Progress' && (
                                <button onClick={() => handleStatusUpdate(issue._id, 'Resolved')} className="btn-primary border-4 text-xs">Mark as Resolved</button>
                            )}
                        </div>
                    </div>
                )) : <p>No issues found for the selected filter.</p>}
            </div>
        </div>
    );
};

export default AdminDashboard;