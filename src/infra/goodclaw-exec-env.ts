/** Process env key that marks child commands as launched by the GoodClaw CLI. */
export const GOODCLAW_CLI_ENV_VAR = "GOODCLAW_CLI";

/** Stable marker value used for GoodClaw-launched subprocess detection. */
const GOODCLAW_CLI_ENV_VALUE = "1";

/** Returns a cloned env object with the GoodClaw CLI marker set. */
export function markGoodClawExecEnv<T extends Record<string, string | undefined>>(
  /** Source environment to clone before adding the subprocess marker. */
  env: T,
): T {
  return {
    ...env,
    [GOODCLAW_CLI_ENV_VAR]: GOODCLAW_CLI_ENV_VALUE,
  };
}

/** Mutates an existing process env object so current-process children inherit the marker. */
export function ensureGoodClawExecMarkerOnProcess(
  /** Process env object to mutate; defaults to the current process environment. */
  env: NodeJS.ProcessEnv = process.env,
): NodeJS.ProcessEnv {
  env[GOODCLAW_CLI_ENV_VAR] = GOODCLAW_CLI_ENV_VALUE;
  return env;
}
