import { atom } from "recoil";
import { createPersistedAtom } from "../recoilConfig";

export const unitsListAtom = atom(
  createPersistedAtom("unitsList", null)
);

export const unitByIdAtom = atom(
  createPersistedAtom("unitById", null)
);

export const uqcListAtom = atom(
  createPersistedAtom("uqcList", [])
);

export const unitsDropdownAtom = atom(
  createPersistedAtom("unitsDropdown", [])
);

export const simpleUnitsAtom = atom(
  createPersistedAtom("simpleUnits", [])
);
