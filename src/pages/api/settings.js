import { getDB } from "@/lib/db";

export const POST = async ({ request }) => {
    try {
        const data = await request.json();
        const pool = await getDB();
        
        if (!pool) return new Response(JSON.stringify({ error: 'DB Error' }), { status: 500 });

        for (const [key, value] of Object.entries(data)) {
            // Upsert setting
            await pool.query(
                'INSERT INTO settings (key_name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = ?',
                [key, value, value]
            );
        }

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Settings Error:', error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
