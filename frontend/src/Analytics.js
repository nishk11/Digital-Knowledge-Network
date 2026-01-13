import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function Analytics() {
    const [user, setUser] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            navigate('/');
            return;
        }
        const parsedUser = JSON.parse(userData);

        if (parsedUser.role !== 'SystemAdministrator' && parsedUser.role !== 'KnowledgeChampion') {
            alert('Access denied. This page is only for System Administrators and Knowledge Champions.');
            navigate('/dashboard');
            return;
        }

        setUser(parsedUser);
        fetchAnalytics();
    }, [navigate]);

    const fetchAnalytics = () => {
        axios.get('http://localhost:5000/api/analytics/dashboard')
            .then(res => {
                if (res.data.success) {
                    setAnalytics(res.data.analytics);
                }
            })
            .catch(err => console.log(err));
    };

    if (!user || !analytics) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{minHeight: '100vh'}}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Navigation Bar */}
            <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
                <div className="container-fluid">
                    <span className="navbar-brand">
                        Digital Knowledge Network - Analytics Dashboard
                    </span>
                    <div className="d-flex">
                        <Link to="/dashboard" className="btn btn-outline-light">
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="container-fluid mt-4">
                <div className="row">
                    {/* Statistics Cards */}
                    <div className="col-md-12 mb-4">
                        <h3>System Overview</h3>
                    </div>

                    <div className="col-md-3 mb-4">
                        <div className="card text-white bg-primary">
                            <div className="card-body">
                                <h5 className="card-title">Total Content</h5>
                                <h2>{analytics.totalContent}</h2>
                                <p className="mb-0">Knowledge Assets</p>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-3 mb-4">
                        <div className="card text-white bg-success">
                            <div className="card-body">
                                <h5 className="card-title">Approved Content</h5>
                                <h2>{analytics.approvedContent}</h2>
                                <p className="mb-0">Ready for Use</p>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-3 mb-4">
                        <div className="card text-white bg-warning">
                            <div className="card-body">
                                <h5 className="card-title">Pending Review</h5>
                                <h2>{analytics.pendingContent}</h2>
                                <p className="mb-0">Awaiting Validation</p>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-3 mb-4">
                        <div className="card text-white bg-info">
                            <div className="card-body">
                                <h5 className="card-title">Total Users</h5>
                                <h2>{analytics.totalUsers}</h2>
                                <p className="mb-0">Active Consultants</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row">
                    {/* Engagement Metrics */}
                    <div className="col-md-6 mb-4">
                        <div className="card">
                            <div className="card-header bg-primary text-white">
                                <h5>Engagement Metrics</h5>
                            </div>
                            <div className="card-body">
                                <div className="row">
                                    <div className="col-md-12 mb-3">
                                        <div className="d-flex justify-content-between align-items-center p-3 bg-light rounded">
                                            <div>
                                                <h6 className="mb-0">Total Views</h6>
                                                <small className="text-muted">Content access count</small>
                                            </div>
                                            <h3 className="mb-0 text-primary">{analytics.totalViews}</h3>
                                        </div>
                                    </div>
                                    <div className="col-md-12 mb-3">
                                        <div className="d-flex justify-content-between align-items-center p-3 bg-light rounded">
                                            <div>
                                                <h6 className="mb-0">Engagement Rate</h6>
                                                <small className="text-muted">Average views per content</small>
                                            </div>
                                            <h3 className="mb-0 text-success">
                                                {analytics.totalContent > 0
                                                    ? (analytics.totalViews / analytics.totalContent).toFixed(1)
                                                    : 0}
                                            </h3>
                                        </div>
                                    </div>
                                    <div className="col-md-12">
                                        <div className="d-flex justify-content-between align-items-center p-3 bg-light rounded">
                                            <div>
                                                <h6 className="mb-0">Approval Rate</h6>
                                                <small className="text-muted">Percentage approved</small>
                                            </div>
                                            <h3 className="mb-0 text-info">
                                                {analytics.totalContent > 0
                                                    ? ((analytics.approvedContent / analytics.totalContent) * 100).toFixed(0)
                                                    : 0}%
                                            </h3>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Top Content */}
                    <div className="col-md-6 mb-4">
                        <div className="card">
                            <div className="card-header bg-success text-white">
                                <h5>Top Viewed Content</h5>
                            </div>
                            <div className="card-body">
                                {analytics.topContent && analytics.topContent.length > 0 ? (
                                    <div className="list-group">
                                        {analytics.topContent.map((item, index) => (
                                            <div key={index} className="list-group-item">
                                                <div className="d-flex w-100 justify-content-between">
                                                    <h6 className="mb-1">
                                                        {index + 1}. {item.title}
                                                    </h6>
                                                    <span className="badge bg-primary rounded-pill">
                                                        {item.viewCount} views
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="alert alert-info">
                                        No content views yet. Content will appear here once users start viewing knowledge assets.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="row">
                    <div className="col-md-12">
                        <div className="card">
                            <div className="card-header bg-warning text-dark">
                                <h5>Recent Activity</h5>
                            </div>
                            <div className="card-body">
                                {analytics.recentActivity && analytics.recentActivity.length > 0 ? (
                                    <div className="table-responsive">
                                        <table className="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>User</th>
                                                    <th>Action</th>
                                                    <th>Content</th>
                                                    <th>Details</th>
                                                    <th>Time</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {analytics.recentActivity.map((activity, index) => (
                                                    <tr key={index}>
                                                        <td>{activity.userName || 'System'}</td>
                                                        <td>
                                                            <span className={`badge bg-${
                                                                activity.action === 'UPLOAD' ? 'primary' :
                                                                activity.action === 'APPROVE' ? 'success' :
                                                                activity.action === 'REJECT' ? 'danger' :
                                                                activity.action === 'VIEW' ? 'info' :
                                                                'secondary'
                                                            }`}>
                                                                {activity.action}
                                                            </span>
                                                        </td>
                                                        <td>{activity.contentTitle || 'N/A'}</td>
                                                        <td>{activity.details || '-'}</td>
                                                        <td>{new Date(activity.timestamp).toLocaleString()}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="alert alert-info">
                                        No recent activity to display.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Analytics;
