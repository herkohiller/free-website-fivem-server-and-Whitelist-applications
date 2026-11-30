const { execSync } = require("node:child_process");

const url = process.env.DATABASE_URL || "";
const isPostgres = url.startsWith("postgresql://") || url.startsWith("postgres://");

if (!isPostgres) {
  process.exit(0);
}

execSync("npx prisma db push --accept-data-loss", { stdio: "inherit" });
