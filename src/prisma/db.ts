import "dotenv/config";

import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";

import type { Contract } from "./contract.d.js";
import contractJson from "./contract.json" with { type: "json" };

function requiredEnvironmentVariable(name: "DATABASE_URL"): string {
  const value = process.env[name];

  if (value === undefined || value.length === 0) {
    throw new Error(`${name} is required for application database access.`);
  }

  return value;
}

const databaseUrl = requiredEnvironmentVariable("DATABASE_URL");

export const contract = contractFromJson<Contract>(contractJson);

function createDatabase() {
  return postgres({
    contract,
    url: databaseUrl,
  });
}

type Database = ReturnType<typeof createDatabase>;

const globalDatabase = globalThis as typeof globalThis & {
  mariaTennisDatabase?: Database;
};

export const db = globalDatabase.mariaTennisDatabase ?? createDatabase();
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

if (process.env.NODE_ENV !== "production") {
  globalDatabase.mariaTennisDatabase = db;
}
