import { getDB } from "@/lib/db";
import bcrypt from "bcryptjs";

export const POST = async ({ request, cookies }) => {
  try {
    const data = await request.json();
    const { email, password } = data;

    const pool = await getDB();
    if (!pool) {
      return new Response(
        JSON.stringify({ error: "Database not configured" }),
        { status: 500 }
      );
    }

    // Find user by email or username
    const [rows] = await pool.query(
      "SELECT * FROM users WHERE email = ? OR username = ?",
      [email, email]
    );

    if (rows.length === 0) {
      return new Response(JSON.stringify({ error: "Invalid credentials" }), {
        status: 401,
      });
    }

    const user = rows[0];

    // Verify password with bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return new Response(JSON.stringify({ error: "Invalid credentials" }), {
        status: 401,
      });
    }

    // Create session data with expiry (2 days from now)
    const expiryTime = Date.now() + 2 * 24 * 60 * 60 * 1000; // 2 days in milliseconds
    const sessionData = {
      id: user.id,
      username: user.username,
      email: user.email,
      fullname: user.fullname,
      role: user.role,
      photo: user.photo,
      expiresAt: expiryTime,
    };

    // Set Cookie with 2 days expiry
    cookies.set("admin_session", JSON.stringify(sessionData), {
      path: "/",
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 2, // 2 days
    });

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Login Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
