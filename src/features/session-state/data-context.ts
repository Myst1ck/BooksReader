import { createContext } from "react";
import type { Dispatch, SetStateAction } from "react";

import type { IReadingSession } from "@/types/sessions";

export const MISSING_PROVIDER_ERROR =
  "SessionDataProvider is missing. Wrap your component tree with it.";

export type SessionData = {
  session: IReadingSession | null;
  setSession: Dispatch<SetStateAction<IReadingSession | null>>;
};

export const SessionDataContext = createContext<SessionData | undefined>(
  undefined,
);
