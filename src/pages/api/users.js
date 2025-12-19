import { getDB } from "@/lib/db";
import bcrypt from "bcryptjs";

export const POST = async ({ request }) => {
  try {
    const data = await request.json();
    const { username, email, password, fullname, role, photo } = data;

    if (!username || !email || !password) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Username, email and password are required",
        }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Hash password with bcrypt
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const pool = await getDB();
    await pool.query(
      "INSERT INTO users (username, email, password, fullname, role, photo) VALUES (?, ?, ?, ?, ?, ?)",
      [
        username,
        email,
        hashedPassword,
        fullname || null,
        role || "editor",
        photo || null,
      ]
    );

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const PUT = async ({ request }) => {
  try {
    const data = await request.json();
    const { id, username, email, password, fullname, role, photo } = data;

    const pool = await getDB();

    if (password) {
      // Hash password with bcrypt before updating
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(password, saltRounds);

      await pool.query(
        "UPDATE users SET username = ?, email = ?, password = ?, fullname = ?, role = ?, photo = ? WHERE id = ?",
        [
          username,
          email,
          hashedPassword,
          fullname || null,
          role,
          photo || null,
          id,
        ]
      );
    } else {
      await pool.query(
        "UPDATE users SET username = ?, email = ?, fullname = ?, role = ?, photo = ? WHERE id = ?",
        [username, email, fullname || null, role, photo || null, id]
      );
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const DELETE = async ({ request }) => {
  try {
    // Try to parse JSON body first (as sent by client script)
    let id;
    try {
      const data = await request.json();
      id = data.id;
    } catch (e) {
      // If no body or invalid JSON, try search params
      const url = new URL(request.url);
      id = url.searchParams.get("id");
    }

    if (!id) {
      return new Response(JSON.stringify({ error: "ID is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const pool = await getDB();
    await pool.query("DELETE FROM users WHERE id = ?", [id]);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
