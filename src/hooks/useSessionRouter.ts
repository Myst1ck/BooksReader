"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

import { SessionFlowRoute } from "@/types/session-flow";

export function useSessionRouter() {
  const router = useRouter();

  const navigate = useCallback(
    (route: SessionFlowRoute) => {
      router.push(route);
    },
    [router],
  );

  const redirect = useCallback(
    (route: SessionFlowRoute) => {
      router.replace(route);
    },
    [router],
  );

  return { navigate, redirect };
}
