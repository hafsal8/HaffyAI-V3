const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("memory.db");

// Create table
db.run(`
CREATE TABLE IF NOT EXISTS memories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT,
    memory TEXT,
    category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
`);

function saveMemory(userId, memory, category = "general") {
    return new Promise((resolve, reject) => {

        db.run(
            `INSERT INTO memories
             (user_id, memory, category)
             VALUES (?, ?, ?)`,
            [userId, memory, category],
            function (err) {

                if (err) reject(err);
                else resolve(this.lastID);

            }
        );

    });
}

function getMemories(userId) {
    return new Promise((resolve, reject) => {

        db.all(
            `SELECT memory
             FROM memories
             WHERE user_id = ?
             ORDER BY id DESC
             LIMIT 20`,
            [userId],
            (err, rows) => {

                if (err) reject(err);
                else resolve(rows);

            }
        );

    });
}

module.exports = {
    saveMemory,
    getMemories
};