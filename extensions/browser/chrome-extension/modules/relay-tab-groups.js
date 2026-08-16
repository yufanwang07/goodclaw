import { GOODCLAW_TAB_GROUP_TITLE } from "./relay-core.js";

export async function findGoodClawGroups() {
  try {
    return await chrome.tabGroups.query({ title: GOODCLAW_TAB_GROUP_TITLE });
  } catch {
    return [];
  }
}

async function isGoodClawGroupId(groupId) {
  if (!Number.isInteger(groupId) || groupId < 0) {
    return false;
  }
  try {
    const group = await chrome.tabGroups.get(groupId);
    return group.title === GOODCLAW_TAB_GROUP_TITLE;
  } catch {
    return false;
  }
}

export async function isTabSelected(tab) {
  return await isGoodClawGroupId(tab?.groupId);
}
