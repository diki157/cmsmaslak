import { exec } from "child_process";
import path from "path";
import fs from "fs/promises";
import dotenv from "dotenv";

dotenv.config();

export const GET = async ({ locals }) => {
  // Security check
  if (!locals.user) {
    return new Response(
      JSON.stringify({ error: "Unauthorized: No session found" }),
      {
        status: 401,
      }
    );
  }

  if (locals.user.role !== "admin" && locals.user.role !== "super-admin") {
    // Check for explicit backup permission as fallback
    const permissions = locals.permissions || {};
    const canBackup = permissions.backup?.includes("read");

    if (!canBackup) {
      return new Response(
        JSON.stringify({
          error: "Unauthorized: Admin access required",
          user: locals.user.role,
        }),
        {
          status: 403,
        }
      );
    }
  }

  let dbHost = process.env.DB_HOST;
  let dbUser = process.env.DB_USER;
  let dbPass = process.env.DB_PASSWORD;
  let dbName = process.env.DB_NAME;

  if (!dbHost) {
    try {
      const configPath = path.resolve(process.cwd(), "config.json");
      const configFile = await fs.readFile(configPath, "utf-8");
      const config = JSON.parse(configFile);
      dbHost = config.db.host;
      dbUser = config.db.user;
      dbPass = config.db.password;
      dbName = config.db.database;
    } catch (e) {
      return new Response(
        JSON.stringify({ error: "Database configuration missing" }),
        { status: 500 }
      );
    }
  }

  if (!dbUser || !dbName) {
    return new Response(
      JSON.stringify({ error: "Database configuration incomplete" }),
      { status: 500 }
    );
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `backup-${dbName}-${timestamp}.sql`;
  const backupPath = path.join(process.cwd(), "public", "backups", filename);

  try {
    // Ensure backups directory exists
    await fs.mkdir(path.join(process.cwd(), "public", "backups"), {
      recursive: true,
    });

    // Construct mysqldump command
    // Note: On Windows, we might need the full path if it's not in PATH, but we checked it is.
    // Use --password if password exists
    const passArg = dbPass ? `-p"${dbPass}"` : "";
    const command = `mysqldump -h ${dbHost} -u ${dbUser} ${passArg} ${dbName} > "${backupPath}"`;

    await new Promise((resolve, reject) => {
      exec(command, (error, stdout, stderr) => {
        if (error) {
          console.error(`mysqldump error: ${error}`);
          return reject(error);
        }
        resolve(stdout);
      });
    });

    // Read the file to return it
    const fileBuffer = await fs.readFile(backupPath);

    // Optional: Clean up the file from public/backups after some time or immediately if returning as buffer
    // For now, keep it for record or immediate delete after read
    // await fs.unlink(backupPath);

    return new Response(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/sql",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Backup error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
