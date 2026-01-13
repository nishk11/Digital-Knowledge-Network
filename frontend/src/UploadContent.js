import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function UploadContent() {
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        fileURL: '',
        fileType: '',
        category: '',
        region: '',
        businessUnit: '',
        tags: ''
    });
    const navigate = useNavigate();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            navigate('/');
            return;
        }
        setUser(JSON.parse(userData));
    }, [navigate]);

    const handleInput = (event) => {
        setFormData(prev => ({...prev, [event.target.name]: event.target.value}));
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!formData.title || !formData.description) {
            alert('Please fill in all required fields');
            return;
        }

        const tagsArray = formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag);

        axios.post('http://localhost:5000/api/content/upload', {
            ...formData,
            tags: tagsArray,
            authorID: user.userID
        })
        .then(res => {
            if (res.data.success) {
                alert('Content uploaded successfully!');
                navigate('/dashboard');
            } else {
                alert(res.data.message || 'Upload failed');
            }
        })
        .catch(err => {
            console.log(err);
            alert('Error uploading content');
        });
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
                        Digital Knowledge Network - Upload Content
                    </span>
                    <div className="d-flex">
                        <Link to="/dashboard" className="btn btn-outline-light">
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Upload Form */}
            <div className="container mt-4">
                <div className="row justify-content-center">
                    <div className="col-md-8">
                        <div className="card">
                            <div className="card-header bg-primary text-white">
                                <h4>Upload Knowledge Asset</h4>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSubmit}>
                                    <div className="mb-3">
                                        <label className="form-label"><strong>Title *</strong></label>
                                        <input
                                            type="text"
                                            name="title"
                                            className="form-control"
                                            placeholder="Enter content title"
                                            value={formData.title}
                                            onChange={handleInput}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label"><strong>Description *</strong></label>
                                        <textarea
                                            name="description"
                                            className="form-control"
                                            rows="4"
                                            placeholder="Enter detailed description"
                                            value={formData.description}
                                            onChange={handleInput}
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label"><strong>File URL</strong></label>
                                        <input
                                            type="text"
                                            name="fileURL"
                                            className="form-control"
                                            placeholder="Enter file URL or path"
                                            value={formData.fileURL}
                                            onChange={handleInput}
                                        />
                                        <small className="text-muted">
                                            Enter the URL or path to your knowledge asset
                                        </small>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label"><strong>File Type</strong></label>
                                        <select
                                            name="fileType"
                                            className="form-control"
                                            value={formData.fileType}
                                            onChange={handleInput}
                                        >
                                            <option value="">Select Type</option>
                                            <option value="Document">Document</option>
                                            <option value="Template">Template</option>
                                            <option value="Framework">Framework</option>
                                            <option value="Best Practice">Best Practice</option>
                                            <option value="Case Study">Case Study</option>
                                            <option value="Presentation">Presentation</option>
                                        </select>
                                    </div>

                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label"><strong>Category</strong></label>
                                            <select
                                                name="category"
                                                className="form-control"
                                                value={formData.category}
                                                onChange={handleInput}
                                            >
                                                <option value="">Select Category</option>
                                                <option value="Technology">Technology</option>
                                                <option value="Business">Business</option>
                                                <option value="Strategy">Strategy</option>
                                                <option value="Project Management">Project Management</option>
                                                <option value="AI & Machine Learning">AI & Machine Learning</option>
                                                <option value="Cloud Computing">Cloud Computing</option>
                                                <option value="Cybersecurity">Cybersecurity</option>
                                            </select>
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label"><strong>Region</strong></label>
                                            <select
                                                name="region"
                                                className="form-control"
                                                value={formData.region}
                                                onChange={handleInput}
                                            >
                                                <option value="">Select Region</option>
                                                <option value="Europe">Europe</option>
                                                <option value="Asia">Asia</option>
                                                <option value="North America">North America</option>
                                                <option value="Global">Global</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label"><strong>Business Unit</strong></label>
                                        <input
                                            type="text"
                                            name="businessUnit"
                                            className="form-control"
                                            placeholder="Enter business unit"
                                            value={formData.businessUnit}
                                            onChange={handleInput}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label"><strong>Tags (comma-separated)</strong></label>
                                        <input
                                            type="text"
                                            name="tags"
                                            className="form-control"
                                            placeholder="e.g. cloud, migration, aws"
                                            value={formData.tags}
                                            onChange={handleInput}
                                        />
                                        <small className="text-muted">
                                            Separate multiple tags with commas
                                        </small>
                                    </div>

                                    <button type="submit" className="btn btn-primary w-100">
                                        Upload Knowledge Asset
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default UploadContent;
