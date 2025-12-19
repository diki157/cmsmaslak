import { getDB } from "@/lib/db";

export async function PUT({ request, locals }) {
  try {
    const user = locals.user;
    if (!user) {
      return new Response(
        JSON.stringify({ success: false, message: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await request.json();
    const { username, email, fullname } = body;

    if (!username || !email) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Username and email are required",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const pool = await getDB();
    if (!pool) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Database connection failed",
        }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // Check if username already exists (excluding current user)
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE username = ? AND id != ?",
      [username, user.id]
    );

    if (existing.length > 0) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Username already exists",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Check if email already exists (excluding current user)
    const [existingEmail] = await pool.query(
      "SELECT id FROM users WHERE email = ? AND id != ?",
      [email, user.id]
    );

    if (existingEmail.length > 0) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Email already exists",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Update user profile
    await pool.query(
      "UPDATE users SET username = ?, email = ?, fullname = ?, updated_at = NOW() WHERE id = ?",
      [username, email, fullname || null, user.id]
    );

    // Get updated user data
    const [updatedUser] = await pool.query(
      "SELECT id, username, email, fullname, role FROM users WHERE id = ?",
      [user.id]
    );

    return new Response(
      JSON.stringify({
        success: true,
        message: "Profile updated successfully",
        user: updatedUser[0],
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Profile update error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        message: "Internal server error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
