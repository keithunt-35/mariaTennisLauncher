// @vitest-environment node

import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { checkModuleBoundaries } from "./check-module-boundaries.mjs";

const temporaryRoots = [];

afterEach(async () => {
  await Promise.all(
    temporaryRoots.splice(0).map((root) => rm(root, { recursive: true })),
  );
});

describe("module boundary checker", () => {
  it("allows inward dependencies and explicit cross-module contracts", async () => {
    const root = await createModules({
      "entries/domain/entry.ts": "export type Entry = { id: string };",
      "entries/application/use-case.ts": [
        'import type { Entry } from "../domain/entry";',
        'import type { TournamentEvent } from "@/modules/tournaments/application/contracts/events";',
        "export type AcceptedEntry = Entry & { event: TournamentEvent };",
      ].join("\n"),
      "tournaments/application/contracts/events.ts":
        "export type TournamentEvent = { id: string };",
    });

    await expect(checkModuleBoundaries(root)).resolves.toEqual([]);
  });

  it("rejects framework imports from domain code", async () => {
    const root = await createModules({
      "entries/domain/entry.ts": [
        'import { cache } from "react";',
        "export const value = cache(() => 1);",
      ].join("\n"),
    });

    const violations = await checkModuleBoundaries(root);

    expect(violations).toEqual([
      expect.objectContaining({
        importPath: "react",
        reason:
          "Domain code may import only its own domain or the shared kernel.",
      }),
    ]);
  });

  it("rejects layer inversions", async () => {
    const root = await createModules({
      "entries/domain/entry.ts":
        'import { save } from "../infrastructure/repository"; export const value = save;',
      "entries/infrastructure/repository.ts": "export const save = () => true;",
    });

    const violations = await checkModuleBoundaries(root);

    expect(violations).toEqual([
      expect.objectContaining({
        importPath: "../infrastructure/repository",
        reason: "domain cannot depend on infrastructure.",
      }),
    ]);
  });

  it("rejects access to another module's private implementation", async () => {
    const root = await createModules({
      "entries/application/use-case.ts":
        'import { repository } from "@/modules/tournaments/infrastructure/repository"; export const value = repository;',
      "tournaments/infrastructure/repository.ts":
        "export const repository = {};",
    });

    const violations = await checkModuleBoundaries(root);

    expect(violations).toEqual([
      expect.objectContaining({
        importPath: "@/modules/tournaments/infrastructure/repository",
        reason: expect.stringContaining("Cross-module imports"),
      }),
    ]);
  });
});

async function createModules(files) {
  const root = await mkdtemp(path.join(os.tmpdir(), "maria-tennis-modules-"));
  temporaryRoots.push(root);

  for (const [relativePath, source] of Object.entries(files)) {
    const filePath = path.join(root, relativePath);
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, source, "utf8");
  }

  return root;
}
