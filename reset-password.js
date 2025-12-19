import { getDB } from "./src/lib/db.js";
import bcrypt from "bcryptjs";
import readline from "readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function resetPassword() {
  console.log("🔑 Password Reset Tool\n");

  const pool = await getDB();
  if (!pool) {
    console.error("❌ Database connection failed");
    process.exit(1);
  }

  try {
    // Get user email
    const email = await question("Enter user email: ");

    // Check if user exists
    const [users] = await pool.query(
      "SELECT id, email FROM users WHERE email = ?",
      [email]
    );

    if (users.length === 0) {
      console.log(`\n❌ User with email '${email}' not found`);
      await pool.end();
      rl.close();
      process.exit(1);
    }

    const user = users[0];
    console.log(`\n✅ User found: ${user.email}`);

    // Get new password
    const newPassword = await question(
      "Enter new password (min 8 characters): "
    );

    if (newPassword.length < 8) {
      console.log("\n❌ Password must be at least 8 characters");
      await pool.end();
      rl.close();
      process.exit(1);
    }

    // Confirm password
    const confirmPassword = await question("Confirm new password: ");

    if (newPassword !== confirmPassword) {
      console.log("\n❌ Passwords do not match");
      await pool.end();
      rl.close();
      process.exit(1);
    }

    // Hash password
    console.log("\n🔒 Hashing password...");
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await pool.query("UPDATE users SET password = ? WHERE id = ?", [
      hashedPassword,
      user.id,
    ]);

    console.log("✅ Password reset successfully!");
    console.log(`\nYou can now login with:`);
    console.log(`Email: ${user.email}`);
    console.log(`Password: ${newPassword}`);
    console.log("\n⚠️  Please change your password after login for security");

    await pool.end();
    rl.close();
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Error resetting password:", error);
    await pool.end();
    rl.close();
    process.exit(1);
  }
}

resetPassword();
