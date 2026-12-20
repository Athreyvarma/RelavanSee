import { useEffect, useState } from "react";
import { fetchHealth } from "../services/relavanseeApi.js";

export function useHealth() {
  const [health, setHealth] = useState({
    status: "checking",
    database: "checking",
    mockMode: false,
    providers: [],
  });

  useEffect(() => {
    let active = true;
    fetchHealth()
      .then((data) => {
        if (!active) return;
        setHealth({
          status: data.status || "ok",
          database: data.database || "disconnected",
          mockMode: Boolean(data.mockMode),
          providers: Array.isArray(data.providers) ? data.providers : [],
        });
      })
      .catch(() => {
        if (!active) return;
        setHealth({
          status: "offline",
          database: "disconnected",
          mockMode: false,
          providers: [],
        });
      });

    return () => {
      active = false;
    };
  }, []);

  return health;
}
