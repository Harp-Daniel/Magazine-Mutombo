const { initDatabase, pool } = require('./database');

async function main() {
    console.log('Running database initialization...');
    await initDatabase();
    console.log('Done.');
    process.exit(0);
}

main().catch(console.error);
