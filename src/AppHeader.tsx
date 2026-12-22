import {
  Button,
  Menu,
  MenuItem,
  MenuTrigger,
  Popover,
} from "react-aria-components";
import { useConnectedDeviceData } from "./rpc/useConnectedDeviceData";
import { useSub } from "./usePubSub";
import { useContext, useEffect, useState } from "react";
import { useModalRef } from "./misc/useModalRef";
import { LockStateContext } from "./rpc/LockStateContext";
import { LockState } from "@zmkfirmware/zmk-studio-ts-client/core";
import { ConnectionContext } from "./rpc/ConnectionContext";
import {
  ChevronDown,
  Globe,
  Keyboard,
  LayoutGrid,
  Undo2,
  Redo2,
  Save,
  Trash2,
} from "lucide-react";
import { Tooltip } from "./misc/Tooltip";
import { GenericModal } from "./GenericModal";
import {
  KEYCAP_LAYOUTS,
  KEYCAP_LAYOUT_IDS,
  KeycapLayoutId,
  isKeycapLayoutId,
} from "./keyboard/keycap-layouts";

export type AppViewMode = "keymap" | "keytest";

export interface AppHeaderProps {
  connectedDeviceLabel?: string;
  activeView?: AppViewMode;
  onViewChange?: (view: AppViewMode) => void;
  keycapLayout?: KeycapLayoutId;
  onKeycapLayoutChange?: (layout: KeycapLayoutId) => void;
  onSave?: () => void | Promise<void>;
  onDiscard?: () => void | Promise<void>;
  onUndo?: () => Promise<void>;
  onRedo?: () => Promise<void>;
  onResetSettings?: () => void | Promise<void>;
  onDisconnect?: () => void | Promise<void>;
  canUndo?: boolean;
  canRedo?: boolean;
}

export const AppHeader = ({
  connectedDeviceLabel,
  activeView = "keymap",
  onViewChange,
  keycapLayout = "us",
  onKeycapLayoutChange,
  canRedo,
  canUndo,
  onRedo,
  onUndo,
  onSave,
  onDiscard,
  onDisconnect,
  onResetSettings,
}: AppHeaderProps) => {
  const [showSettingsReset, setShowSettingsReset] = useState(false);

  const lockState = useContext(LockStateContext);
  const connectionState = useContext(ConnectionContext);

  useEffect(() => {
    if (
      (!connectionState.conn ||
        lockState != LockState.ZMK_STUDIO_CORE_LOCK_STATE_UNLOCKED) &&
      showSettingsReset
    ) {
      setShowSettingsReset(false);
    }
  }, [lockState, showSettingsReset]);

  const showSettingsRef = useModalRef(showSettingsReset);
  const [unsaved, setUnsaved] = useConnectedDeviceData<boolean>(
    { keymap: { checkUnsavedChanges: true } },
    (r) => r.keymap?.checkUnsavedChanges
  );

  useSub("rpc_notification.keymap.unsavedChangesStatusChanged", (unsaved) =>
    setUnsaved(unsaved)
  );

  return (
    <header className="top-0 left-0 right-0 grid grid-cols-[1fr_auto_1fr] items-center justify-between h-10 max-w-full">
      <div className="flex px-3 items-center gap-2">
        <div className="flex items-center gap-1">
          <img
            src={`${import.meta.env.BASE_URL}zmk.svg`}
            alt="ZMK Logo"
            className="h-8 rounded"
          />
          <p>Studio</p>
        </div>
        {onViewChange && (
          <nav
            aria-label="Workspace View"
            className="inline-flex items-center rounded bg-base-200 p-0.5 ml-1"
          >
            <button
              type="button"
              onClick={() => onViewChange("keymap")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                activeView === "keymap"
                  ? "bg-base-100 shadow-sm text-base-content"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <LayoutGrid className="w-3 h-3" aria-hidden="true" />
              Keymap
            </button>
            <button
              type="button"
              onClick={() => onViewChange("keytest")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors ${
                activeView === "keytest"
                  ? "bg-base-100 shadow-sm text-base-content"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <Keyboard className="w-3 h-3" aria-hidden="true" />
              Key Test
            </button>
          </nav>
        )}
      </div>
      <GenericModal ref={showSettingsRef} className="max-w-[50vw]">
        <h2 className="my-2 text-lg">Restore Stock Settings</h2>
        <div>
          <p>
            Settings reset will remove any customizations previously made in ZMK
            Studio and restore the stock keymap
          </p>
          <p>Continue?</p>
          <div className="flex justify-end my-2 gap-3">
            <Button
              className="rounded bg-base-200 hover:bg-base-300 px-3 py-2"
              onPress={() => setShowSettingsReset(false)}
            >
              Cancel
            </Button>
            <Button
              className="rounded bg-base-200 hover:bg-base-300 px-3 py-2"
              onPress={() => {
                setShowSettingsReset(false);
                onResetSettings?.();
              }}
            >
              Restore Stock Settings
            </Button>
          </div>
        </div>
      </GenericModal>
      <MenuTrigger>
        <Button
          className="text-center rac-disabled:opacity-0 hover:bg-base-300 transition-all duration-100 p-1 pl-2 rounded-lg"
          isDisabled={!connectedDeviceLabel}
        >
          {connectedDeviceLabel}
          <ChevronDown className="inline-block w-4" />
        </Button>
        <Popover>
          <Menu className="shadow-md rounded bg-base-100 text-base-content cursor-pointer overflow-hidden">
            <MenuItem
              className="px-2 py-1 hover:bg-base-200"
              onAction={onDisconnect}
            >
              Disconnect
            </MenuItem>
            <MenuItem
              className="px-2 py-1 hover:bg-base-200"
              onAction={() => setShowSettingsReset(true)}
            >
              Restore Stock Settings
            </MenuItem>
          </Menu>
        </Popover>
      </MenuTrigger>
      <div className="flex justify-end items-center gap-1 px-2">
        {onKeycapLayoutChange && (
          <label
            title="Keycap Layout (visual overlay only)"
            className="flex items-center gap-1 mr-1 px-1.5 h-7 rounded bg-base-200 hover:bg-base-300 transition-colors cursor-pointer"
          >
            <Globe
              className="w-3.5 h-3.5 shrink-0 opacity-75"
              aria-hidden="true"
            />
            <span className="sr-only">Keycap Layout</span>
            <select
              aria-label="Keycap Layout"
              value={keycapLayout}
              onChange={(e) => {
                if (isKeycapLayoutId(e.target.value)) {
                  onKeycapLayoutChange(e.target.value);
                }
              }}
              className="bg-transparent text-[12px] leading-none outline-none cursor-pointer pr-0.5 text-base-content"
            >
              {KEYCAP_LAYOUT_IDS.map((id) => (
                <option
                  key={id}
                  value={id}
                  className="bg-base-100 text-base-content"
                >
                  {KEYCAP_LAYOUTS[id].label}
                </option>
              ))}
            </select>
          </label>
        )}
        {onUndo && (
          <Tooltip label="Undo">
            <Button
              className="flex items-center justify-center p-1.5 rounded enabled:hover:bg-base-300 disabled:opacity-50"
              isDisabled={!canUndo}
              onPress={onUndo}
            >
              <Undo2 className="inline-block w-4 mx-1" aria-label="Undo" />
            </Button>
          </Tooltip>
        )}

        {onRedo && (
          <Tooltip label="Redo">
            <Button
              className="flex items-center justify-center p-1.5 rounded enabled:hover:bg-base-300 disabled:opacity-50"
              isDisabled={!canRedo}
              onPress={onRedo}
            >
              <Redo2 className="inline-block w-4 mx-1" aria-label="Redo" />
            </Button>
          </Tooltip>
        )}
        <Tooltip label="Save">
          <Button
            className="flex items-center justify-center p-1.5 rounded enabled:hover:bg-base-300 disabled:opacity-50"
            isDisabled={!unsaved}
            onPress={onSave}
          >
            <Save className="inline-block w-4 mx-1" aria-label="Save" />
          </Button>
        </Tooltip>
        <Tooltip label="Discard">
          <Button
            className="flex items-center justify-center p-1.5 rounded enabled:hover:bg-base-300 disabled:opacity-50"
            onPress={onDiscard}
            isDisabled={!unsaved}
          >
            <Trash2 className="inline-block w-4 mx-1" aria-label="Discard" />
          </Button>
        </Tooltip>
      </div>
    </header>
  );
};
