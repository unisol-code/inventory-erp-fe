import { atom } from "recoil";
import { createPersistedAtom } from "../recoilConfig";

export const stockItemsListAtom = atom(
  createPersistedAtom("stockItemsList", null)
);

export const stockItemByIdAtom = atom(
  createPersistedAtom("stockItemById", null)
);
