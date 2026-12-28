"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect } from "react";
import { setAuthTokenGetter } from "@/lib/api";

export function AuthTokenSetter({ children }: { children: React.ReactNode }) {
  const { getToken } = useAuth();

  // Update the getter before children render and start queries, so a fresh
  // mount after an account switch already has the new token getter.
  setAuthTokenGetter(getToken);

  useEffect(() => {
    setAuthTokenGetter(getToken);
  }, [getToken]);

  return <>{children}</>;
}
