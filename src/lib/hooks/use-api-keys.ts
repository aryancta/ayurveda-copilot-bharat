"use client";
import { useEffect, useState, useCallback } from "react";

const NAMESPACE = "ayurveda_copilot_bharat_api_keys";

export type ApiKeys = {
  sarvam: string;
  openai: string;
  databricksHost: string;
  databricksToken: string;
};

const DEFAULT: ApiKeys = {
  sarvam: "",
  openai: "",
  databricksHost: "",
  databricksToken: "",
};

export function useApiKeys() {
  const [keys, setKeys] = useState<ApiKeys>(DEFAULT);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(NAMESPACE);
      if (raw) setKeys({ ...DEFAULT, ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  const save = useCallback((next: ApiKeys) => {
    setKeys(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(NAMESPACE, JSON.stringify(next));
    }
  }, []);

  const clear = useCallback(() => {
    save(DEFAULT);
  }, [save]);

  return { keys, setKeys: save, clear, loaded };
}

export function keysToHeaders(keys: ApiKeys): Record<string, string> {
  const h: Record<string, string> = {};
  if (keys.sarvam) h["x-user-sarvam-key"] = keys.sarvam;
  if (keys.openai) h["x-user-openai-key"] = keys.openai;
  if (keys.databricksHost) h["x-user-databricks-host"] = keys.databricksHost;
  if (keys.databricksToken)
    h["x-user-databricks-token"] = keys.databricksToken;
  return h;
}
