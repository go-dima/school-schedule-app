export type DeviceType = "mobile" | "desktop";

// The subset of `window` the detection reads, so tests can pass a plain
// object instead of stubbing the global.
export interface DeviceEnv {
  matchMedia?: (query: string) => { matches: boolean };
}

// A finger as the primary pointer and no hover: phones and tablets. Laptops
// and desktops (touchscreen or not) have a fine pointer or can hover.
const TOUCH_ONLY_QUERY = "(pointer: coarse) and (hover: none)";

export function detectDeviceType(env: DeviceEnv): DeviceType {
  return env.matchMedia?.(TOUCH_ONLY_QUERY).matches ? "mobile" : "desktop";
}

// Falls back to desktop if a browser API throws, so detection never blanks the app.
export function detectDeviceTypeSafely(env: DeviceEnv): DeviceType {
  try {
    return detectDeviceType(env);
  } catch {
    return "desktop";
  }
}
