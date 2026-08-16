// Workspace default tests cover environment-variable precedence for the
// built-in agent workspace location.
import path from "node:path";
import { describe, expect, it } from "vitest";
import { withEnv } from "../test-utils/env.js";
import { resolveDefaultAgentWorkspaceDir } from "./workspace.js";

describe("DEFAULT_AGENT_WORKSPACE_DIR", () => {
  it("uses GOODCLAW_HOME when resolving the default workspace dir", () => {
    const home = path.join(path.sep, "srv", "goodclaw-home");

    const resolved = withEnv(
      {
        GOODCLAW_WORKSPACE_DIR: undefined,
        GOODCLAW_PROFILE: undefined,
        GOODCLAW_HOME: home,
        HOME: path.join(path.sep, "home", "other"),
      },
      () => resolveDefaultAgentWorkspaceDir(),
    );

    expect(resolved).toBe(path.join(path.resolve(home), ".goodclaw", "workspace"));
  });

  it("uses GOODCLAW_WORKSPACE_DIR before GOODCLAW_HOME", () => {
    const workspaceDir = path.join(path.sep, "srv", "goodclaw-workspace");

    const resolved = withEnv(
      {
        GOODCLAW_WORKSPACE_DIR: workspaceDir,
        GOODCLAW_HOME: path.join(path.sep, "srv", "goodclaw-home"),
      },
      () => resolveDefaultAgentWorkspaceDir(),
    );

    expect(resolved).toBe(path.resolve(workspaceDir));
  });
});
