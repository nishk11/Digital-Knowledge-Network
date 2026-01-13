import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function SearchContent() {
    const [user, setUser] = useState(null);
    const [searchParams, setSearchParams] = useState({
        keywords: '',
        tags: '',
        category: '',
        region: '',
        dateFrom: '',
        dateTo: ''
    });
    const [searchResults, setSearchResults] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);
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
        setSearchParams(prev => ({...prev, [event.target.name]: event.target.value}));
    };

    const handleSearch = (event) => {
        event.preventDefault();

        const searchData = {
            keywords: searchParams.keywords,
            category: searchParams.category,
            region: searchParams.region,
            dateFrom: searchParams.dateFrom,
            dateTo: searchParams.dateTo
        };

        // Convert comma-separated tags to array
        if (searchParams.tags) {
            searchData.tags = searchParams.tags.split(',').map(tag => tag.trim()).filter(tag => tag);
        }

        axios.post('http://localhost:5000/api/content/search', searchData)
            .then(res => {
                if (res.data.success) {
                    setSearchResults(res.data.results);
                    setHasSearched(true);
                }
            })
            .catch(err => {
                console.log(err);
                alert('Search error. Please try again.');
            });
    };

    const clearSearch = () => {
        setSearchParams({
            keywords: '',
            tags: '',
            category: '',
            region: '',
            dateFrom: '',
            dateTo: ''
        });
        setSearchResults([]);
        setHasSearched(false);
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
                        Digital Knowledge Network - Search & Retrieve
                    </span>
                    <div className="d-flex">
                        <Link to="/dashboard" className="btn btn-outline-light">
                            Back to Dashboard
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="container mt-4">
                <div className="row">
                    <div className="col-md-12">
                        {/* Search Form */}
                        <div className="card mb-4">
                            <div className="card-header bg-primary text-white">
                                <h5>Advanced Search with Metadata Filtering</h5>
                            </div>
                            <div className="card-body">
                                <form onSubmit={handleSearch}>
                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label"><strong>Keywords</strong></label>
                                            <input
                                                type="text"
                                                name="keywords"
                                                className="form-control"
                                                placeholder="Search in title and description"
                                                value={searchParams.keywords}
                                                onChange={handleInput}
                                            />
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label"><strong>Tags (comma-separated)</strong></label>
                                            <input
                                                type="text"
                                                name="tags"
                                                className="form-control"
                                                placeholder="e.g. cloud, aws, migration"
                                                value={searchParams.tags}
                                                onChange={handleInput}
                                            />
                                        </div>
                                    </div>

                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label"><strong>Category</strong></label>
                                            <select
                                                name="category"
                                                className="form-control"
                                                value={searchParams.category}
                                                onChange={handleInput}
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

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label"><strong>Region</strong></label>
                                            <select
                                                name="region"
                                                className="form-control"
                                                value={searchParams.region}
                                                onChange={handleInput}
                                            >
                                                <option value="">All Regions</option>
                                                <option value="Europe">Europe</option>
                                                <option value="Asia">Asia</option>
                                                <option value="North America">North America</option>
                                                <option value="Global">Global</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="row">
                                        <div className="col-md-6 mb-3">
                                            <label className="form-label"><strong>Date From</strong></label>
                                            <input
                                                type="date"
                                                name="dateFrom"
                                                className="form-control"
                                                value={searchParams.dateFrom}
                                                onChange={handleInput}
                                            />
                                        </div>

                                        <div className="col-md-6 mb-3">
                                            <label className="form-label"><strong>Date To</strong></label>
                                            <input
                                                type="date"
                                                name="dateTo"
                                                className="form-control"
                                                value={searchParams.dateTo}
                                                onChange={handleInput}
                                            />
                                        </div>
                                    </div>

                                    <div className="d-grid gap-2">
                                        <button type="submit" className="btn btn-primary">
                                            Search Knowledge Base
                                        </button>
                                        <button type="button" className="btn btn-secondary" onClick={clearSearch}>
                                            Clear Search
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* Search Results */}
                        {hasSearched && (
                            <div className="card">
                                <div className="card-header bg-primary text-white">
                                    <h5>Search Results ({searchResults.length})</h5>
                                </div>
                                <div className="card-body">
                                    {searchResults.length > 0 ? (
                                        <div className="list-group">
                                            {searchResults.map(item => (
                                                <Link
                                                    key={item.contentID}
                                                    to={`/content/${item.contentID}`}
                                                    className="list-group-item list-group-item-action"
                                                >
                                                    <div className="d-flex w-100 justify-content-between">
                                                        <h5 className="mb-1">{item.title}</h5>
                                                        <span className="badge bg-success">Approved</span>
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
                                        <div className="alert alert-warning">
                                            No results found. Try different search criteria.
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SearchContent;
