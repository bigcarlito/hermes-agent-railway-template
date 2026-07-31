import crypto from "node:crypto";
import { loadEnvMap, upsertEnvVars } from "./env.js";

/**
 * Hermes requires API_SERVER_KEY for the OpenAI-compatible API, and this
 * template always enables that API behind the public Railway URL. Seed a
 * strong key on first boot when one is not already configured.
 */
export function ensureApiServerKey() {
  const envMap = loadEnvMap();
  const existing = String(process.env.API_SERVER_KEY ?? envMap.API_SERVER_KEY ?? "").trim();
  if (existing) {
    process.env.API_SERVER_KEY = existing;
    return { generated: false, key: existing };
  }

  const key = crypto.randomBytes(32).toString("hex");
  upsertEnvVars({ API_SERVER_KEY: key });
  process.env.API_SERVER_KEY = key;
  console.log(
    "[wrapper] Generated API_SERVER_KEY for the public HTTP API. View or rotate it under /setup → Optional — HTTP API.",
  );
  return { generated: true, key };
}
