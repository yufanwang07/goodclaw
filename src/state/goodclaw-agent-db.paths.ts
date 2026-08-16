// Agent database path helpers resolve per-agent persisted database paths.
import path from "node:path";
import { normalizeAgentId } from "../routing/session-key.js";
import { resolveGoodClawStateSqliteDir } from "./goodclaw-state-db.paths.js";

/**
 * Path helpers for per-agent SQLite state.
 *
 * Agent databases live beside the shared state database root so each agent can
 * own private runtime tables while the shared registry can still discover them.
 */
/** Inputs for resolving one agent SQLite path or directory. */
type GoodClawAgentSqlitePathOptions = {
  agentId: string;
  env?: NodeJS.ProcessEnv;
  path?: string;
};

const INCOGNITO_AGENT_SQLITE_BASENAME = "incognito-goodclaw-agent.sqlite";

/** Resolve the SQLite file for one normalized agent id. */
export function resolveGoodClawAgentSqlitePath(options: GoodClawAgentSqlitePathOptions): string {
  const agentId = normalizeAgentId(options.agentId);
  return path.resolve(
    options.path ??
      path.join(
        path.dirname(resolveGoodClawStateSqliteDir(options.env ?? process.env)),
        "agents",
        agentId,
        "agent",
        "goodclaw-agent.sqlite",
      ),
  );
}

/** Resolve the lexical sentinel path that keys one agent's process-held incognito database. */
export function resolveIncognitoGoodClawAgentSqlitePath(
  options: Omit<GoodClawAgentSqlitePathOptions, "path">,
): string {
  return path.join(
    path.dirname(resolveGoodClawAgentSqlitePath(options)),
    INCOGNITO_AGENT_SQLITE_BASENAME,
  );
}

/** Identify the reserved incognito sentinel without touching its filesystem path. */
export function isIncognitoGoodClawAgentSqlitePath(
  pathname: string,
  options: Omit<GoodClawAgentSqlitePathOptions, "path">,
): boolean {
  return path.resolve(pathname) === resolveIncognitoGoodClawAgentSqlitePath(options);
}
