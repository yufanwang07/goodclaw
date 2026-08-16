#!/usr/bin/env -S node --import tsx
// GoodClaw release ClawHub plan CLI emits release workflow routing as JSON.

import { pathToFileURL } from "node:url";
import {
  buildGoodClawReleaseClawHubPlan,
  parseGoodClawReleaseClawHubPlanArgs,
} from "./lib/goodclaw-release-clawhub-plan.ts";

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = parseGoodClawReleaseClawHubPlanArgs(process.argv.slice(2));
  const plan = await buildGoodClawReleaseClawHubPlan(args);
  console.log(JSON.stringify(plan, null, 2));
}
