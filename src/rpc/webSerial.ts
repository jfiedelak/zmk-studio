import type { RpcTransport } from "@zmkfirmware/zmk-studio-ts-client/transport/index";

const STORAGE_KEY = "zmkStudioRememberedUsb";

function readMap(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function getPortKey(port: SerialPort): string {
  const info = port.getInfo();
  const vid = info.usbVendorId?.toString(16).padStart(4, "0") || "0000";
  const pid = info.usbProductId?.toString(16).padStart(4, "0") || "0000";
  return `${vid}:${pid}`;
}

export function getRememberedPortName(label: string): string | undefined {
  return readMap()[label];
}

export function rememberPortName(label: string, name: string): void {
  if (!label || !name) return;
  try {
    const map = readMap();
    map[label] = name;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function forgetRememberedPortName(label: string): void {
  try {
    const map = readMap();
    if (label in map) {
      delete map[label];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    }
  } catch {
    // ignore storage errors
  }
}

export async function forgetSerialPort(
  port: SerialPort,
  label?: string
): Promise<void> {
  if (label) {
    forgetRememberedPortName(label);
  }
  const forgetFn = (port as SerialPort & { forget?: () => Promise<void> })
    .forget;
  if (typeof forgetFn === "function") {
    await forgetFn.call(port);
  }
}

export async function openSerialPort(
  port: SerialPort,
  customLabel?: string
): Promise<RpcTransport> {
  const abortController = new AbortController();
  await port.open({ baudRate: 12500 }).catch((e) => {
    if (e instanceof DOMException && e.name === "NetworkError") {
      throw new Error(
        "Failed to open the serial port. Check device permissions and verify it is not in use by another tab or process."
      );
    }
    throw e;
  });

  const info = port.getInfo();
  const baseLabel =
    (info.usbVendorId?.toLocaleString() || "") +
    ":" +
    (info.usbProductId?.toLocaleString() || "");
  const label = customLabel || baseLabel;
  const sig = abortController.signal;
  const abortCb = async () => {
    sig.removeEventListener("abort", abortCb);
    try {
      await port.writable?.close();
    } catch {
      // already closed
    }
    try {
      await port.readable?.cancel();
    } catch {
      // already cancelled
    }
    try {
      await port.close();
    } catch {
      // already closed
    }
  };
  sig.addEventListener("abort", abortCb);

  return {
    label,
    abortController,
    readable: port.readable!,
    writable: port.writable!,
  };
}
