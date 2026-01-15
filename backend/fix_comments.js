const { pool } = require('./database');

async function fixComments() {
    try {
        await pool.query('UPDATE comments SET status = "approved" WHERE status = "pending"');
        console.log('✅ All pending comments approved.');
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

fixComments();
