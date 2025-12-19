import { getDB } from './src/lib/db.js';

async function checkSchema() {
    try {
        const pool = await getDB();
        const [rows] = await pool.query("SHOW COLUMNS FROM articles LIKE 'tags'");
        console.log('Tags column check:', rows);
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkSchema();
