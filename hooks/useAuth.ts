"use client";

import { useEffect, useState } from "react";

export function useAuth() {
  const [isLoggingIn, setIsLoggingIn] = useState(true);
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      setIsLoggingIn(false);
      return;
    }

    const AUTO_LOGIN_CREDENTIALS = {
      email: "admin@set.mn",
      password: "SetAdmin123@",
    };

    (async () => {
      try {
        const res = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(AUTO_LOGIN_CREDENTIALS),
        });

        const data = await res.json();
        const token = data?.data?.access_token;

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
