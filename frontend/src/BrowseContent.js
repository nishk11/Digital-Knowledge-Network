import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function BrowseContent() {
    const [user, setUser] = useState(null);
    const [content, setContent] = useState([]);
    const [filteredContent, setFilteredContent] = useState([]);
    const [filters, setFilters] = useState({
        status: '',
        category: '',
        region: ''
    });
    const navigate = useNavigate();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            navigate('/');
            return;
        }
        setUser(JSON.parse(userData));
        fetchContent();
    }, [navigate]);

    const fetchContent = (filterParams = {}) => {
        const params = new URLSearchParams(filterParams).toString();
        axios.get(`http://localhost:5000/api/content?${params}`)
            .then(res => {
                if (res.data.success) {
                    setContent(res.data.content);
                    setFilteredContent(res.data.content);
                }
            })
            .catch(err => console.log(err));
    };

    const handleFilterChange = (event) => {
        const { name, value } = event.target;
        const newFilters = {...filters, [name]: value};
        setFilters(newFilters);

        // Apply filters
        const filtered = {};
        if (newFilters.status) filtered.status = newFilters.status;
        if (newFilters.category) filtered.category = newFilters.category;
        if (newFilters.region) filtered.region = newFilters.region;

        fetchContent(filtered);
    };

    const clearFilters = () => {
        setFilters({status: '', category: '', region: ''});
        fetchContent();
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
                        Digital Knowledge Network - Browse Knowledge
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
                    {/* Filters Sidebar */}
                    <div className="col-md-3">
                        <div className="card">
                            <div className="card-header bg-primary text-white">
                                <h5>Filters</h5>
                            </div>
                            <div className="card-body">
                                <div className="mb-3">
                                    <label className="form-label"><strong>Status</strong></label>
                                    <select
                                        name="status"
                                        className="form-control"
                                        value={filters.status}
                                        onChange={handleFilterChange}
                                    >
                                        <option value="">All Statuses</option>
                                        <option value="Draft">Draft</option>
                                        <option value="PendingReview">Pending Review</option>
                                        <option value="Approved">Approved</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label"><strong>Category</strong></label>
                                    <select
                                        name="category"
                                        className="form-control"
                                        value={filters.category}
                                        onChange={handleFilterChange}
                                    >
                                        <option value="">All Categories</option>
                                        <option value="Technology">Technology</option>
                                        <option value="Business">Business</option>
                                        <option value="Strategy">Strategy</option>
                                        <option value="Project Management">Project Management</option>
                                        <option value="AI & Machine Learning">AI & Machine Learning</option>
                                        <option value="Cloud Computing">Cloud Computing</option>
                                        <option value="Cybersecurity">Cybersecurity</option>
                                    </select>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label"><strong>Region</strong></label>
                                    <select
                                        name="region"
                                        className="form-control"
                                        value={filters.region}
                                        onChange={handleFilterChange}
                                    >
                                        <option value="">All Regions</option>
                                        <option value="Europe">Europe</option>
                                        <option value="Asia">Asia</option>
                                        <option value="North America">North America</option>
                                        <option value="Global">Global</option>
                                    </select>
                                </div>

                                <button className="btn btn-secondary w-100" onClick={clearFilters}>
                                    Clear Filters
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Content List */}
                    <div className="col-md-9">
                        <div className="card">
                            <div className="card-header bg-primary text-white">
                                <h5>Knowledge Assets ({filteredContent.length})</h5>
                            </div>
                            <div className="card-body">
                                {filteredContent.length > 0 ? (
                                    <div className="list-group">
                                        {filteredContent.map(item => (
                                            <Link
                                                key={item.contentID}
                                                to={`/content/${item.contentID}`}
                                                className="list-group-item list-group-item-action"
                                            >
                                                <div className="d-flex w-100 justify-content-between">
                                                    <h5 className="mb-1">{item.title}</h5>
                                                    <span className={`badge bg-${
                                                        item.status === 'Approved' ? 'success' :
                                                        item.status === 'PendingReview' ? 'warning' :
                                                        item.status === 'Rejected' ? 'danger' : 'secondary'
                                                    }`}>
                                                        {item.status}
                                                    </span>
                                                </div>
                                                <p className="mb-1">{item.description}</p>
                                                <small>
                                                    <strong>Category:</strong> {item.category || 'N/A'} |
                                                    <strong> Region:</strong> {item.region || 'N/A'} |
                                                    <strong> Author:</strong> {item.authorName} ({item.authorRole}) |
                                                    <strong> Date:</strong> {new Date(item.createdDate).toLocaleDateString()}
                                                </small>
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="alert alert-info">
                                        No content found matching your criteria. Try adjusting your filters.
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

export default BrowseContent;
