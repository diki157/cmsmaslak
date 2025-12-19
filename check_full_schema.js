import { getDB } from './src/lib/db.js';

async function checkSchema() {
    try {
        const pool = await getDB();
        const [rows] = await pool.query("SHOW COLUMNS FROM articles");
        console.log('Columns in articles table:');
        rows.forEach(row => console.log(`- ${row.Field} (${row.Type})`));
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkSchema();
