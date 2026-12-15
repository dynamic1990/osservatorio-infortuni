"use client";

import { useSyncExternalStore } from "react";
import {
  consensoCorrente,
  consensoServer,
  iscriviConsenso,
  type ConsensoLetto,
} from "@/lib/consent";

/** Legge la scelta senza setState dentro un effect. */
export function useConsenso(): ConsensoLetto {
  return useSyncExternalStore(iscriviConsenso, consensoCorrente, consensoServer);
}
