import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // process.env plutôt que env() : prisma generate (au build) n'a pas besoin de la base.
    url: process.env.DATABASE_URL ?? "",
  },
});
