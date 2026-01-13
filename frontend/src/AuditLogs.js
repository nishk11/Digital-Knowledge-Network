import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function AuditLogs() {
    const [user, setUser] = useState(null);
    const [logs, setLogs] = useState([]);
    const [filters, setFilters] = useState({
        action: '',
        dateFrom: '',
        dateTo: ''
    });
    const navigate = useNavigate();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            navigate('/');
            return;
        }
        const parsedUser = JSON.parse(userData);

        if (parsedUser.role !== 'SystemAdministrator') {
            alert('Access denied. This page is only for System Administrators.');
            navigate('/dashboard');
            return;
        }

        setUser(parsedUser);
        fetchAuditLogs();
    }, [navigate]);

    const fetchAuditLogs = (filterParams = {}) => {
        const params = new URLSearchParams(filterParams).toString();
        axios.get(`http://localhost:5000/api/audit?${params}`)
            .then(res => {
                if (res.data.success) {
                    setLogs(res.data.logs);
                }
            })
            .catch(err => console.log(err));
    };

    const handleFilterChange = (event) => {
        const { name, value } = event.target;
        setFilters(prev => ({...prev, [name]: value}));
    };

    const applyFilters = (event) => {
        event.preventDefault();
        const filterParams = {};
        if (filters.action) filterParams.action = filters.action;
        if (filters.dateFrom) filterParams.dateFrom = filters.dateFrom;
        if (filters.dateTo) filterParams.dateTo = filters.dateTo;
        fetchAuditLogs(filterParams);
    };

    const clearFilters = () => {
        setFilters({ action: '', dateFrom: '', dateTo: '' });
        fetchAuditLogs();
    };

    if (!user) {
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
                        Digital Knowledge Network - Audit Logs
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
                                <form onSubmit={applyFilters}>
                                    <div className="mb-3">
                                        <label className="form-label"><strong>Action Type</strong></label>
                                        <select
                                            name="action"
                                            className="form-control"
                                            value={filters.action}
                                            onChange={handleFilterChange}
                                        >
                                            <option value="">All Actions</option>
                                            <option value="LOGIN">Login</option>
                                            <option value="SIGNUP">Signup</option>
                                            <option value="UPLOAD">Upload</option>
                                            <option value="VIEW">View</option>
                                            <option value="STATUS_CHANGE">Status Change</option>
                                            <option value="DELETE">Delete</option>
                                            <option value="SUBMIT_REVIEW">Submit Review</option>
                                        </select>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label"><strong>Date From</strong></label>
                                        <input
                                            type="date"
                                            name="dateFrom"
                                            className="form-control"
                                            value={filters.dateFrom}
                                            onChange={handleFilterChange}
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label"><strong>Date To</strong></label>
                                        <input
                                            type="date"
                                            name="dateTo"
                                            className="form-control"
                                            value={filters.dateTo}
                                            onChange={handleFilterChange}
                                        />
                                    </div>

                                    <button type="submit" className="btn btn-primary w-100 mb-2">
                                        Apply Filters
                                    </button>
                                    <button type="button" className="btn btn-secondary w-100" onClick={clearFilters}>
                                        Clear Filters
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Summary Card */}
                        <div className="card mt-3">
                            <div className="card-header bg-info text-white">
                                <h6>Summary</h6>
                            </div>
                            <div className="card-body">
                                <p className="mb-1"><strong>Total Logs:</strong> {logs.length}</p>
                                <p className="mb-0"><small className="text-muted">Showing last 100 entries</small></p>
                            </div>
                        </div>
                    </div>

                    {/* Audit Logs Table */}
                    <div className="col-md-9">
                        <div className="card">
                            <div className="card-header bg-primary text-white">
                                <h5>Audit Trail ({logs.length} records)</h5>
                            </div>
                            <div className="card-body">
                                {logs.length > 0 ? (
                                    <div className="table-responsive">
                                        <table className="table table-striped table-hover">
                                            <thead className="table-dark">
                                                <tr>
                                                    <th>ID</th>
                                                    <th>User</th>
                                                    <th>Action</th>
                                                    <th>Content</th>
                                                    <th>Details</th>
                                                    <th>Timestamp</th>
                                                    <th>Notes</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {logs.map((log) => (
                                                    <tr key={log.auditID}>
                                                        <td>{log.auditID}</td>
                                                        <td>
                                                            <strong>{log.userName || 'System'}</strong>
                                                            <br/>
                                                            <small className="text-muted">ID: {log.userID}</small>
                                                        </td>
                                                        <td>
                                                            <span className={`badge bg-${
                                                                log.action === 'UPLOAD' ? 'primary' :
                                                                log.action === 'STATUS_CHANGE' ? 'warning' :
                                                                log.action === 'DELETE' ? 'danger' :
                                                                log.action === 'VIEW' ? 'info' :
                                                                log.action === 'LOGIN' ? 'success' :
                                                                log.action === 'SIGNUP' ? 'secondary' :
                                                                'dark'
                                                            }`}>
                                                                {log.action}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            {log.contentTitle ? (
                                                                <>
                                                                    {log.contentTitle}
                                                                    <br/>
                                                                    <small className="text-muted">ID: {log.assetID}</small>
                                                                </>
                                                            ) : (
                                                                <span className="text-muted">N/A</span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            <small>{log.details || '-'}</small>
                                                        </td>
                                                        <td>
                                                            <small>
                                                                {new Date(log.timestamp).toLocaleString('en-US', {
                                                                    year: 'numeric',
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                    hour: '2-digit',
                                                                    minute: '2-digit'
                                                                })}
                                                            </small>
                                                        </td>
                                                        <td>
                                                            <small className="text-muted">{log.notes || '-'}</small>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="alert alert-info">
                                        <h5>No Audit Logs Found</h5>
                                        <p>No audit records match your current filter criteria. Try adjusting the filters or clearing them to see all logs.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Information Alert */}
                        <div className="alert alert-warning mt-3">
                            <h6>Audit Log Information</h6>
                            <ul className="mb-0">
                                <li>All system activities are automatically logged for compliance and security</li>
                                <li>Logs include user actions, timestamps, and detailed information</li>
                                <li>Only System Administrators can access audit logs</li>
                                <li>Displaying last 100 entries by default</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AuditLogs;
