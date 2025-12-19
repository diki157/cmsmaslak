import { getDB } from '@/lib/db';

export const POST = async ({ request }) => {
    try {
        const data = await request.json();
        const { name, slug } = data;

        const pool = await getDB();
        await pool.query(
            'INSERT INTO tags (name, slug) VALUES (?, ?)',
            [name, slug]
        );

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error(error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const DELETE = async ({ request }) => {
    try {
        const url = new URL(request.url);
        const id = url.searchParams.get('id');

        const pool = await getDB();
        await pool.query('DELETE FROM tags WHERE id = ?', [id]);

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error(error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
