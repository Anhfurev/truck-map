"use client";

import { useEffect, useState } from "react";

function extractAccessToken(payload: any): string | null {
  return (
    payload?.accessToken ||
    payload?.access ||
    payload?.data?.access_token ||
    null
  );
}

export function useAuth() {
  const [isLoggingIn, setIsLoggingIn] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      setIsLoggingIn(false);
      return;
    }

    (async () => {
      try {
        const res = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });

        const data = await res.json();
        const token = extractAccessToken(data);

        if (token) {
          localStorage.setItem("token", token);
          setIsLoggingIn(false);
        } else {
          setLoginError("Invalid login");
          setIsLoggingIn(false);
        }
      } catch (e: any) {
        setLoginError(e.message);
        setIsLoggingIn(false);
      }
    })();
  }, []);

  return { isLoggingIn, loginError };
}
