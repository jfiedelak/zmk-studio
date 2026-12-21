import { createContext, useContext } from "react";
import { KeycapLayoutId } from "./keycap-layouts";

export const KeycapLayoutContext = createContext<KeycapLayoutId>("us");

export function useKeycapLayout(): KeycapLayoutId {
  return useContext(KeycapLayoutContext);
}
