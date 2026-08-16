// Declares extension points for agent session type augmentation.
export type GoodClawAgentSessionSkillSourceAugmentation = never;

declare module "goodclaw/plugin-sdk/agent-sessions" {
  interface Skill {
    // GoodClaw relies on the source identifier returned by skill loaders.
    source: string;
  }
}
