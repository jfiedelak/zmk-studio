import { PropsWithChildren } from "react";
import BehaviorShortNames from "./behavior-short-names.json";

interface KeyProps {
  selected?: boolean;
  width: number;
  height: number;
  oneU: number;
  header?: string;
  isoNotchLeft?: number;
  onClick?: () => void;
}

interface BehaviorShortName {
  short?: string;
}

const MAX_HEADER_LENGTH = 9;
const shortNames: Record<string, BehaviorShortName> = BehaviorShortNames;

const shortenHeader = (header: string | undefined) => {
  if (typeof header === "undefined") {
    return "";
  }
  // Empty string is a valid header for behaviors where we don't want to see a header, which is falsy
  // So we use an undefined check here
  if (typeof shortNames[header]?.short !== "undefined") {
    return shortNames[header].short;
  } else if (header.length > MAX_HEADER_LENGTH) {
    const words = header.split(/[\s,-]+/);
    const lettersPerWord = Math.trunc(MAX_HEADER_LENGTH / words.length);
    return words.map((word) => word.substring(0, lettersPerWord)).join("");
  } else {
    return header;
  }
};

function buildIsoEnterPath(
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

export const Key = ({
  selected = false,
  width,
  height,
  oneU,
  header,
  isoNotchLeft,
  onClick,
  children,
}: PropsWithChildren<KeyProps>) => {
  if (width <= 0 || height <= 0) {
    return null;
  }

  const pixelWidth = width * oneU - 2;
  const pixelHeight = height * oneU - 2;

  if (isoNotchLeft && isoNotchLeft > 0) {
    const notchPx = isoNotchLeft * oneU;
    const totalW = pixelWidth + notchPx;
    const topH = (height / 2) * oneU - 1;
    const pathD = buildIsoEnterPath(totalW, pixelHeight, notchPx, topH, 4);

    return (
      <button
        className={`group relative cursor-pointer transition-all hover:scale-110 hover:drop-shadow-xl origin-center ${
          selected ? "text-primary-content" : "text-base-content"
        }`}
        style={{
          width: `${totalW}px`,
          height: `${pixelHeight}px`,
          marginLeft: `-${notchPx}px`,
          clipPath: `path('${pathD}')`,
        }}
        onClick={onClick}
      >
        <svg
          width={totalW}
          height={pixelHeight}
          viewBox={`0 0 ${totalW} ${pixelHeight}`}
          className="block w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <path
            d={pathD}
            className={
              selected
                ? "fill-primary group-hover:stroke-gray-300"
                : "fill-base-100 group-hover:stroke-gray-300"
            }
            strokeWidth="2"
          />
        </svg>
        <div
          className="absolute top-0 bottom-0 right-0 flex flex-col items-center justify-center pointer-events-none"
          style={{ left: `${notchPx}px` }}
        >
          <div
            className={`absolute text-xs ${
              selected ? "text-primary-content" : "text-base-content"
            } opacity-75 top-[3px] text-nowrap left-1/2 font-medium -translate-x-1/2 text-center pointer-events-none`}
          >
            {shortenHeader(header)}
          </div>
          {children}
        </div>
      </button>
    );
  }

  return (
    <button
      className={`group rounded relative flex justify-center items-center cursor-pointer transition-all hover:shadow-xl hover:ring-1 hover:ring-gray-300 hover:scale-125 ${
        selected
          ? "bg-primary text-primary-content"
          : "bg-base-100 text-base-content"
      }`}
      style={{
        width: `${pixelWidth}px`,
        height: `${pixelHeight}px`,
      }}
      onClick={onClick}
    >
      <div
        className={`absolute text-xs ${
          selected ? "text-primary-content" : "text-base-content"
        } opacity-75 top-[3px] text-nowrap left-1/2 font-medium -translate-x-1/2 text-center pointer-events-none`}
      >
        {shortenHeader(header)}
      </div>
      {children}
    </button>
  );
};
