// Formats GoodClaw CLI command snippets for chat-facing command responses.
import { resolveCurrentGoodClawCliInvocation } from "../../infra/goodclaw-cli-invocation.js";

const TEST_RUNNER_ENV_PREFIXES = ["VITEST_", "GOODCLAW_VITEST_"];

function quoteShellArg(value: string): string {
  if (process.platform === "win32") {
    return `'${value.replaceAll("'", "''")}'`;
  }
  return `'${value.replaceAll("'", "'\\''")}'`;
}

/** Reconstructs the current GoodClaw CLI invocation with extra args. */
export function buildCurrentGoodClawCliArgv(args: string[]): string[] {
  const invocation = resolveCurrentGoodClawCliInvocation(args);
  return [invocation.command, ...invocation.args];
}

/** Clears test-runner env inherited by harness-hosted gateways before spawning the CLI. */
export function buildCurrentGoodClawCliExecEnv(
  env: NodeJS.ProcessEnv = process.env,
): Record<string, string> | undefined {
  const overrides: Record<string, string> = {};
  for (const key of Object.keys(env)) {
    if (key === "VITEST" || TEST_RUNNER_ENV_PREFIXES.some((prefix) => key.startsWith(prefix))) {
      overrides[key] = "";
    }
  }
  return Object.keys(overrides).length > 0 ? overrides : undefined;
}

/** Builds a shell-quoted command string for rerunning the current GoodClaw CLI. */
export function buildCurrentGoodClawCliCommand(args: string[]): string {
  return buildCurrentGoodClawCliArgv(args).map(quoteShellArg).join(" ");
}
