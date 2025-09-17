import React, { useState, useEffect } from 'react';
import api from '../services/api';

const UserDashboard = () => {
  const [myIssues, setMyIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyIssues = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await api.get('/issues/my-issues', {
          headers: { 'x-auth-token': token }
        });
        setMyIssues(res.data);
      } catch (error) {
        console.error("Failed to fetch user's issues", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyIssues();
  }, []);

  // Helper function to format dates nicely
  const formatDate = (dateString) => {
      if (!dateString) return 'N/A';
      return new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  if (loading) return <div className="text-center p-10">Loading your reports...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">My Reported Issues</h1>
      {myIssues.length === 0 ? (
        <p>You have not reported any issues yet.</p>
      ) : (
        <div className="space-y-4">
          {myIssues.map(issue => (
            <div key={issue._id} className="bg-white p-4 rounded-lg shadow-md flex items-start space-x-4">
                <img src={`http://localhost:5000/${issue.imageUrl.replace(/\\/g, '/')}`} alt="Issue" className="w-32 h-32 object-cover rounded-md"/>
                <div className="flex-1">
                    {/* Displays the current status with a colored badge */}
                    <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold text-gray-800">{issue.category}</span>
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            issue.status === 'Resolved' ? 'bg-green-100 text-green-800' : 
                            issue.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800' : 
                            'bg-gray-100 text-gray-800' // Pending
                        }`}>{issue.status}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">{issue.description}</p>
                    {/* Displays the key dates for the user */}
                    <div className="text-xs text-gray-500 mt-4 grid grid-cols-3 gap-4">
                        <div><strong>Reported:</strong> {formatDate(issue.createdAt)}</div>
                        <div><strong>In Progress (Noticed):</strong> {formatDate(issue.processStartDate)}</div>
                        <div><strong>Resolved (Fixed):</strong> {formatDate(issue.processFinishedDate)}</div>
                    </div>
                </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserDashboard;