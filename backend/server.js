const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const { db, initializeDatabase, insertAuditLog, trackAnalytics } = require('./database');

const app = express();
const PORT = 5000;

// Initialize database
initializeDatabase();

app.use(cors());
app.use(bodyParser.json());

// ==================== AUTHENTICATION ====================

// Login
app.post('/api/login', (req, res) => {
    const {email, password} = req.body;

    db.get('SELECT userID, name, email, role, region, expertiseArea FROM users WHERE email = ? AND password = ?',
        [email, password],
        async (err, row) => {
            if(err) {
                return res.status(500).json({success: false, message: "Database error"});
            }
            if(!row){
                return res.status(401).json({success: false, message: "Invalid credentials"});
            }

            // Track login in audit log
            await insertAuditLog(null, row.userID, 'LOGIN', `User ${row.name} logged in`, null);

            return res.json({
                success: true,
                message: "Login successful",
                user: row
            });
    });
});

// Signup
app.post('/api/signup', (req, res) => {
    const {name, email, password, role, region, expertiseArea} = req.body;

    db.run('INSERT INTO users (name, email, password, role, region, expertiseArea) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, password, role || 'Consultant', region, expertiseArea],
        async function(err) {
            if(err) {
                return res.status(400).json({success: false, message: "Email already exists or invalid data"});
            }

            // Track signup in audit log
            await insertAuditLog(null, this.lastID, 'SIGNUP', `New user ${name} registered`, null);

            return res.json({success: true, message: "Registration successful", userID: this.lastID});
    });
});

// ==================== KNOWLEDGE CONTENT MANAGEMENT ====================

// Upload Knowledge Content
app.post('/api/content/upload', async (req, res) => {
    const {title, description, fileURL, fileType, authorID, category, region, businessUnit, tags} = req.body;

    try {
        db.run(
            `INSERT INTO knowledge_content (title, description, fileURL, fileType, authorID, category, region, businessUnit, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PendingReview')`,
            [title, description, fileURL, fileType, authorID, category, region, businessUnit],
            async function(err) {
                if (err) {
                    return res.status(500).json({success: false, message: "Failed to upload content"});
                }

                const contentID = this.lastID;

                // Add metadata tags
                if (tags && tags.length > 0) {
                    for (const tag of tags) {
                        await new Promise((resolve, reject) => {
                            db.run(
                                'INSERT INTO metadata (contentID, tag, category, region) VALUES (?, ?, ?, ?)',
                                [contentID, tag, category, region],
                                (err) => err ? reject(err) : resolve()
                            );
                        });
                    }
                }

                // Add audit log
                await insertAuditLog(contentID, authorID, 'UPLOAD', `Content "${title}" uploaded`, null);

                res.json({
                    success: true,
                    message: "Content uploaded successfully",
                    contentID: contentID
                });
            }
        );
    } catch (error) {
        res.status(500).json({success: false, message: "Server error"});
    }
});

// Get All Content (with filters)
app.get('/api/content', (req, res) => {
    const { status, category, region, authorID, search } = req.query;

    let query = 'SELECT c.*, u.name as authorName, u.role as authorRole FROM knowledge_content c LEFT JOIN users u ON c.authorID = u.userID WHERE 1=1';
    let params = [];

    if (status) {
        query += ' AND c.status = ?';
        params.push(status);
    }
    if (category) {
        query += ' AND c.category = ?';
        params.push(category);
    }
    if (region) {
        query += ' AND c.region = ?';
        params.push(region);
    }
    if (authorID) {
        query += ' AND c.authorID = ?';
        params.push(authorID);
    }
    if (search) {
        query += ' AND (c.title LIKE ? OR c.description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY c.createdDate DESC';

    db.all(query, params, (err, rows) => {
        if (err) {
            return res.status(500).json({success: false, message: "Database error"});
        }
        res.json({success: true, content: rows});
    });
});

// Get Pending Reviews (for Senior Consultants) - MUST come before :id route
app.get('/api/content/pending-review', (req, res) => {
    db.all(
        `SELECT c.*, u.name as authorName, u.email as authorEmail
         FROM knowledge_content c
         LEFT JOIN users u ON c.authorID = u.userID
         WHERE c.status = 'PendingReview'
         ORDER BY c.createdDate ASC`,
        [],
        (err, rows) => {
            if (err) {
                return res.status(500).json({success: false, message: "Database error"});
            }
            res.json({success: true, pendingContent: rows});
        }
    );
});

// Get Single Content by ID
app.get('/api/content/:id', async (req, res) => {
    const contentID = req.params.id;
    const userID = req.query.userID;

    db.get(
        `SELECT c.*, u.name as authorName, u.role as authorRole, u.expertiseArea
         FROM knowledge_content c
         LEFT JOIN users u ON c.authorID = u.userID
         WHERE c.contentID = ?`,
        [contentID],
        async (err, row) => {
            if (err) {
                return res.status(500).json({success: false, message: "Database error"});
            }
            if (!row) {
                return res.status(404).json({success: false, message: "Content not found"});
            }

            // Get metadata tags
            db.all('SELECT * FROM metadata WHERE contentID = ?', [contentID], async (err, tags) => {
                row.tags = tags || [];

                // Track view analytics
                if (userID) {
                    await trackAnalytics(contentID, userID, 'View', 1);
                    await insertAuditLog(contentID, userID, 'VIEW', `Viewed content "${row.title}"`, null);
                }

                res.json({success: true, content: row});
            });
        }
    );
});

// Update Content Status (for validation workflow)
app.put('/api/content/:id/status', async (req, res) => {
    const contentID = req.params.id;
    const { status, reviewerID, notes } = req.body;

    db.run(
        'UPDATE knowledge_content SET status = ?, reviewerID = ?, lastModified = CURRENT_TIMESTAMP WHERE contentID = ?',
        [status, reviewerID, contentID],
        async function(err) {
            if (err) {
                return res.status(500).json({success: false, message: "Failed to update status"});
            }

            // Add audit log
            await insertAuditLog(contentID, reviewerID, 'STATUS_CHANGE', `Status changed to ${status}`, notes);

            res.json({success: true, message: "Status updated successfully"});
        }
    );
});

// Delete Content
app.delete('/api/content/:id', async (req, res) => {
    const contentID = req.params.id;
    const userID = req.query.userID;

    db.run('DELETE FROM knowledge_content WHERE contentID = ?', [contentID], async function(err) {
        if (err) {
            return res.status(500).json({success: false, message: "Failed to delete content"});
        }

        await insertAuditLog(contentID, userID, 'DELETE', `Content deleted`, null);

        res.json({success: true, message: "Content deleted successfully"});
    });
});

// ==================== SEARCH & RETRIEVAL ====================

// Advanced Search with Metadata
app.post('/api/content/search', (req, res) => {
    const { keywords, tags, category, region, dateFrom, dateTo } = req.body;

    let query = `
        SELECT DISTINCT c.*, u.name as authorName, u.role as authorRole
        FROM knowledge_content c
        LEFT JOIN users u ON c.authorID = u.userID
        LEFT JOIN metadata m ON c.contentID = m.contentID
        WHERE c.status = 'Approved'
    `;
    let params = [];

    if (keywords) {
        query += ' AND (c.title LIKE ? OR c.description LIKE ?)';
        params.push(`%${keywords}%`, `%${keywords}%`);
    }
    if (tags && tags.length > 0) {
        query += ` AND m.tag IN (${tags.map(() => '?').join(',')})`;
        params.push(...tags);
    }
    if (category) {
        query += ' AND c.category = ?';
        params.push(category);
    }
    if (region) {
        query += ' AND c.region = ?';
        params.push(region);
    }
    if (dateFrom) {
        query += ' AND c.createdDate >= ?';
        params.push(dateFrom);
    }
    if (dateTo) {
        query += ' AND c.createdDate <= ?';
        params.push(dateTo);
    }

    query += ' ORDER BY c.lastModified DESC';

    db.all(query, params, (err, rows) => {
        if (err) {
            return res.status(500).json({success: false, message: "Search failed"});
        }
        res.json({success: true, results: rows});
    });
});

// ==================== ANALYTICS ====================

// Get Analytics Dashboard
app.get('/api/analytics/dashboard', (req, res) => {
    const queries = {
        totalContent: 'SELECT COUNT(*) as count FROM knowledge_content',
        approvedContent: 'SELECT COUNT(*) as count FROM knowledge_content WHERE status = "Approved"',
        pendingContent: 'SELECT COUNT(*) as count FROM knowledge_content WHERE status = "PendingReview"',
        totalUsers: 'SELECT COUNT(*) as count FROM users',
        totalViews: 'SELECT COUNT(*) as count FROM analytics WHERE action = "View"',
        topContent: `
            SELECT c.contentID, c.title, COUNT(a.reportID) as viewCount
            FROM knowledge_content c
            LEFT JOIN analytics a ON c.contentID = a.contentID
            WHERE a.action = 'View'
            GROUP BY c.contentID
            ORDER BY viewCount DESC
            LIMIT 5
        `,
        recentActivity: `
            SELECT al.*, u.name as userName, c.title as contentTitle
            FROM audit_log al
            LEFT JOIN users u ON al.userID = u.userID
            LEFT JOIN knowledge_content c ON al.assetID = c.contentID
            ORDER BY al.timestamp DESC
            LIMIT 10
        `
    };

    const results = {};
    let completed = 0;
    const total = Object.keys(queries).length;

    Object.keys(queries).forEach(key => {
        db.all(queries[key], [], (err, rows) => {
            if (!err) {
                results[key] = key.includes('total') || key.includes('Content') && !key.includes('top') ? rows[0].count : rows;
            }
            completed++;
            if (completed === total) {
                res.json({success: true, analytics: results});
            }
        });
    });
});

// Get User Analytics
app.get('/api/analytics/user/:userID', (req, res) => {
    const userID = req.params.userID;

    const queries = {
        uploadedContent: 'SELECT COUNT(*) as count FROM knowledge_content WHERE authorID = ?',
        approvedContent: 'SELECT COUNT(*) as count FROM knowledge_content WHERE authorID = ? AND status = "Approved"',
        totalViews: `
            SELECT COUNT(*) as count FROM analytics
            WHERE contentID IN (SELECT contentID FROM knowledge_content WHERE authorID = ?)
            AND action = 'View'
        `,
        engagementScore: `
            SELECT AVG(engagementScore) as score FROM analytics
            WHERE contentID IN (SELECT contentID FROM knowledge_content WHERE authorID = ?)
        `
    };

    const results = {};
    let completed = 0;
    const total = Object.keys(queries).length;

    Object.keys(queries).forEach(key => {
        db.get(queries[key], [userID], (err, row) => {
            if (!err) {
                results[key] = row;
            }
            completed++;
            if (completed === total) {
                res.json({success: true, analytics: results});
            }
        });
    });
});

// ==================== AI RECOMMENDATIONS ====================

// Generate AI Recommendations (Simulated)
app.get('/api/recommendations/:userID', (req, res) => {
    const userID = req.params.userID;

    // Get user's role and expertise
    db.get('SELECT role, region, expertiseArea FROM users WHERE userID = ?', [userID], (err, user) => {
        if (err || !user) {
            return res.status(404).json({success: false, message: "User not found"});
        }

        // Simple recommendation logic based on user profile
        let query = `
            SELECT c.*, u.name as authorName, COUNT(a.reportID) as popularity
            FROM knowledge_content c
            LEFT JOIN users u ON c.authorID = u.userID
            LEFT JOIN analytics a ON c.contentID = a.contentID
            WHERE c.status = 'Approved'
        `;
        let params = [];

        // Recommend content from same region
        if (user.region) {
            query += ' AND c.region = ?';
            params.push(user.region);
        }

        query += ' GROUP BY c.contentID ORDER BY popularity DESC, c.lastModified DESC LIMIT 5';

        db.all(query, params, (err, rows) => {
            if (err) {
                return res.status(500).json({success: false, message: "Failed to generate recommendations"});
            }
            res.json({success: true, recommendations: rows, reason: "Based on your region and popular content"});
        });
    });
});

// ==================== AUDIT LOG ====================

// Get Audit Logs
app.get('/api/audit', (req, res) => {
    const { userID, action, dateFrom, dateTo } = req.query;

    let query = `
        SELECT al.*, u.name as userName, c.title as contentTitle
        FROM audit_log al
        LEFT JOIN users u ON al.userID = u.userID
        LEFT JOIN knowledge_content c ON al.assetID = c.contentID
        WHERE 1=1
    `;
    let params = [];

    if (userID) {
        query += ' AND al.userID = ?';
        params.push(userID);
    }
    if (action) {
        query += ' AND al.action = ?';
        params.push(action);
    }
    if (dateFrom) {
        query += ' AND al.timestamp >= ?';
        params.push(dateFrom);
    }
    if (dateTo) {
        query += ' AND al.timestamp <= ?';
        params.push(dateTo);
    }

    query += ' ORDER BY al.timestamp DESC LIMIT 100';

    db.all(query, params, (err, rows) => {
        if (err) {
            return res.status(500).json({success: false, message: "Failed to fetch audit logs"});
        }
        res.json({success: true, logs: rows});
    });
});

// ==================== METADATA ====================

// Get all unique tags
app.get('/api/metadata/tags', (req, res) => {
    db.all('SELECT DISTINCT tag FROM metadata ORDER BY tag', [], (err, rows) => {
        if (err) {
            return res.status(500).json({success: false, message: "Failed to fetch tags"});
        }
        res.json({success: true, tags: rows.map(r => r.tag)});
    });
});

// Get all categories
app.get('/api/metadata/categories', (req, res) => {
    db.all('SELECT DISTINCT category FROM knowledge_content WHERE category IS NOT NULL ORDER BY category', [], (err, rows) => {
        if (err) {
            return res.status(500).json({success: false, message: "Failed to fetch categories"});
        }
        res.json({success: true, categories: rows.map(r => r.category)});
    });
});

// ==================== VALIDATION WORKFLOW ====================

// Submit content for review
app.put('/api/content/:id/submit-review', async (req, res) => {
    const contentID = req.params.id;
    const { authorID } = req.body;

    db.run(
        'UPDATE knowledge_content SET status = "PendingReview", lastModified = CURRENT_TIMESTAMP WHERE contentID = ?',
        [contentID],
        async function(err) {
            if (err) {
                return res.status(500).json({success: false, message: "Failed to submit for review"});
            }

            await insertAuditLog(contentID, authorID, 'SUBMIT_REVIEW', 'Content submitted for review', null);

            res.json({success: true, message: "Content submitted for review"});
        }
    );
});

// ==================== SERVER START ====================

app.listen(PORT, () => {
    console.log(`DKN Server is running on http://localhost:${PORT}`);
    console.log('Database initialized with Type Model schema');
});
