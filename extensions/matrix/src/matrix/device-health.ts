// Matrix plugin module implements device health behavior.
export type MatrixManagedDeviceInfo = {
  deviceId: string;
  displayName: string | null;
  current: boolean;
};

type MatrixDeviceHealthSummary = {
  currentDeviceId: string | null;
  staleGoodClawDevices: MatrixManagedDeviceInfo[];
  currentGoodClawDevices: MatrixManagedDeviceInfo[];
};

const GOODCLAW_DEVICE_NAME_PREFIX = "GoodClaw ";

export function isGoodClawManagedMatrixDevice(displayName: string | null | undefined): boolean {
  return displayName?.startsWith(GOODCLAW_DEVICE_NAME_PREFIX) === true;
}

export function summarizeMatrixDeviceHealth(
  devices: MatrixManagedDeviceInfo[],
): MatrixDeviceHealthSummary {
  const currentDeviceId = devices.find((device) => device.current)?.deviceId ?? null;
  const goodClawDevices = devices.filter((device) =>
    isGoodClawManagedMatrixDevice(device.displayName),
  );
  return {
    currentDeviceId,
    staleGoodClawDevices: goodClawDevices.filter((device) => !device.current),
    currentGoodClawDevices: goodClawDevices.filter((device) => device.current),
  };
}
