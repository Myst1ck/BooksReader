"use client";

import { useState } from "react";
import type { ReactNode } from "react";

import type { IReadingSession } from "@/types/sessions";

import { SessionDataContext } from "./data-context";

export function SessionDataProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<IReadingSession | null>(null);

  return (
    <SessionDataContext.Provider value={{ session, setSession }}>
      {children}
    </SessionDataContext.Provider>
  );
}
