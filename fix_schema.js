import { getDB } from './src/lib/db.js';

async function fixSchema() {
    const pool = await getDB();
    
    // 1. Add tags column
    try {
        console.log('Checking tags column...');
        await pool.query("ALTER TABLE articles ADD COLUMN tags TEXT DEFAULT NULL AFTER keywords");
        console.log('✅ Added tags column');
    } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('ℹ️ Tags column already exists');
        } else {
            console.error('❌ Error adding tags:', error.message);
        }
    }

    // 2. Add content_plain column (needed for search/AI context)
    try {
        console.log('Checking content_plain column...');
        await pool.query("ALTER TABLE articles ADD COLUMN content_plain LONGTEXT DEFAULT NULL AFTER content");
        console.log('✅ Added content_plain column');
    } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('ℹ️ content_plain column already exists');
        } else {
            console.error('❌ Error adding content_plain:', error.message);
        }
    }

    // 3. Add meta_description column
    try {
        console.log('Checking meta_description column...');
        await pool.query("ALTER TABLE articles ADD COLUMN meta_description TEXT DEFAULT NULL AFTER description");
        console.log('✅ Added meta_description column');
    } catch (error) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('ℹ️ meta_description column already exists');
        } else {
            console.error('❌ Error adding meta_description:', error.message);
        }
    }

    process.exit(0);
}

fixSchema();
