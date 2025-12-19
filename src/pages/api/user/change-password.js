import { getDB } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST({ request, locals }) {
  try {
    const user = locals.user;
    if (!user) {
      return new Response(
        JSON.stringify({ success: false, message: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json" } }
      );
    }

    const body = await request.json();
    const { current_password, new_password } = body;

    if (!current_password || !new_password) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Current password and new password are required",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Validate new password length
    if (new_password.length < 8) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "New password must be at least 8 characters long",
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

    // Get current user with password
    const [users] = await pool.query(
      "SELECT id, password FROM users WHERE id = ?",
      [user.id]
    );

    if (users.length === 0) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "User not found",
        }),
        { status: 404, headers: { "Content-Type": "application/json" } }
      );
    }

    const currentUser = users[0];

    // Verify current password
    const isPasswordValid = await bcrypt.compare(
      current_password,
      currentUser.password
    );

    if (!isPasswordValid) {
      return new Response(
        JSON.stringify({
          success: false,
          message: "Current password is incorrect",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Hash new password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(new_password, saltRounds);

    // Update password
    await pool.query(
      "UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?",
      [hashedPassword, user.id]
    );

    return new Response(
      JSON.stringify({
        success: true,
        message: "Password changed successfully",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Change password error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        message: "Internal server error",
      }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
