"use client";

import { useEffect, useState } from "react";

export function useContracts() {
  const [contracts, setContracts] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch("/api/gps", {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
          },
        });

        const data = await res.json();
        setContracts(Array.isArray(data) ? data : []);
      } catch {
        setContracts([]);
      }
    })();
  }, []);

  return contracts;
}
