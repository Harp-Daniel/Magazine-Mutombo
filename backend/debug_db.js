const { pool } = require('./database');

async function checkData() {
    try {
        const [comments] = await pool.query('SELECT * FROM comments ORDER BY id DESC LIMIT 5');
        const [reactions] = await pool.query('SELECT * FROM reactions ORDER BY id DESC LIMIT 5');

        console.log('--- RECENT COMMENTS ---');
        console.log(JSON.stringify(comments, null, 2));

        console.log('--- RECENT REACTIONS ---');
        console.log(JSON.stringify(reactions, null, 2));

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

checkData();
