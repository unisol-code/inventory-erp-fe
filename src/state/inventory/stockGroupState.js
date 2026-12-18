import { atom } from "recoil";
import { createPersistedAtom } from "../recoilConfig";

export const stockGroupListAtom = atom(
  createPersistedAtom("stockGroupList", [])
);

export const stockGroupByIdAtom = atom(
  createPersistedAtom("stockGroupById", null)
);

export const stockGroupDropdownAtom = atom(
  createPersistedAtom("stockGroupDropdown", [])
);
