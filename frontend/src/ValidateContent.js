import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function ValidateContent() {
    const [user, setUser] = useState(null);
    const [pendingContent, setPendingContent] = useState([]);
    const [selectedContent, setSelectedContent] = useState(null);
    const [reviewNotes, setReviewNotes] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            navigate('/');
            return;
        }
        const parsedUser = JSON.parse(userData);

        if (parsedUser.role !== 'SeniorConsultant') {
            alert('Access denied. This page is only for Senior Consultants.');
            navigate('/dashboard');
            return;
        }

        setUser(parsedUser);
        fetchPendingContent();
    }, [navigate]);

    const fetchPendingContent = () => {
        axios.get('http://localhost:5000/api/content/pending-review')
            .then(res => {
                if (res.data.success) {
                    setPendingContent(res.data.pendingContent);
                }
            })
            .catch(err => console.log(err));
    };

    const handleSelectContent = (content) => {
        setSelectedContent(content);
        setReviewNotes('');
    };

    const handleReview = (newStatus) => {
        if (!selectedContent) {
            alert('Please select content to review');
            return;
        }

        if (newStatus === 'Rejected' && !reviewNotes) {
            alert('Please provide notes for rejection');
            return;
        }

        if (window.confirm(`Are you sure you want to ${newStatus === 'Approved' ? 'approve' : 'reject'} this content?`)) {
            axios.put(`http://localhost:5000/api/content/${selectedContent.contentID}/status`, {
                status: newStatus,
                reviewerID: user.userID,
                notes: reviewNotes
            })
            .then(res => {
                if (res.data.success) {
                    alert(`Content ${newStatus.toLowerCase()} successfully!`);
                    setSelectedContent(null);
                    setReviewNotes('');
                    fetchPendingContent();
                } else {
                    alert(res.data.message || 'Failed to update status');
                }
            })
            .catch(err => {
                console.log(err);
                alert('Error updating content status');
            });
        }
    };

    if (!user) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            {/* Navigation Bar */}
            <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
                <div className="container-fluid">
                    <span className="navbar-brand">
                        Digital Knowledge Network - Validate Content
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
                    {/* Pending Content List */}
                    <div className="col-md-4">
                        <div className="card">
                            <div className="card-header bg-warning text-dark">
                                <h5>Pending Review ({pendingContent.length})</h5>
                            </div>
                            <div className="card-body" style={{maxHeight: '70vh', overflowY: 'auto'}}>
                                {pendingContent.length > 0 ? (
                                    <div className="list-group">
                                        {pendingContent.map(item => (
                                            <button
                                                key={item.contentID}
                                                className={`list-group-item list-group-item-action ${
                                                    selectedContent?.contentID === item.contentID ? 'active' : ''
                                                }`}
                                                onClick={() => handleSelectContent(item)}
                                            >
                                                <h6>{item.title}</h6>
                                                <small>
                                                    By: {item.authorName}<br/>
                                                    Date: {new Date(item.createdDate).toLocaleDateString()}
                                                </small>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="alert alert-info">
                                        No content pending review at this time.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Content Details and Review Panel */}
                    <div className="col-md-8">
                        {selectedContent ? (
                            <div className="card">
                                <div className="card-header bg-primary text-white">
                                    <h5>Review Content</h5>
                                </div>
                                <div className="card-body">
                                    <h4>{selectedContent.title}</h4>
                                    <hr/>

                                    <div className="row mb-3">
                                        <div className="col-md-6">
                                            <p><strong>Author:</strong> {selectedContent.authorName}</p>
                                            <p><strong>Email:</strong> {selectedContent.authorEmail}</p>
                                            <p><strong>Category:</strong> {selectedContent.category || 'N/A'}</p>
                                        </div>
                                        <div className="col-md-6">
                                            <p><strong>Region:</strong> {selectedContent.region || 'N/A'}</p>
                                            <p><strong>Business Unit:</strong> {selectedContent.businessUnit || 'N/A'}</p>
                                            <p><strong>File Type:</strong> {selectedContent.fileType || 'N/A'}</p>
                                        </div>
                                    </div>

                                    <h5>Description</h5>
                                    <p>{selectedContent.description}</p>

                                    {selectedContent.fileURL && (
                                        <div className="mb-3">
                                            <h5>File</h5>
                                            <a href={selectedContent.fileURL} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-info">
                                                View File
                                            </a>
                                        </div>
                                    )}

                                    <p><strong>Submitted:</strong> {new Date(selectedContent.createdDate).toLocaleString()}</p>

                                    <hr/>

                                    {/* Review Section */}
                                    <h5>Review Notes</h5>
                                    <textarea
                                        className="form-control mb-3"
                                        rows="4"
                                        placeholder="Enter your review notes here (required for rejection)"
                                        value={reviewNotes}
                                        onChange={(e) => setReviewNotes(e.target.value)}
                                    />

                                    <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                                        <button
                                            className="btn btn-danger me-md-2"
                                            onClick={() => handleReview('Rejected')}
                                        >
                                            Reject Content
                                        </button>
                                        <button
                                            className="btn btn-success"
                                            onClick={() => handleReview('Approved')}
                                        >
                                            Approve Content
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="card">
                                <div className="card-body text-center p-5">
                                    <h4>Select content from the list to review</h4>
                                    <p className="text-muted">
                                        Review and validate content submissions to ensure quality and compliance with Velion Dynamics standards.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ValidateContent;
