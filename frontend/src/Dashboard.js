import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

function Dashboard() {
    const [user, setUser] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [content, setContent] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            navigate('/');
            return;
        }

        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);

        // Fetch dashboard analytics
        axios.get('http://localhost:5000/api/analytics/dashboard')
            .then(res => {
                if (res.data.success) {
                    setAnalytics(res.data.analytics);
                }
            })
            .catch(err => console.log(err));

        // Fetch user's content
        axios.get(`http://localhost:5000/api/content?authorID=${parsedUser.userID}`)
            .then(res => {
                if (res.data.success) {
                    setContent(res.data.content);
                }
            })
            .catch(err => console.log(err));

        // Fetch recommendations
        axios.get(`http://localhost:5000/api/recommendations/${parsedUser.userID}`)
            .then(res => {
                if (res.data.success) {
                    setRecommendations(res.data.recommendations);
                }
            })
            .catch(err => console.log(err));
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/');
    };

    if (!user) {
        return <div>Loading...</div>;
    }

    return (
        <div className="dashboard-container">
            {/* Navigation Bar */}
            <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
                <div className="container-fluid">
                    <span className="navbar-brand">
                        Digital Knowledge Network - Velion Dynamics
                    </span>
                    <div className="d-flex">
                        <span className="navbar-text text-white me-3">
                            Welcome, {user.name} ({user.role})
                        </span>
                        <button className="btn btn-outline-light" onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="container-fluid mt-4">
                <div className="row">
                    {/* Sidebar */}
                    <div className="col-md-3">
                        <div className="card">
                            <div className="card-header bg-primary text-white">
                                <h5>Navigation</h5>
                            </div>
                            <div className="list-group list-group-flush">
                                <Link to="/dashboard" className="list-group-item list-group-item-action active">
                                    Dashboard
                                </Link>
                                <Link to="/browse-content" className="list-group-item list-group-item-action">
                                    Browse Knowledge
                                </Link>
                                <Link to="/search-content" className="list-group-item list-group-item-action">
                                    Search & Retrieve
                                </Link>
                                <Link to="/upload-content" className="list-group-item list-group-item-action">
                                    Upload Content
                                </Link>
                                {user.role === 'SeniorConsultant' && (
                                    <Link to="/validate-content" className="list-group-item list-group-item-action">
                                        Validate Content
                                    </Link>
                                )}
                                {(user.role === 'SystemAdministrator' || user.role === 'KnowledgeChampion') && (
                                    <Link to="/analytics" className="list-group-item list-group-item-action">
                                        Analytics
                                    </Link>
                                )}
                                {user.role === 'SystemAdministrator' && (
                                    <Link to="/audit-logs" className="list-group-item list-group-item-action">
                                        Audit Logs
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Main Dashboard Content */}
                    <div className="col-md-9">
                        {/* Stats Cards */}
                        <div className="row mb-4">
                            <div className="col-md-3">
                                <div className="card text-white bg-info">
                                    <div className="card-body">
                                        <h5 className="card-title">Total Content</h5>
                                        <h2>{analytics?.totalContent || 0}</h2>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card text-white bg-success">
                                    <div className="card-body">
                                        <h5 className="card-title">Approved</h5>
                                        <h2>{analytics?.approvedContent || 0}</h2>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card text-white bg-warning">
                                    <div className="card-body">
                                        <h5 className="card-title">Pending Review</h5>
                                        <h2>{analytics?.pendingContent || 0}</h2>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-3">
                                <div className="card text-white bg-primary">
                                    <div className="card-body">
                                        <h5 className="card-title">Total Users</h5>
                                        <h2>{analytics?.totalUsers || 0}</h2>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* AI Recommendations */}
                        <div className="card mb-4">
                            <div className="card-header bg-primary text-white">
                                <h5>AI-Powered Recommendations for You</h5>
                            </div>
                            <div className="card-body">
                                {recommendations.length > 0 ? (
                                    <div className="list-group">
                                        {recommendations.map(item => (
                                            <Link
                                                key={item.contentID}
                                                to={`/content/${item.contentID}`}
                                                className="list-group-item list-group-item-action"
                                            >
                                                <div className="d-flex w-100 justify-content-between">
                                                    <h6 className="mb-1">{item.title}</h6>
                                                    <small>{item.category}</small>
                                                </div>
                                                <p className="mb-1">{item.description}</p>
                                                <small>By: {item.authorName} | Region: {item.region}</small>
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <p>No recommendations available at the moment.</p>
                                )}
                            </div>
                        </div>

                        {/* My Content */}
                        <div className="card">
                            <div className="card-header bg-primary text-white">
                                <h5>My Recent Uploads</h5>
                            </div>
                            <div className="card-body">
                                {content.length > 0 ? (
                                    <div className="table-responsive">
                                        <table className="table table-hover">
                                            <thead>
                                                <tr>
                                                    <th>Title</th>
                                                    <th>Category</th>
                                                    <th>Status</th>
                                                    <th>Date</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {content.slice(0, 5).map(item => (
                                                    <tr key={item.contentID}>
                                                        <td>{item.title}</td>
                                                        <td>{item.category}</td>
                                                        <td>
                                                            <span className={`badge bg-${
                                                                item.status === 'Approved' ? 'success' :
                                                                item.status === 'PendingReview' ? 'warning' :
                                                                item.status === 'Rejected' ? 'danger' : 'secondary'
                                                            }`}>
                                                                {item.status}
                                                            </span>
                                                        </td>
                                                        <td>{new Date(item.createdDate).toLocaleDateString()}</td>
                                                        <td>
                                                            <Link
                                                                to={`/content/${item.contentID}`}
                                                                className="btn btn-sm btn-primary"
                                                            >
                                                                View
                                                            </Link>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <p>You haven't uploaded any content yet. <Link to="/upload-content">Upload now</Link></p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
