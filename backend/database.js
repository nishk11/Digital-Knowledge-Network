const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('DKN_Database.db');

// Initialize database schema based on Type Model
function initializeDatabase() {
    db.serialize(() => {

        // Users table - supports different roles (Consultant, SeniorConsultant, SystemAdministrator, KnowledgeChampion)
        db.run(`CREATE TABLE IF NOT EXISTS users (
            userID INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('Consultant', 'SeniorConsultant', 'SystemAdministrator', 'KnowledgeChampion')),
            region TEXT,
            expertiseArea TEXT,
            responsibility TEXT,
            createdDate DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // KnowledgeContent table - main digital assets
        db.run(`CREATE TABLE IF NOT EXISTS knowledge_content (
            contentID INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            fileURL TEXT,
            fileType TEXT,
            createdDate DATETIME DEFAULT CURRENT_TIMESTAMP,
            lastModified DATETIME DEFAULT CURRENT_TIMESTAMP,
            status TEXT NOT NULL DEFAULT 'Draft' CHECK(status IN ('Draft', 'PendingReview', 'Approved', 'Rejected')),
            authorID INTEGER NOT NULL,
            reviewerID INTEGER,
            category TEXT,
            region TEXT,
            businessUnit TEXT,
            FOREIGN KEY (authorID) REFERENCES users(userID),
            FOREIGN KEY (reviewerID) REFERENCES users(userID)
        )`);

        // Metadata table - tags and categorization
        db.run(`CREATE TABLE IF NOT EXISTS metadata (
            tagID INTEGER PRIMARY KEY AUTOINCREMENT,
            contentID INTEGER NOT NULL,
            tag TEXT NOT NULL,
            category TEXT,
            region TEXT,
            FOREIGN KEY (contentID) REFERENCES knowledge_content(contentID) ON DELETE CASCADE
        )`);

        // AccessControl table - role-based and region-based access
        db.run(`CREATE TABLE IF NOT EXISTS access_control (
            accessID INTEGER PRIMARY KEY AUTOINCREMENT,
            contentID INTEGER NOT NULL,
            entity TEXT NOT NULL,
            region TEXT,
            allowedRoles TEXT NOT NULL,
            FOREIGN KEY (contentID) REFERENCES knowledge_content(contentID) ON DELETE CASCADE
        )`);

        // Analytics table - engagement metrics
        db.run(`CREATE TABLE IF NOT EXISTS analytics (
            reportID INTEGER PRIMARY KEY AUTOINCREMENT,
            contentID INTEGER NOT NULL,
            userID INTEGER NOT NULL,
            action TEXT NOT NULL CHECK(action IN ('View', 'Download', 'Search', 'Share')),
            engagementScore REAL DEFAULT 0,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (contentID) REFERENCES knowledge_content(contentID),
            FOREIGN KEY (userID) REFERENCES users(userID)
        )`);

        // AuditLog table - comprehensive activity tracking
        db.run(`CREATE TABLE IF NOT EXISTS audit_log (
            auditID INTEGER PRIMARY KEY AUTOINCREMENT,
            assetID INTEGER,
            userID INTEGER NOT NULL,
            action TEXT NOT NULL,
            details TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            notes TEXT,
            FOREIGN KEY (assetID) REFERENCES knowledge_content(contentID),
            FOREIGN KEY (userID) REFERENCES users(userID)
        )`);

        // AIRecommendations table - stores AI-generated recommendations
        db.run(`CREATE TABLE IF NOT EXISTS ai_recommendations (
            recommendationID INTEGER PRIMARY KEY AUTOINCREMENT,
            userID INTEGER NOT NULL,
            contentID INTEGER NOT NULL,
            modelVersion TEXT,
            score REAL DEFAULT 0,
            reason TEXT,
            createdDate DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (userID) REFERENCES users(userID),
            FOREIGN KEY (contentID) REFERENCES knowledge_content(contentID)
        )`);

        // GovernanceCouncil table - tracks governance activities
        db.run(`CREATE TABLE IF NOT EXISTS governance_council (
            councilID INTEGER PRIMARY KEY AUTOINCREMENT,
            councilName TEXT NOT NULL,
            reviewFrequency TEXT,
            lastAuditDate DATETIME,
            nextAuditDate DATETIME,
            status TEXT DEFAULT 'Active'
        )`);

        // LegacySystem table - tracks legacy system migrations
        db.run(`CREATE TABLE IF NOT EXISTS legacy_systems (
            systemID INTEGER PRIMARY KEY AUTOINCREMENT,
            systemName TEXT NOT NULL,
            systemType TEXT,
            migrationStatus TEXT DEFAULT 'Pending',
            lastSyncDate DATETIME
        )`);

        console.log('Database schema initialized successfully based on Type Model');
    });
}

// Helper function to insert audit log
function insertAuditLog(assetID, userID, action, details, notes) {
    return new Promise((resolve, reject) => {
        db.run(
            'INSERT INTO audit_log (assetID, userID, action, details, notes) VALUES (?, ?, ?, ?, ?)',
            [assetID, userID, action, details, notes],
            function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            }
        );
    });
}

// Helper function to track analytics
function trackAnalytics(contentID, userID, action, engagementScore = 0) {
    return new Promise((resolve, reject) => {
        db.run(
            'INSERT INTO analytics (contentID, userID, action, engagementScore) VALUES (?, ?, ?, ?)',
            [contentID, userID, action, engagementScore],
            function(err) {
                if (err) reject(err);
                else resolve(this.lastID);
            }
        );
    });
}

module.exports = {
    db,
    initializeDatabase,
    insertAuditLog,
    trackAnalytics
};
