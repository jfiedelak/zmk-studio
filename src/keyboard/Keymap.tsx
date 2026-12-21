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
  if (!keymap.layers[selectedLayerIndex]) {
    return <></>;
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
    const isoNotchLeft = computeIsoNotchLeft(layout.keys, i);

    return {
      id: `${keymap.layers[selectedLayerIndex].id}-${i}`,
      header: behaviorDisplayName || "Unknown",
      x: k.x / 100.0,
      y: k.y / 100.0,
      width: k.width / 100,
      height: k.height / 100.0,
      r: (k.r || 0) / 100.0,
      rx: (k.rx || 0) / 100.0,
      ry: (k.ry || 0) / 100.0,
      isoNotchLeft,
      children: (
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
