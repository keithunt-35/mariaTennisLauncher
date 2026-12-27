#!/usr/bin/env node

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

const knownLayers = new Set([
  "domain",
  "application",
  "infrastructure",
  "presentation",
  "contracts",
]);

const allowedLayerDependencies = {
  domain: new Set(["domain"]),
  application: new Set(["domain", "application", "contracts"]),
  infrastructure: new Set([
    "domain",
    "application",
    "infrastructure",
    "contracts",
  ]),
  presentation: new Set(["domain", "application", "presentation", "contracts"]),
  contracts: new Set(["domain", "contracts"]),
};

const prohibitedDomainPackages = [
  "next",
  "react",
  "next-auth",
  "server-only",
  "client-only",
  "@prisma/",
  "@auth/",
  "node:",
];

export async function checkModuleBoundaries(
  modulesRoot = path.resolve(process.cwd(), "src/modules"),
) {
  const files = await collectSourceFiles(modulesRoot);
  const violations = [];

  for (const file of files) {
    const sourceLocation = classifyModuleFile(file, modulesRoot);

    if (sourceLocation === null) {
      violations.push({
        file: path.relative(process.cwd(), file),
        importPath: "",
        reason:
          "Module source files must live in domain, application, infrastructure, presentation, or contracts.",
      });
      continue;
    }

    const sourceText = await readFile(file, "utf8");
    const sourceFile = ts.createSourceFile(
      file,
      sourceText,
      ts.ScriptTarget.Latest,
      true,
      file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
    );

    for (const importPath of collectImports(sourceFile)) {
      const targetLocation = resolveModuleImport(importPath, file, modulesRoot);

      if (targetLocation === null) {
        if (
          sourceLocation.layer === "domain" &&
          prohibitedDomainPackages.some(
            (packageName) =>
              importPath === packageName || importPath.startsWith(packageName),
          )
        ) {
          violations.push({
            file: path.relative(process.cwd(), file),
            importPath,
            reason: "Domain code cannot depend on frameworks or runtime APIs.",
          });
        }
        continue;
      }

      if (
        sourceLocation.moduleName !== targetLocation.moduleName &&
        (sourceLocation.layer === "domain" || !targetLocation.isContract)
      ) {
        violations.push({
          file: path.relative(process.cwd(), file),
          importPath,
          reason:
            "Cross-module imports must target the other module's public contracts, and domain code cannot import another module.",
        });
        continue;
      }

      if (
        !allowedLayerDependencies[sourceLocation.layer].has(
          targetLocation.layer,
        )
      ) {
        violations.push({
          file: path.relative(process.cwd(), file),
          importPath,
          reason: `${sourceLocation.layer} cannot depend on ${targetLocation.layer}.`,
        });
      }
    }
  }

  return violations;
}

async function collectSourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...(await collectSourceFiles(entryPath)));
      continue;
    }

    if (
      /\.(?:ts|tsx)$/.test(entry.name) &&
      !/\.(?:test|spec)\.(?:ts|tsx)$/.test(entry.name) &&
      !entry.name.endsWith(".d.ts")
    ) {
      files.push(entryPath);
    }
  }

  return files;
}

function collectImports(sourceFile) {
  const imports = [];

  function visit(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier !== undefined &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      imports.push(node.moduleSpecifier.text);
    }

    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length === 1 &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      imports.push(node.arguments[0].text);
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return imports;
}

function resolveModuleImport(importPath, sourceFile, modulesRoot) {
  if (importPath.startsWith("@/modules/")) {
    return classifyRelativePath(importPath.slice("@/modules/".length));
  }

  if (!importPath.startsWith(".")) {
    return null;
  }

  const targetPath = path.resolve(path.dirname(sourceFile), importPath);
  const relativeTarget = path.relative(modulesRoot, targetPath);

  if (relativeTarget.startsWith("..") || path.isAbsolute(relativeTarget)) {
    return null;
  }

  return classifyRelativePath(relativeTarget);
}

function classifyModuleFile(file, modulesRoot) {
  return classifyRelativePath(path.relative(modulesRoot, file));
}

function classifyRelativePath(relativePath) {
  const [moduleName, layer, ...remainingSegments] = relativePath.split(/[\\/]/);

  if (
    moduleName === undefined ||
    moduleName.length === 0 ||
    layer === undefined ||
    !knownLayers.has(layer)
  ) {
    return null;
  }

  return {
    moduleName,
    layer,
    isContract:
      layer === "contracts" ||
      (layer === "application" && remainingSegments[0] === "contracts"),
  };
}

async function runCli() {
  const modulesRoot = path.resolve(
    process.cwd(),
    process.argv[2] ?? "src/modules",
  );
  const violations = await checkModuleBoundaries(modulesRoot);

  if (violations.length === 0) {
    process.stdout.write("Module boundaries are valid.\n");
    return;
  }

  for (const violation of violations) {
    process.stderr.write(
      `${violation.file}: ${violation.importPath || "<file location>"} - ${violation.reason}\n`,
    );
  }

  process.exitCode = 1;
}

const isCli =
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCli) {
  await runCli();
}
