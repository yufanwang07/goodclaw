// Covers plugin peer linking for development installs.
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  auditGoodClawPeerDependenciesInManagedNpmRoot,
  linkGoodClawPeerDependencies,
  reconcileRegisteredGoodClawHostLinks,
  relinkGoodClawPeerDependenciesInManagedNpmRoot,
} from "./plugin-peer-link.js";
import { cleanupTrackedTempDirs, makeTrackedTempDir } from "./test-helpers/fs-fixtures.js";

const tempDirs: string[] = [];

afterEach(() => {
  cleanupTrackedTempDirs(tempDirs);
});

function makeTempDir() {
  return makeTrackedTempDir("goodclaw-plugin-peer-link", tempDirs);
}

describe("plugin peer links", () => {
  it("relinks goodclaw peers in the managed npm root", async () => {
    const npmRoot = makeTempDir();
    const packageDir = path.join(npmRoot, "node_modules", "peer-plugin");
    fs.mkdirSync(packageDir, { recursive: true });
    fs.writeFileSync(
      path.join(packageDir, "package.json"),
      JSON.stringify({
        name: "peer-plugin",
        version: "1.0.0",
        peerDependencies: {
          goodclaw: ">=2026.0.0",
        },
      }),
      "utf8",
    );

    const messages: string[] = [];
    const result = await relinkGoodClawPeerDependenciesInManagedNpmRoot({
      npmRoot,
      logger: {
        info: (message) => messages.push(message),
        warn: (message) => messages.push(message),
      },
    });

    const linkPath = path.join(packageDir, "node_modules", "goodclaw");
    expect(result).toEqual({ checked: 1, attempted: 1, repaired: 1, skipped: 0 });
    expect(fs.lstatSync(linkPath).isSymbolicLink()).toBe(true);
    expect(fs.realpathSync(linkPath)).toBe(fs.realpathSync(process.cwd()));
    expect(messages.join("\n")).toContain('Linked peerDependency "goodclaw"');
  });

  it("relinks goodclaw runtime dependencies in the managed npm root", async () => {
    const npmRoot = makeTempDir();
    const packageDir = path.join(npmRoot, "node_modules", "runtime-plugin");
    fs.mkdirSync(packageDir, { recursive: true });
    fs.writeFileSync(
      path.join(packageDir, "package.json"),
      JSON.stringify({
        name: "runtime-plugin",
        version: "1.0.0",
        dependencies: {
          goodclaw: "2026.7.1",
        },
      }),
      "utf8",
    );

    const result = await relinkGoodClawPeerDependenciesInManagedNpmRoot({
      npmRoot,
      logger: {},
    });

    const linkPath = path.join(packageDir, "node_modules", "goodclaw");
    expect(result).toEqual({ checked: 1, attempted: 1, repaired: 1, skipped: 0 });
    expect(fs.lstatSync(linkPath).isSymbolicLink()).toBe(true);
    expect(fs.realpathSync(linkPath)).toBe(fs.realpathSync(process.cwd()));
  });

  it("reports one unreadable package and continues repairing its sibling", async () => {
    const npmRoot = makeTempDir();
    const unreadableDir = path.join(npmRoot, "node_modules", "bad-plugin");
    const peerDir = path.join(npmRoot, "node_modules", "peer-plugin");
    fs.mkdirSync(unreadableDir, { recursive: true });
    fs.mkdirSync(peerDir, { recursive: true });
    fs.writeFileSync(path.join(unreadableDir, "package.json"), "{", "utf8");
    fs.writeFileSync(
      path.join(peerDir, "package.json"),
      JSON.stringify({
        name: "peer-plugin",
        peerDependencies: { goodclaw: ">=2026.0.0" },
      }),
      "utf8",
    );
    const failures: Array<{ error: unknown; packageDir: string }> = [];

    const result = await relinkGoodClawPeerDependenciesInManagedNpmRoot({
      npmRoot,
      logger: {},
      onPackageReadError: (error, packageDir) => failures.push({ error, packageDir }),
    });

    expect(result).toEqual({ checked: 1, attempted: 1, repaired: 1, skipped: 1 });
    expect(failures).toHaveLength(1);
    expect(failures[0]?.packageDir).toBe(unreadableDir);
    expect(failures[0]?.error).toBeInstanceOf(SyntaxError);
    expect(fs.lstatSync(path.join(peerDir, "node_modules", "goodclaw")).isSymbolicLink()).toBe(
      true,
    );
  });

  it("reports one unreadable package and continues auditing its sibling", async () => {
    const npmRoot = makeTempDir();
    const unreadableDir = path.join(npmRoot, "node_modules", "bad-plugin");
    const peerDir = path.join(npmRoot, "node_modules", "peer-plugin");
    fs.mkdirSync(unreadableDir, { recursive: true });
    fs.mkdirSync(peerDir, { recursive: true });
    fs.writeFileSync(path.join(unreadableDir, "package.json"), "{", "utf8");
    fs.writeFileSync(
      path.join(peerDir, "package.json"),
      JSON.stringify({
        name: "peer-plugin",
        peerDependencies: { goodclaw: ">=2026.0.0" },
      }),
      "utf8",
    );
    const failures: Array<{ error: unknown; packageDir: string }> = [];

    const result = await auditGoodClawPeerDependenciesInManagedNpmRoot({
      npmRoot,
      onPackageReadError: (error, packageDir) => failures.push({ error, packageDir }),
    });

    expect(result.checked).toBe(1);
    expect(result.broken).toBe(1);
    expect(result.issues[0]?.packageName).toBe("peer-plugin");
    expect(failures).toHaveLength(1);
    expect(failures[0]?.packageDir).toBe(unreadableDir);
  });

  it("audits missing managed npm goodclaw peer links without relinking", async () => {
    const npmRoot = makeTempDir();
    const packageDir = path.join(npmRoot, "node_modules", "peer-plugin");
    fs.mkdirSync(packageDir, { recursive: true });
    fs.writeFileSync(
      path.join(packageDir, "package.json"),
      JSON.stringify({
        name: "peer-plugin",
        version: "1.0.0",
        peerDependencies: {
          goodclaw: ">=2026.0.0",
        },
      }),
      "utf8",
    );

    const result = await auditGoodClawPeerDependenciesInManagedNpmRoot({ npmRoot });

    const linkPath = path.join(packageDir, "node_modules", "goodclaw");
    expect(result.checked).toBe(1);
    expect(result.broken).toBe(1);
    expect(result.issues[0]?.packageName).toBe("peer-plugin");
    expect(result.issues[0]?.reason).toContain(linkPath);
    expect(fs.existsSync(linkPath)).toBe(false);
  });

  it.runIf(process.platform !== "win32")(
    "does not follow a package-local node_modules symlink while linking goodclaw peers",
    async () => {
      const root = makeTempDir();
      const packageDir = path.join(root, "peer-plugin");
      const outsideDir = path.join(root, "outside-node-modules");
      fs.mkdirSync(packageDir, { recursive: true });
      fs.mkdirSync(outsideDir, { recursive: true });
      fs.symlinkSync(outsideDir, path.join(packageDir, "node_modules"), "dir");

      const warnings: string[] = [];
      const result = await linkGoodClawPeerDependencies({
        installedDir: packageDir,
        peerDependencies: {
          goodclaw: ">=2026.0.0",
        },
        logger: {
          warn: (message) => warnings.push(message),
        },
      });

      expect(result).toEqual({ repaired: 0, skipped: 1 });
      expect(fs.existsSync(path.join(outsideDir, "goodclaw"))).toBe(false);
      expect(warnings.join("\n")).toContain("is not a real directory");
    },
  );

  it("replaces an existing real goodclaw package directory", async () => {
    const root = makeTempDir();
    const packageDir = path.join(root, "peer-plugin");
    const existingGoodClawDir = path.join(packageDir, "node_modules", "goodclaw");
    fs.mkdirSync(existingGoodClawDir, { recursive: true });
    fs.writeFileSync(path.join(existingGoodClawDir, "package.json"), '{"name":"goodclaw"}', "utf8");

    const messages: string[] = [];
    const result = await linkGoodClawPeerDependencies({
      installedDir: packageDir,
      peerDependencies: {
        goodclaw: ">=2026.0.0",
      },
      logger: {
        info: (message) => messages.push(message),
      },
    });

    expect(result).toEqual({ repaired: 1, skipped: 0 });
    expect(fs.lstatSync(existingGoodClawDir).isSymbolicLink()).toBe(true);
    expect(fs.realpathSync(existingGoodClawDir)).toBe(fs.realpathSync(process.cwd()));
    expect(messages.join("\n")).toContain('Linked peerDependency "goodclaw"');
  });

  it("does not delete an unrelated existing package directory", async () => {
    const root = makeTempDir();
    const packageDir = path.join(root, "peer-plugin");
    const existingGoodClawDir = path.join(packageDir, "node_modules", "goodclaw");
    fs.mkdirSync(existingGoodClawDir, { recursive: true });
    fs.writeFileSync(
      path.join(existingGoodClawDir, "package.json"),
      '{"name":"not-goodclaw"}',
      "utf8",
    );

    const warnings: string[] = [];
    const result = await linkGoodClawPeerDependencies({
      installedDir: packageDir,
      peerDependencies: {
        goodclaw: ">=2026.0.0",
      },
      logger: {
        warn: (message) => warnings.push(message),
      },
    });

    expect(result).toEqual({ repaired: 0, skipped: 1 });
    expect(fs.existsSync(path.join(existingGoodClawDir, "package.json"))).toBe(true);
    expect(warnings.join("\n")).toContain("already exists and is not a symlink");
  });

  it.runIf(process.platform !== "win32")(
    "does not follow a registered plugin manifest symlink outside its package root",
    async () => {
      const root = makeTempDir();
      const extensionsDir = path.join(root, "extensions");
      const packageDir = path.join(extensionsDir, "email");
      const staleHostDir = path.join(packageDir, "node_modules", "goodclaw");
      const outsideManifest = path.join(root, "outside-package.json");
      fs.mkdirSync(staleHostDir, { recursive: true });
      fs.writeFileSync(
        outsideManifest,
        JSON.stringify({ name: "email", peerDependencies: { goodclaw: "*" } }),
      );
      fs.symlinkSync(outsideManifest, path.join(packageDir, "package.json"), "file");
      fs.writeFileSync(path.join(staleHostDir, "package.json"), '{"name":"goodclaw"}');
      const failures: Array<{ error: unknown; packageDir: string }> = [];

      const result = await reconcileRegisteredGoodClawHostLinks({
        extensionsDir,
        installRecords: { email: { source: "npm", installPath: packageDir } },
        mode: "repair",
        onPackageReadError: (error, failedPackageDir) => {
          failures.push({ error, packageDir: failedPackageDir });
        },
      });

      expect(result.repaired).toBe(0);
      expect(result.skipped).toBe(1);
      expect(failures[0]?.packageDir).toBe(packageDir);
      expect(fs.lstatSync(staleHostDir).isDirectory()).toBe(true);
    },
  );

  it.runIf(process.platform !== "win32")(
    "repairs a registered npm plugin when the operator-owned extensions root is a symlink",
    async () => {
      const root = makeTempDir();
      const realExtensionsDir = path.join(root, "real-extensions");
      const extensionsDir = path.join(root, "extensions");
      fs.mkdirSync(realExtensionsDir, { recursive: true });
      fs.symlinkSync(realExtensionsDir, extensionsDir, "dir");
      const packageDir = path.join(extensionsDir, "email");
      const staleHostDir = path.join(packageDir, "node_modules", "goodclaw");
      fs.mkdirSync(staleHostDir, { recursive: true });
      fs.writeFileSync(
        path.join(packageDir, "package.json"),
        JSON.stringify({ name: "email", dependencies: { goodclaw: "2026.7.1" } }),
      );
      fs.writeFileSync(path.join(staleHostDir, "package.json"), '{"name":"goodclaw"}');

      const result = await reconcileRegisteredGoodClawHostLinks({
        extensionsDir,
        installRecords: { email: { source: "npm", installPath: packageDir } },
        mode: "repair",
      });

      expect(result.repaired).toBe(1);
      expect(fs.lstatSync(staleHostDir).isSymbolicLink()).toBe(true);
      expect(fs.realpathSync(staleHostDir)).toBe(fs.realpathSync(process.cwd()));
    },
  );

  it.runIf(process.platform !== "win32")(
    "does not follow a registered plugin node_modules symlink outside its package root",
    async () => {
      const root = makeTempDir();
      const extensionsDir = path.join(root, "extensions");
      const packageDir = path.join(extensionsDir, "email");
      const outsideModules = path.join(root, "outside-node-modules");
      const outsideHost = path.join(outsideModules, "goodclaw");
      fs.mkdirSync(packageDir, { recursive: true });
      fs.mkdirSync(outsideHost, { recursive: true });
      fs.writeFileSync(
        path.join(packageDir, "package.json"),
        JSON.stringify({ name: "email", peerDependencies: { goodclaw: "*" } }),
      );
      fs.writeFileSync(path.join(outsideHost, "package.json"), '{"name":"goodclaw"}');
      fs.symlinkSync(outsideModules, path.join(packageDir, "node_modules"), "dir");
      const warnings: string[] = [];

      const result = await reconcileRegisteredGoodClawHostLinks({
        extensionsDir,
        installRecords: { email: { source: "npm", installPath: packageDir } },
        mode: "repair",
        logger: { warn: (message) => warnings.push(message) },
      });

      expect(result.repaired).toBe(0);
      expect(result.skipped).toBe(1);
      expect(fs.lstatSync(outsideHost).isDirectory()).toBe(true);
      expect(warnings.join("\n")).toContain("is not a real directory");
    },
  );
});
