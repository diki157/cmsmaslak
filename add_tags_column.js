import { getDB } from './src/lib/db.js';

async function addTagsColumn() {
    try {
        const pool = await getDB();
        console.log('Adding tags column to articles table...');
        await pool.query("ALTER TABLE articles ADD COLUMN tags TEXT DEFAULT NULL AFTER keywords");
        console.log('Tags column added successfully.');
        process.exit(0);
    } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('Tags column already exists.');
        } else {
            console.error('Error adding tags column:', error);
        }
        process.exit(1);
    }
}

addTagsColumn();
