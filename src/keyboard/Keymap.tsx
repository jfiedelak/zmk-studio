import {
  PhysicalLayout,
  Keymap as KeymapMsg,
} from "@zmkfirmware/zmk-studio-ts-client/keymap";
import type { GetBehaviorDetailsResponse } from "@zmkfirmware/zmk-studio-ts-client/behaviors";

import {
  LayoutZoom,
  PhysicalLayout as PhysicalLayoutComp,
} from "./PhysicalLayout";
import { BehaviorKeyContent } from "./BehaviorIcons";
import { useKeycapLayout } from "./KeycapLayoutContext";
import { KEYCAP_LAYOUTS } from "./keycap-layouts";

type BehaviorMap = Record<number, GetBehaviorDetailsResponse>;

/**
 * Detects an ISO Enter key by checking if a ~2u-tall unrotated key has a wider
 * gap to the left neighbor on its upper row than on its lower row (e.g. 0.20u on
 * Rainy 75 / Womier SK75, 0.25u on standard ISO).
 */
function computeIsoNotchLeft(
  keys: PhysicalLayout["keys"],
  index: number
): number | undefined {
  const k = keys[index];
  if (k.height < 190 || k.width < 100 || (k.r || 0) !== 0) {
    return undefined;
  }

  const upperMidY = k.y + k.height * 0.25;
  const lowerMidY = k.y + k.height * 0.75;
  let upperLeftEdge: number | undefined;
  let lowerLeftEdge: number | undefined;

  for (let i = 0; i < keys.length; i++) {
    if (i === index) continue;
    const o = keys[i];
    if ((o.r || 0) !== 0) continue;
    const right = o.x + o.width;
    if (right > k.x + 1) continue;

    if (o.y <= upperMidY && o.y + o.height >= upperMidY) {
      upperLeftEdge =
        upperLeftEdge === undefined ? right : Math.max(upperLeftEdge, right);
    }
    if (o.y <= lowerMidY && o.y + o.height >= lowerMidY) {
      lowerLeftEdge =
        lowerLeftEdge === undefined ? right : Math.max(lowerLeftEdge, right);
    }
  }

  if (
    upperLeftEdge === undefined ||
    lowerLeftEdge === undefined ||
    lowerLeftEdge <= upperLeftEdge
  ) {
    return undefined;
  }

  const notch = (k.x - upperLeftEdge) / 100.0;
  if (notch < 0.1 || notch > 0.6) {
    return undefined;
  }
  return notch;
}

export interface KeymapProps {
  layout: PhysicalLayout;
  keymap: KeymapMsg;
  behaviors: BehaviorMap;
  scale: LayoutZoom;
  selectedLayerIndex: number;
  selectedKeyPosition: number | undefined;
  onKeyPositionClicked: (keyPosition: number) => void;
}

export const Keymap = ({
  layout,
  keymap,
  behaviors,
  scale,
  selectedLayerIndex,
  selectedKeyPosition,
  onKeyPositionClicked,
}: KeymapProps) => {
  const keycapLayout = useKeycapLayout();
  const forceAnsiVisual = KEYCAP_LAYOUTS[keycapLayout].physicalForm === "ansi";

  if (!keymap.layers[selectedLayerIndex]) {
    return <></>;
  }

  // Detect ISO Enter / neighbor indices so selecting an ANSI overlay visually
  // displays ANSI Enter, Backslash, and wide Left Shift without altering RPC.
  const isoEnterIdx = forceAnsiVisual
    ? layout.keys.findIndex((_, i) => computeIsoNotchLeft(layout.keys, i) !== undefined)
    : -1;
  const isoEnterKey = isoEnterIdx >= 0 ? layout.keys[isoEnterIdx] : undefined;
  const isoEnterNotch =
    isoEnterIdx >= 0 ? computeIsoNotchLeft(layout.keys, isoEnterIdx) : undefined;

  let ansiEnterSubstituteIdx = -1;
  if (isoEnterKey) {
    const lowerMidY = isoEnterKey.y + isoEnterKey.height * 0.75;
    let bestRight = -1;
    layout.keys.forEach((o, idx) => {
      if (idx === isoEnterIdx || (o.r || 0) !== 0) return;
      const right = o.x + o.width;
      if (right <= isoEnterKey.x + 1 && o.y <= lowerMidY && o.y + o.height >= lowerMidY) {
        if (right > bestRight) {
          bestRight = right;
          ansiEnterSubstituteIdx = idx;
        }
      }
    });
  }

  // Detect ISO split Left Shift + NUBS (e.g. w=125 + w=100 on bottom letter row)
  const maxKeyY = layout.keys.reduce((m, k) => Math.max(m, k.y), 0);
  let ansiLShiftIdx = -1;
  let ansiHiddenNubsIdx = -1;
  if (forceAnsiVisual) {
    layout.keys.forEach((k, idx) => {
      if (
        (k.r || 0) !== 0 ||
        k.x !== 0 ||
        k.y >= maxKeyY - 20 ||
        k.width < 115 ||
        k.width > 140
      ) {
        return;
      }
      const nubsIdx = layout.keys.findIndex(
        (o, j) =>
          j !== idx &&
          (o.r || 0) === 0 &&
          Math.abs(o.y - k.y) <= 5 &&
          Math.abs(o.x - (k.x + k.width)) <= 5 &&
          o.width >= 90 &&
          o.width <= 110
      );
      if (nubsIdx >= 0) {
        ansiLShiftIdx = idx;
        ansiHiddenNubsIdx = nubsIdx;
      }
    });
  }

  const positions = layout.keys.map((k, i) => {
    if (i >= keymap.layers[selectedLayerIndex].bindings.length) {
      return {
        id: `${keymap.layers[selectedLayerIndex].id}-${i}`,
        header: "Unknown",
        x: k.x / 100.0,
        y: k.y / 100.0,
        width: k.width / 100,
        height: k.height / 100.0,
        children: <span></span>,
      };
    }

    const binding = keymap.layers[selectedLayerIndex].bindings[i];
    const behaviorDisplayName = behaviors[binding.behaviorId]?.displayName;
    let x = k.x / 100.0;
    const y = k.y / 100.0;
    let width = k.width / 100.0;
    let height = k.height / 100.0;
    let isoNotchLeft = forceAnsiVisual ? undefined : computeIsoNotchLeft(layout.keys, i);

    if (forceAnsiVisual && isoEnterKey && isoEnterNotch !== undefined) {
      if (i === isoEnterIdx) {
        // Visually morph upper half of ISO Enter into ANSI Backslash slot
        x = k.x / 100.0 - isoEnterNotch;
        width = k.width / 100.0 + isoEnterNotch;
        height = k.height / 200.0;
        isoNotchLeft = undefined;
      } else if (i === ansiEnterSubstituteIdx) {
        // Visually widen the key left of ISO Enter (# / NUHS) into ANSI Enter
        width = (isoEnterKey.x + isoEnterKey.width - k.x) / 100.0;
      }
    }

    if (forceAnsiVisual && ansiLShiftIdx >= 0 && ansiHiddenNubsIdx >= 0) {
      if (i === ansiLShiftIdx) {
        width = (k.width + layout.keys[ansiHiddenNubsIdx].width) / 100.0;
      } else if (i === ansiHiddenNubsIdx) {
        // Hide visually by collapsing to 0 size (preserves key index mapping!)
        width = 0;
        height = 0;
      }
    }

    return {
      id: `${keymap.layers[selectedLayerIndex].id}-${i}`,
      header: behaviorDisplayName || "Unknown",
      x,
      y,
      width,
      height,
      r: (k.r || 0) / 100.0,
      rx: (k.rx || 0) / 100.0,
      ry: (k.ry || 0) / 100.0,
      isoNotchLeft,
      children:
        width === 0 ? (
          <></>
        ) : (
          <BehaviorKeyContent
            behaviorDisplayName={behaviorDisplayName}
            param1={binding.param1}
            param2={binding.param2}
          />
        ),
    };
  });

  return (
    <PhysicalLayoutComp
      positions={positions}
      oneU={48}
      hoverZoom={true}
      zoom={scale}
      selectedPosition={selectedKeyPosition}
      onPositionClicked={onKeyPositionClicked}
    />
  );
};
