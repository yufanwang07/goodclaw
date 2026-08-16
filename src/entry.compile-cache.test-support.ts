import type { ChildProcess } from "node:child_process";
import type { RespawnChildRuntime } from "./process/respawn-child-runner.js";
import "./entry.compile-cache.js";

type CompileCacheParams = {
  env?: NodeJS.ProcessEnv;
  installRoot: string;
};

type CompileCacheRespawnPlan = {
  command: string;
  args: string[];
  env: NodeJS.ProcessEnv;
  detachForProcessTree: boolean;
};

type CompileCacheTestApi = {
  buildGoodClawCompileCacheRespawnPlan(params: {
    currentFile: string;
    env?: NodeJS.ProcessEnv;
    execArgv?: string[];
    execPath?: string;
    installRoot: string;
    argv?: string[];
    compileCacheDir?: string;
    platform?: NodeJS.Platform;
  }): CompileCacheRespawnPlan | undefined;
  isSourceCheckoutInstallRoot(installRoot: string): boolean;
  resolveGoodClawCompileCacheDirectory(params: {
    env?: NodeJS.ProcessEnv;
    installRoot: string;
  }): string;
  runGoodClawCompileCacheRespawnPlan(
    plan: CompileCacheRespawnPlan,
    runtime?: RespawnChildRuntime & { writeError(message: string): void },
  ): ChildProcess;
  shouldEnableGoodClawCompileCache(params: CompileCacheParams): boolean;
};

function getTestApi(): CompileCacheTestApi {
  return (globalThis as Record<PropertyKey, unknown>)[
    Symbol.for("goodclaw.entryCompileCacheTestApi")
  ] as CompileCacheTestApi;
}

export function buildGoodClawCompileCacheRespawnPlan(
  params: Parameters<CompileCacheTestApi["buildGoodClawCompileCacheRespawnPlan"]>[0],
): CompileCacheRespawnPlan | undefined {
  return getTestApi().buildGoodClawCompileCacheRespawnPlan(params);
}

export function isSourceCheckoutInstallRoot(installRoot: string): boolean {
  return getTestApi().isSourceCheckoutInstallRoot(installRoot);
}

export function resolveGoodClawCompileCacheDirectory(
  params: Parameters<CompileCacheTestApi["resolveGoodClawCompileCacheDirectory"]>[0],
): string {
  return getTestApi().resolveGoodClawCompileCacheDirectory(params);
}

export function runGoodClawCompileCacheRespawnPlan(
  ...args: Parameters<CompileCacheTestApi["runGoodClawCompileCacheRespawnPlan"]>
): ChildProcess {
  return getTestApi().runGoodClawCompileCacheRespawnPlan(...args);
}

export function shouldEnableGoodClawCompileCache(params: CompileCacheParams): boolean {
  return getTestApi().shouldEnableGoodClawCompileCache(params);
}
