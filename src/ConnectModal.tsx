import { useCallback, useEffect, useMemo, useState } from "react";

import type { RpcTransport } from "@zmkfirmware/zmk-studio-ts-client/transport/index";
import { UserCancelledError } from "@zmkfirmware/zmk-studio-ts-client/transport/errors";
import type { AvailableDevice } from "./tauri/index";
import { Bluetooth, RefreshCw, Trash2, Usb } from "lucide-react";
import { Key, ListBox, ListBoxItem, Selection } from "react-aria-components";
import { useModalRef } from "./misc/useModalRef";
import { ExternalLink } from "./misc/ExternalLink";
import { GenericModal } from "./GenericModal";
import {
  forgetSerialPort,
  getPortKey,
  getRememberedPortName,
  openSerialPort,
} from "./rpc/webSerial";

export type TransportFactory = {
  label: string;
  isWireless?: boolean;
  connect?: () => Promise<RpcTransport>;
  pick_and_connect?: {
    list: () => Promise<Array<AvailableDevice>>;
    connect: (dev: AvailableDevice) => Promise<RpcTransport>;
  };
};

export interface ConnectModalProps {
  open?: boolean;
  transports: TransportFactory[];
  onTransportCreated: (t: RpcTransport) => void;
  onOpenKeyTester?: () => void;
}

function deviceList(
  open: boolean,
  transports: TransportFactory[],
  onTransportCreated: (t: RpcTransport) => void
) {
  const [devices, setDevices] = useState<
    Array<[TransportFactory, AvailableDevice]>
  >([]);
  const [selectedDev, setSelectedDev] = useState(new Set<Key>());
  const [refreshing, setRefreshing] = useState(false);

  async function LoadEm() {
    setRefreshing(true);
    let entries: Array<[TransportFactory, AvailableDevice]> = [];
    for (const t of transports.filter((t) => t.pick_and_connect)) {
      const devices = await t.pick_and_connect?.list();
      if (!devices) {
        continue;
      }

      entries.push(
        ...devices.map<[TransportFactory, AvailableDevice]>((d) => {
          return [t, d];
        })
      );
    }

    setDevices(entries);
    setRefreshing(false);
  }

  useEffect(() => {
    setSelectedDev(new Set());
    setDevices([]);

    LoadEm();
  }, [transports, open, setDevices]);

  const onRefresh = useCallback(() => {
    setSelectedDev(new Set());
    setDevices([]);

    LoadEm();
  }, [setDevices]);

  const onSelect = useCallback(
    async (keys: Selection) => {
      if (keys === "all") {
        return;
      }
      const dev = devices.find(([_t, d]) => keys.has(d.id));
      if (dev) {
        dev[0]
          .pick_and_connect!.connect(dev[1])
          .then(onTransportCreated)
          .catch((e) => alert(e));
      }
    },
    [devices, onTransportCreated]
  );

  return (
    <div>
      <div className="grid grid-cols-[1fr_auto]">
        <label>Select A Device:</label>
        <button
          className="p-1 rounded hover:bg-base-300 disabled:bg-base-100 disabled:opacity-75"
          disabled={refreshing}
          onClick={onRefresh}
        >
          <RefreshCw
            className={`size-5 transition-transform ${
              refreshing ? "animate-spin" : ""
            }`}
          />
        </button>
      </div>
      <ListBox
        aria-label="Device"
        items={devices}
        onSelectionChange={onSelect}
        selectionMode="single"
        selectedKeys={selectedDev}
        className="flex flex-col gap-1 pt-1"
      >
        {([t, d]) => (
          <ListBoxItem
            className="grid grid-cols-[1em_1fr] rounded hover:bg-base-300 cursor-pointer px-1"
            id={d.id}
            aria-label={d.label}
          >
            {t.isWireless && (
              <Bluetooth className="w-4 justify-center content-center h-full" />
            )}
            <span className="col-start-2">{d.label}</span>
          </ListBoxItem>
        )}
      </ListBox>
    </div>
  );
}

function simpleDevicePicker(
  transports: TransportFactory[],
  onTransportCreated: (t: RpcTransport) => void
) {
  const [availableDevices, setAvailableDevices] = useState<
    AvailableDevice[] | undefined
  >(undefined);
  const [selectedTransport, setSelectedTransport] = useState<
    TransportFactory | undefined
  >(undefined);

  useEffect(() => {
    if (!selectedTransport) {
      setAvailableDevices(undefined);
      return;
    }

    let ignore = false;

    if (selectedTransport.connect) {
      async function connectTransport() {
        try {
          const transport = await selectedTransport?.connect?.();

          if (!ignore) {
            if (transport) {
              onTransportCreated(transport);
            }
            setSelectedTransport(undefined);
          }
        } catch (e) {
          if (!ignore) {
            console.error(e);
            if (e instanceof Error && !(e instanceof UserCancelledError)) {
              alert(e.message);
            }
            setSelectedTransport(undefined);
          }
        }
      }

      connectTransport();
    } else {
      async function loadAvailableDevices() {
        const devices = await selectedTransport?.pick_and_connect?.list();

        if (!ignore) {
          setAvailableDevices(devices);
        }
      }

      loadAvailableDevices();
    }

    return () => {
      ignore = true;
    };
  }, [selectedTransport]);

  const [rememberedPorts, setRememberedPorts] = useState<
    Array<{ port: SerialPort; key: string; storageLabel: string; name: string }>
  >([]);

  const loadRememberedPorts = useCallback(async () => {
    if (!navigator.serial?.getPorts) return;
    try {
      const ports = await navigator.serial.getPorts();
      const countByKey = new Map<string, number>();
      for (const port of ports) {
        const key = getPortKey(port);
        countByKey.set(key, (countByKey.get(key) || 0) + 1);
      }

      const idxByKey = new Map<string, number>();
      const mapped = ports.map((port) => {
        const info = port.getInfo();
        const decimalBase =
          (info.usbVendorId?.toLocaleString() || "") +
          ":" +
          (info.usbProductId?.toLocaleString() || "");
        const key = getPortKey(port);
        const portNum = (idxByKey.get(key) || 0) + 1;
        idxByKey.set(key, portNum);
        const totalForKey = countByKey.get(key) || 1;
        const storageLabel = `${decimalBase}#${portNum}`;
        const remembered = getRememberedPortName(storageLabel);
        const suffix = totalForKey > 1 ? ` · Port ${portNum}` : "";
        let name: string;
        if (remembered === "__NO_RPC__") {
          name = `USB Serial (${key})${suffix} · Debug / No RPC`;
        } else if (remembered) {
          name = `${remembered} (${key})${suffix} · ZMK Studio`;
        } else {
          name = `USB Serial (${key})${suffix}`;
        }
        return {
          port,
          key,
          storageLabel,
          name,
        };
      });
      setRememberedPorts(mapped);
    } catch {
      // ignore getPorts errors
    }
  }, []);

  useEffect(() => {
    loadRememberedPorts();
  }, [selectedTransport, loadRememberedPorts]);

  let connections = transports.map((t) => (
    <li key={t.label} className="list-none">
      <button
        className="bg-base-300 hover:bg-primary hover:text-primary-content rounded px-2 py-1"
        type="button"
        onClick={async () => setSelectedTransport(t)}
      >
        {t.label}
      </button>
    </li>
  ));
  return (
    <div className="flex flex-col gap-3">
      {rememberedPorts.length > 0 && (
        <div>
          <p className="text-[12px] opacity-75 mb-1">Remembered USB Devices:</p>
          <p className="text-[10px] opacity-55 mb-1.5">
            Ports are auto-labeled after connecting (ZMK Studio vs. Debug / No
            RPC). Use the trash icon to forget a port.
          </p>
          <ul className="flex flex-col gap-1">
            {rememberedPorts.map((entry) => (
              <li
                key={entry.storageLabel}
                className="list-none flex items-center gap-1"
              >
                <button
                  type="button"
                  className="flex-1 flex items-center gap-2 px-2 py-1.5 rounded bg-base-200 hover:bg-primary hover:text-primary-content transition-colors text-left text-[12px]"
                  onClick={async () => {
                    try {
                      const transport = await openSerialPort(
                        entry.port,
                        entry.storageLabel
                      );
                      onTransportCreated(transport);
                    } catch (e) {
                      console.error(e);
                      if (e instanceof Error) {
                        alert(e.message);
                      }
                    }
                  }}
                >
                  <Usb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{entry.name}</span>
                </button>
                <button
                  type="button"
                  title="Forget this USB port"
                  aria-label={`Forget ${entry.name}`}
                  className="p-1.5 rounded bg-base-200 hover:bg-red-500/20 hover:text-red-500 transition-colors shrink-0"
                  onClick={async () => {
                    try {
                      await forgetSerialPort(entry.port, entry.storageLabel);
                    } catch (e) {
                      console.error("Failed to forget serial port", e);
                    }
                    await loadRememberedPorts();
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <p className="text-[12px] opacity-75">Select a connection type.</p>
        <ul className="flex gap-2 pt-2">{connections}</ul>
      </div>
      {selectedTransport && availableDevices && (
        <ul>
          {availableDevices.map((d) => (
            <li
              key={d.id}
              className="m-1 p-1"
              onClick={async () => {
                onTransportCreated(
                  await selectedTransport!.pick_and_connect!.connect(d)
                );
                setSelectedTransport(undefined);
              }}
            >
              {d.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function noTransportsOptionsPrompt() {
  return (
    <div className="m-4 flex flex-col gap-2">
      <p>
        Your browser is not supported. ZMK Studio uses either{" "}
        <ExternalLink href="https://caniuse.com/web-serial">
          Web Serial
        </ExternalLink>{" "}
        or{" "}
        <ExternalLink href="https://caniuse.com/web-bluetooth">
          Web Bluetooth
        </ExternalLink>{" "}
        (Linux only) to connect to ZMK devices.
      </p>

      <div>
        <p>To use ZMK Studio, either:</p>
        <ul className="list-disc list-inside">
          <li>
            Use a browser that supports the above web technologies, e.g.
            Chrome/Edge, or
          </li>
          <li>
            Download our{" "}
            <ExternalLink href="./download.html">
              cross platform application
            </ExternalLink>
            .
          </li>
        </ul>
      </div>
    </div>
  );
}

function connectOptions(
  transports: TransportFactory[],
  onTransportCreated: (t: RpcTransport) => void,
  open?: boolean
) {
  const useSimplePicker = useMemo(
    () => transports.every((t) => !t.pick_and_connect),
    [transports]
  );

  return useSimplePicker
    ? simpleDevicePicker(transports, onTransportCreated)
    : deviceList(open || false, transports, onTransportCreated);
}

export const ConnectModal = ({
  open,
  transports,
  onTransportCreated,
  onOpenKeyTester,
}: ConnectModalProps) => {
  const dialog = useModalRef(open || false, false, false);

  const haveTransports = useMemo(() => transports.length > 0, [transports]);

  return (
    <GenericModal ref={dialog} className="max-w-xl">
      <h1 className="text-xl">Welcome to ZMK Studio</h1>
      {haveTransports
        ? connectOptions(transports, onTransportCreated, open)
        : noTransportsOptionsPrompt()}
      {onOpenKeyTester && (
        <div className="mt-3 pt-3 border-t border-base-300 flex justify-end">
          <button
            type="button"
            onClick={onOpenKeyTester}
            className="px-3 py-1.5 rounded text-[12px] font-medium bg-base-200 hover:bg-base-300 transition-colors"
          >
            Open Key Tester
          </button>
        </div>
      )}
    </GenericModal>
  );
};
