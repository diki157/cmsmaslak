import { getDB } from "@/lib/db";

export const GET = async () => {
  try {
    const pool = await getDB();

    if (!pool) {
      return new Response(
        JSON.stringify({ error: "Database connection failed" }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Fix settings table
    await pool.query(`
      ALTER TABLE settings MODIFY COLUMN value LONGTEXT
    `);

    // Get column info
    const [columns] = await pool.query(`
      SHOW COLUMNS FROM settings WHERE Field = 'value'
    `);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Settings table fixed successfully!",
        column_info: columns[0],
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Fix Settings Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
