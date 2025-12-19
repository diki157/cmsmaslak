import { getDB } from './src/lib/db.js';

async function checkNullability() {
    try {
        const pool = await getDB();
        const [rows] = await pool.query("SHOW COLUMNS FROM articles WHERE Field IN ('author_id', 'published_by')");
        console.log('Column Nullability:');
        rows.forEach(row => console.log(`- ${row.Field}: Null=${row.Null}`));
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkNullability();
