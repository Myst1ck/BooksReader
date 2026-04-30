"use client";

import { useContext } from "react";

import {
  SessionDataContext,
  MISSING_PROVIDER_ERROR,
} from "@/features/session-state/data-context";

export function useSessionData() {
  const context = useContext(SessionDataContext);

  if (!context) {
    throw new Error(MISSING_PROVIDER_ERROR);
  }

  return context;
}
