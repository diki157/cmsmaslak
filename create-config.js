#!/usr/bin/env node

/**
 * Create config.json for hosting environments where .env files don't work properly
 *
 * Usage:
 *   node create-config.js
 *
 * This will prompt you for database credentials and create a config.json file
 */

import readline from "readline";
import fs from "fs";
import path from "path";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function createConfig() {
  console.log("\n🔧 CMS Maslak - Config.json Creator\n");
  console.log(
    "This will create a config.json file for your hosting environment."
  );
  console.log("Please enter your database credentials:\n");

  const db_host =
    (await question("Database Host (default: localhost): ")) || "localhost";
  const db_user = await question("Database User: ");
  const db_password = await question("Database Password: ");
  const db_name = await question("Database Name: ");

  if (!db_user || !db_name) {
    console.log("\n❌ Error: Database user and name are required!");
    rl.close();
    return;
  }

  const config = {
    db: {
      host: db_host,
      user: db_user,
      password: db_password,
      database: db_name,
    },
  };

  const configPath = path.resolve(process.cwd(), "config.json");

  try {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    console.log("\n✅ config.json created successfully!");
    console.log(`📁 Location: ${configPath}`);
    console.log(
      "\n⚠️ IMPORTANT: Make sure to upload this file to your hosting server!"
    );
    console.log("   Upload to the same directory as server.mjs\n");
  } catch (error) {
    console.log("\n❌ Error creating config.json:", error.message);
  }

  rl.close();
}

createConfig();
