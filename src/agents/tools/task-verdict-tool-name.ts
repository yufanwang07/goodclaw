/**
 * Canonical identity of the task verdict tool. Single source of truth for every
 * name-keyed consumer (catalog entries, factory descriptors, policy lists,
 * prompts); never spell the tool name as a string literal.
 *
 * Kept import-free so Control-UI-bundled modules can reference the name without
 * pulling the runtime graph into the ui build.
 */
export const TASK_VERDICT_TOOL_NAME = "task_verdict";
