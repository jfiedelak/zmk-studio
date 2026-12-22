import { useCallback, useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { HidUsageLabel } from "./HidUsageLabel";
import { hid_usage_from_page_and_id } from "../hid-usages";
import { useKeycapLayout } from "./KeycapLayoutContext";
import { KEYCAP_LAYOUTS } from "./keycap-layouts";

interface TestKeyDef {
  code: string;
  usage?: number; // HID page 7 usage ID (rendered via HidUsageLabel so it follows Keycap Layout!)
  fallback?: string;
  x: number; // in u
  y: number; // in u
  w: number; // in u
  h: number; // in u
  isoNotchLeft?: number;
}

const k = (
  code: string,
  page7Id: number | undefined,
  x: number,
  y: number,
  w = 1,
  h = 1,
  fallback?: string,
  isoNotchLeft?: number
): TestKeyDef => ({
  code,
  usage: page7Id !== undefined ? hid_usage_from_page_and_id(7, page7Id) : undefined,
  fallback,
  x,
  y,
  w,
  h,
  isoNotchLeft,
});

function buildKeys(isIso: boolean): TestKeyDef[] {
  const keys: TestKeyDef[] = [
    // Function row
    k("Escape", 41, 0, 0),
    k("F1", 58, 1, 0),
    k("F2", 59, 2, 0),
    k("F3", 60, 3, 0),
    k("F4", 61, 4, 0),
    k("F5", 62, 5, 0),
    k("F6", 63, 6, 0),
    k("F7", 64, 7, 0),
    k("F8", 65, 8, 0),
    k("F9", 66, 9, 0),
    k("F10", 67, 10, 0),
    k("F11", 68, 11, 0),
    k("F12", 69, 12, 0),
    k("Delete", 76, 13, 0),
    k("Home", 74, 14, 0),

    // Number row
    k("Backquote", 53, 0, 1.1),
    k("Digit1", 30, 1, 1.1),
    k("Digit2", 31, 2, 1.1),
    k("Digit3", 32, 3, 1.1),
    k("Digit4", 33, 4, 1.1),
    k("Digit5", 34, 5, 1.1),
    k("Digit6", 35, 6, 1.1),
    k("Digit7", 36, 7, 1.1),
    k("Digit8", 37, 8, 1.1),
    k("Digit9", 38, 9, 1.1),
    k("Digit0", 39, 10, 1.1),
    k("Minus", 45, 11, 1.1),
    k("Equal", 46, 12, 1.1),
    k("Backspace", 42, 13, 1.1, 2),
    k("End", 77, 15, 1.1),

    // QWERTY row
    k("Tab", 43, 0, 2.1, 1.5),
    k("KeyQ", 20, 1.5, 2.1),
    k("KeyW", 26, 2.5, 2.1),
    k("KeyE", 8, 3.5, 2.1),
    k("KeyR", 21, 4.5, 2.1),
    k("KeyT", 23, 5.5, 2.1),
    k("KeyY", 28, 6.5, 2.1),
    k("KeyU", 24, 7.5, 2.1),
    k("KeyI", 12, 8.5, 2.1),
    k("KeyO", 18, 9.5, 2.1),
    k("KeyP", 19, 10.5, 2.1),
    k("BracketLeft", 47, 11.5, 2.1),
    k("BracketRight", 48, 12.5, 2.1),
    ...(isIso
      ? [k("Enter", 40, 13.75, 2.1, 1.25, 2, undefined, 0.25)]
      : [k("Backslash", 49, 13.5, 2.1, 1.5)]),
    k("PageUp", 75, 15, 2.1),

    // Home row
    k("CapsLock", 57, 0, 3.1, 1.75),
    k("KeyA", 4, 1.75, 3.1),
    k("KeyS", 22, 2.75, 3.1),
    k("KeyD", 7, 3.75, 3.1),
    k("KeyF", 9, 4.75, 3.1),
    k("KeyG", 10, 5.75, 3.1),
    k("KeyH", 11, 6.75, 3.1),
    k("KeyJ", 13, 7.75, 3.1),
    k("KeyK", 14, 8.75, 3.1),
    k("KeyL", 15, 9.75, 3.1),
    k("Semicolon", 51, 10.75, 3.1),
    k("Quote", 52, 11.75, 3.1),
    ...(isIso
      ? [k("Backslash", 50, 12.75, 3.1)]
      : [k("Enter", 40, 12.75, 3.1, 2.25)]),
    k("PageDown", 78, 15, 3.1),

    // Bottom letter row
    ...(isIso
      ? [k("ShiftLeft", 225, 0, 4.1, 1.25), k("IntlBackslash", 100, 1.25, 4.1)]
      : [k("ShiftLeft", 225, 0, 4.1, 2.25)]),
    k("KeyZ", 29, 2.25, 4.1),
    k("KeyX", 27, 3.25, 4.1),
    k("KeyC", 6, 4.25, 4.1),
    k("KeyV", 25, 5.25, 4.1),
    k("KeyB", 5, 6.25, 4.1),
    k("KeyN", 17, 7.25, 4.1),
    k("KeyM", 16, 8.25, 4.1),
    k("Comma", 54, 9.25, 4.1),
    k("Period", 55, 10.25, 4.1),
    k("Slash", 56, 11.25, 4.1),
    k("ShiftRight", 229, 12.25, 4.1, 1.75),
    k("ArrowUp", 82, 14, 4.1),

    // Bottom modifier row
    k("ControlLeft", 224, 0, 5.1, 1.25),
    k("MetaLeft", 227, 1.25, 5.1, 1.25),
    k("AltLeft", 226, 2.5, 5.1, 1.25),
    k("Space", 44, 3.75, 5.1, 6.25),
    k("AltRight", 230, 10, 5.1, 1),
    k("ContextMenu", 101, 11, 5.1, 1, 1, "Menu"),
    k("ControlRight", 228, 12, 5.1, 1),
    k("ArrowLeft", 80, 13, 5.1),
    k("ArrowDown", 81, 14, 5.1),
    k("ArrowRight", 79, 15, 5.1),
  ];

  return keys;
}

interface LastEventInfo {
  code: string;
  key: string;
  location: number;
  keyCode: number;
}

const LOCATION_LABELS: Record<number, string> = {
  0: "Standard",
  1: "Left",
  2: "Right",
  3: "Numpad",
};

function buildIsoPath(
  totalW: number,
  totalH: number,
  notchPx: number,
  topH: number,
  r = 4
): string {
  const ir = Math.min(r, notchPx / 2, (totalH - topH) / 2);
  return [
    `M ${r} 0`,
    `H ${totalW - r}`,
    `Q ${totalW} 0 ${totalW} ${r}`,
    `V ${totalH - r}`,
    `Q ${totalW} ${totalH} ${totalW - r} ${totalH}`,
    `H ${notchPx + r}`,
    `Q ${notchPx} ${totalH} ${notchPx} ${totalH - r}`,
    `V ${topH + ir}`,
    `Q ${notchPx} ${topH} ${notchPx - ir} ${topH}`,
    `H ${r}`,
    `Q 0 ${topH} 0 ${topH - r}`,
    `V ${r}`,
    `Q 0 0 ${r} 0`,
    "Z",
  ].join(" ");
}

export const KeyTester = () => {
  const keycapLayout = useKeycapLayout();
  const layoutDef = KEYCAP_LAYOUTS[keycapLayout];
  const isIso = layoutDef.physicalForm === "iso";
  const [pressedCodes, setPressedCodes] = useState<Set<string>>(() => new Set());
  const [testedCodes, setTestedCodes] = useState<Set<string>>(() => new Set());
  const [lastEvent, setLastEvent] = useState<LastEventInfo | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const keys = useMemo(() => buildKeys(isIso), [isIso]);
  const oneU = 48;

  const reset = useCallback(() => {
    setPressedCodes(new Set());
    setTestedCodes(new Set());
    setLastEvent(null);
    setHistory([]);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.code === "Tab" ||
        e.code === "Space" ||
        e.code.startsWith("Arrow") ||
        e.code.startsWith("F") ||
        e.code === "AltLeft" ||
        e.code === "AltRight" ||
        e.code === "ContextMenu"
      ) {
        e.preventDefault();
      }

      setPressedCodes((prev) => {
        if (prev.has(e.code)) return prev;
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });

      setTestedCodes((prev) => {
        if (prev.has(e.code)) return prev;
        const next = new Set(prev);
        next.add(e.code);
        return next;
      });

      setLastEvent({
        code: e.code,
        key: e.key,
        location: e.location,
        keyCode: e.keyCode,
      });

      if (!e.repeat) {
        setHistory((prev) => [e.code, ...prev].slice(0, 10));
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      setPressedCodes((prev) => {
        if (!prev.has(e.code)) return prev;
        const next = new Set(prev);
        next.delete(e.code);
        return next;
      });
    };

    const onBlur = () => {
      setPressedCodes(new Set());
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  const testedInLayout = useMemo(() => {
    let count = 0;
    for (const key of keys) {
      if (testedCodes.has(key.code)) count++;
    }
    return count;
  }, [keys, testedCodes]);

  const boardW = 16 * oneU;
  const boardH = 6.1 * oneU;

  return (
    <div className="bg-base-300 text-base-content h-full w-full flex flex-col items-center justify-center gap-4 p-4 overflow-auto">
      <div className="w-full max-w-[780px] flex flex-wrap items-center justify-between gap-2 bg-base-200 rounded-lg px-3 py-2 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-primary/15 text-base-content text-[11px] font-semibold uppercase tracking-wide">
            {layoutDef.physicalForm}
          </span>
          <span className="text-[12px] opacity-75">
            Layout: <strong>{layoutDef.label}</strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[12px] font-medium">
            Tested:{" "}
            <span className="text-emerald-600 dark:text-emerald-400">
              {testedInLayout} / {keys.length}
            </span>
          </span>
          <button
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[12px] bg-base-100 hover:bg-base-300 transition-colors"
            onClick={reset}
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="overflow-auto max-w-full p-2">
        <div
          className="relative select-none"
          style={{ width: `${boardW}px`, height: `${boardH}px` }}
        >
          {keys.map((keyDef) => {
            const isPressed = pressedCodes.has(keyDef.code);
            const isTested = testedCodes.has(keyDef.code);
            const pxW = keyDef.w * oneU - 2;
            const pxH = keyDef.h * oneU - 2;

            const content =
              keyDef.usage !== undefined ? (
                <HidUsageLabel hid_usage={keyDef.usage} />
              ) : (
                <span className="text-[11px] font-medium">
                  {keyDef.fallback || keyDef.code}
                </span>
              );

            if (keyDef.isoNotchLeft && keyDef.isoNotchLeft > 0) {
              const notchPx = keyDef.isoNotchLeft * oneU;
              const totalW = pxW + notchPx;
              const topH = (keyDef.h / 2) * oneU - 1;
              const pathD = buildIsoPath(totalW, pxH, notchPx, topH, 4);

              const fillClass = isPressed
                ? "fill-primary"
                : isTested
                ? "fill-emerald-500/25 stroke-emerald-500/60"
                : "fill-base-100";

              return (
                <div
                  key={keyDef.code}
                  className={`absolute transition-all ${
                    isPressed ? "text-primary-content scale-95" : "text-base-content"
                  }`}
                  style={{
                    left: `${keyDef.x * oneU - notchPx}px`,
                    top: `${keyDef.y * oneU}px`,
                    width: `${totalW}px`,
                    height: `${pxH}px`,
                    clipPath: `path('${pathD}')`,
                  }}
                >
                  <svg
                    width={totalW}
                    height={pxH}
                    viewBox={`0 0 ${totalW} ${pxH}`}
                    className="block w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    <path d={pathD} className={fillClass} strokeWidth="2" />
                  </svg>
                  <div
                    className="absolute top-0 bottom-0 right-0 flex items-center justify-center pointer-events-none"
                    style={{ left: `${notchPx}px` }}
                  >
                    {content}
                  </div>
                </div>
              );
            }

            const stateClass = isPressed
              ? "bg-primary text-primary-content scale-95 shadow-inner"
              : isTested
              ? "bg-emerald-500/20 text-base-content ring-1 ring-emerald-500/50"
              : "bg-base-100 text-base-content";

            return (
              <div
                key={keyDef.code}
                className={`absolute rounded flex items-center justify-center transition-all duration-75 ${stateClass}`}
                style={{
                  left: `${keyDef.x * oneU}px`,
                  top: `${keyDef.y * oneU}px`,
                  width: `${pxW}px`,
                  height: `${pxH}px`,
                }}
              >
                {content}
              </div>
            );
          })}
        </div>
      </div>

      <div className="w-full max-w-[780px] flex flex-col gap-2 bg-base-200 rounded-lg px-3 py-2 text-[12px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="opacity-70">Last Event:</span>
            {lastEvent ? (
              <>
                <span className="px-1.5 py-0.5 rounded bg-base-100 font-mono text-[11px]">
                  code: <strong>{lastEvent.code}</strong>
                </span>
                <span className="px-1.5 py-0.5 rounded bg-base-100 font-mono text-[11px]">
                  key:{" "}
                  <strong>
                    {lastEvent.key === " " ? "Space" : lastEvent.key}
                  </strong>
                </span>
                <span className="px-1.5 py-0.5 rounded bg-base-100 font-mono text-[11px]">
                  loc: {LOCATION_LABELS[lastEvent.location] || lastEvent.location}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-base-100 font-mono text-[11px]">
                  keyCode: {lastEvent.keyCode}
                </span>
              </>
            ) : (
              <span className="opacity-50">Press any key to start testing…</span>
            )}
          </div>
          <span className="text-[11px] opacity-55">
            Note: Fn (local layer key) sends no HID event; on Windows, AltGr
            reports LCtrl+RAlt.
          </span>
        </div>
        {history.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-base-300">
            <span className="opacity-60 mr-1 text-[11px]">Recent:</span>
            {history.map((code, i) => (
              <span
                key={`${code}-${i}`}
                className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                  i === 0
                    ? "bg-primary text-primary-content"
                    : "bg-base-100 opacity-80"
                }`}
              >
                {code}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
