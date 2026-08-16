// Read-only device pairing snapshots avoid joining the shared-state writer lifecycle.
import { withExistingGoodClawStateDatabaseReadOnly } from "../state/goodclaw-state-db-readonly.js";
import {
  readDevicePairingStoreStateFromDatabase,
  type DevicePairingStoreState,
} from "./device-pairing-store.js";

/** Load pairing state without creating or migrating the shared state database. */
export function loadDevicePairingStoreStateReadOnly(baseDir?: string): DevicePairingStoreState {
  const options = baseDir ? { env: { ...process.env, GOODCLAW_STATE_DIR: baseDir } } : {};
  return (
    withExistingGoodClawStateDatabaseReadOnly(
      ({ db }) => readDevicePairingStoreStateFromDatabase(db),
      options,
    ) ?? { pendingById: {}, pairedByDeviceId: {} }
  );
}
