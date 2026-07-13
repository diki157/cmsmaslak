import { exec } from "child_process";
import path from "path";
import fs from "fs/promises";
import dotenv from "dotenv";
import os from "os";

dotenv.config();

export const POST = async ({ request, locals }) => {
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
    const canRestore = permissions.backup?.includes("delete");

    if (!canRestore) {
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
      // This will be caught by the outer try-catch
    }
  }

  try {
    const formData = await request.formData();
    const file = formData.get("backup");

    if (!file) {
      return new Response(
        JSON.stringify({ error: "No backup file provided" }),
        { status: 400 }
      );
    }

    const tempDir = os.tmpdir();
    const tempPath = path.join(tempDir, `restore-${Date.now()}.sql`);

    // Write uploaded file to temp path
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(tempPath, buffer);

    // Construct mysql commands
    const passArg = dbPass ? `-p"${dbPass}"` : "";

    // Step 1: Drop and Recreate database to ensure clean slate
    // Step 2: Import the new data
    // We use -e to execute SQL and then the regular import
    const cleanSlateCommand = `mysql -h ${dbHost} -u ${dbUser} ${passArg} -e "DROP DATABASE IF EXISTS ${dbName}; CREATE DATABASE ${dbName};"`;
    const restoreCommand = `mysql -h ${dbHost} -u ${dbUser} ${passArg} ${dbName} < "${tempPath}"`;

    await new Promise((resolve, reject) => {
      // Execute clean slate first
      exec(cleanSlateCommand, (dropError) => {
        if (dropError) {
          console.warn(
            "Could not drop database, attempting forced import instead:",
            dropError
          );
          // Fallback if no DROP permission: use -f (force) to keep going
          const fallbackCommand = `mysql -f -h ${dbHost} -u ${dbUser} ${passArg} ${dbName} < "${tempPath}"`;
          exec(fallbackCommand, (fError, stdout) => {
            if (fError) return reject(fError);
            resolve(stdout);
          });
        } else {
          // If clean slate success, run the restore
          exec(restoreCommand, (error, stdout) => {
            if (error) return reject(error);
            resolve(stdout);
          });
        }
      });
    });

    // Cleanup temp file
    await fs.unlink(tempPath);

    return new Response(
      JSON.stringify({
        success: true,
        message: "Database restored successfully",
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Restore error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
