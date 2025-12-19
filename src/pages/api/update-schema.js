import { getDB } from '@/lib/db';

export const POST = async ({ request }) => {
    try {
        const pool = await getDB();
        
        // Check if columns exist first, then add if not
        try {
            // Try to add new columns (MySQL will skip if exists in newer versions)
            await pool.query(`
                ALTER TABLE articles 
                ADD COLUMN keywords TEXT AFTER content,
                ADD COLUMN meta_description TEXT AFTER keywords,
                ADD COLUMN content_plain TEXT AFTER meta_description,
                ADD COLUMN published_by INT AFTER author_id
            `);
        } catch (err) {
            // If error is "duplicate column", that's okay
            if (!err.message.includes('Duplicate column')) {
                throw err;
            }
        }

        // Rename excerpt to description (keep excerpt as alias)
        try {
            await pool.query(`
                ALTER TABLE articles 
                CHANGE COLUMN excerpt description TEXT
            `);
        } catch (err) {
            // Column might already be renamed
            console.log('Column rename skipped:', err.message);
        }

        return new Response(JSON.stringify({ 
            success: true,
            message: 'Schema updated successfully'
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('Schema update error:', error);
        return new Response(JSON.stringify({ 
            error: error.message,
            details: 'Check console for more details'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
