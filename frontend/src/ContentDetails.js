import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function ContentDetails() {
    const { id } = useParams();
    const [user, setUser] = useState(null);
    const [content, setContent] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            navigate('/');
            return;
        }
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);

        // Fetch content details
        axios.get(`http://localhost:5000/api/content/${id}?userID=${parsedUser.userID}`)
            .then(res => {
                if (res.data.success) {
                    setContent(res.data.content);
                }
            })
            .catch(err => {
                console.log(err);
                alert('Error loading content');
            });
    }, [id, navigate]);

    const handleSubmitForReview = () => {
        if (window.confirm('Submit this content for review by a Senior Consultant?')) {
            axios.put(`http://localhost:5000/api/content/${id}/submit-review`, {
                authorID: user.userID
            })
            .then(res => {
                if (res.data.success) {
                    alert('Content submitted for review successfully!');
                    window.location.reload();
                } else {
                    alert(res.data.message || 'Failed to submit for review');
                }
            })
            .catch(err => {
                console.log(err);
                alert('Error submitting content');
            });
        }
    };

    const handleDelete = () => {
        if (window.confirm('Are you sure you want to delete this content? This action cannot be undone.')) {
            axios.delete(`http://localhost:5000/api/content/${id}?userID=${user.userID}`)
                .then(res => {
                    if (res.data.success) {
                        alert('Content deleted successfully');
                        navigate('/dashboard');
                    } else {
                        alert(res.data.message || 'Failed to delete content');
                    }
                })
                .catch(err => {
                    console.log(err);
                    alert('Error deleting content');
                });
        }
    };

    if (!user || !content) {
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
                        Digital Knowledge Network - Content Details
                    </span>
                    <div className="d-flex">
                        <Link to="/dashboard" className="btn btn-outline-light">
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Content Details */}
            <div className="container mt-4">
                <div className="row">
                    <div className="col-md-8">
                        <div className="card">
                            <div className="card-header bg-primary text-white">
                                <h4>{content.title}</h4>
                            </div>
                            <div className="card-body">
                                <div className="mb-3">
                                    <span className={`badge bg-${
                                        content.status === 'Approved' ? 'success' :
                                        content.status === 'PendingReview' ? 'warning' :
                                        content.status === 'Rejected' ? 'danger' : 'secondary'
                                    } fs-6`}>
                                        {content.status}
                                    </span>
                                </div>

                                <h5>Description</h5>
                                <p>{content.description}</p>

                                {content.fileURL && (
                                    <div className="mb-3">
                                        <h5>File URL</h5>
                                        <a href={content.fileURL} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-primary">
                                            View File
                                        </a>
                                    </div>
                                )}

                                <div className="row mt-4">
                                    <div className="col-md-6">
                                        <h6>Details</h6>
                                        <ul className="list-unstyled">
                                            <li><strong>File Type:</strong> {content.fileType || 'N/A'}</li>
                                            <li><strong>Category:</strong> {content.category || 'N/A'}</li>
                                            <li><strong>Region:</strong> {content.region || 'N/A'}</li>
                                            <li><strong>Business Unit:</strong> {content.businessUnit || 'N/A'}</li>
                                        </ul>
                                    </div>
                                    <div className="col-md-6">
                                        <h6>Metadata</h6>
                                        <ul className="list-unstyled">
                                            <li><strong>Author:</strong> {content.authorName} ({content.authorRole})</li>
                                            <li><strong>Expertise:</strong> {content.expertiseArea || 'N/A'}</li>
                                            <li><strong>Created:</strong> {new Date(content.createdDate).toLocaleString()}</li>
                                            <li><strong>Last Modified:</strong> {new Date(content.lastModified).toLocaleString()}</li>
                                        </ul>
                                    </div>
                                </div>

                                {content.tags && content.tags.length > 0 && (
                                    <div className="mt-3">
                                        <h6>Tags</h6>
                                        {content.tags.map((tag, index) => (
                                            <span key={index} className="badge bg-info me-2">
                                                {tag.tag}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="mt-4">
                                    {content.authorID === user.userID && content.status === 'Draft' && (
                                        <button className="btn btn-success me-2" onClick={handleSubmitForReview}>
                                            Submit for Review
                                        </button>
                                    )}
                                    {content.authorID === user.userID && (
                                        <button className="btn btn-danger" onClick={handleDelete}>
                                            Delete Content
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="col-md-4">
                        {user.role === 'SeniorConsultant' && content.status === 'PendingReview' && (
                            <div className="card mb-3">
                                <div className="card-header bg-warning">
                                    <h6>Review Actions</h6>
                                </div>
                                <div className="card-body">
                                    <p>This content is pending your review</p>
                                    <Link to="/validate-content" className="btn btn-primary w-100">
                                        Go to Validation Page
                                    </Link>
                                </div>
                            </div>
                        )}

                        <div className="card">
                            <div className="card-header bg-info text-white">
                                <h6>Quick Actions</h6>
                            </div>
                            <div className="card-body">
                                <Link to="/browse-content" className="btn btn-secondary w-100 mb-2">
                                    Browse More Content
                                </Link>
                                <Link to="/search-content" className="btn btn-secondary w-100">
                                    Search Knowledge Base
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ContentDetails;
