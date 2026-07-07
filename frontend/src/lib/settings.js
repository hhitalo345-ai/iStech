import { useEffect, useState } from "react";
import { api } from "./api";

let cached = null;
let subscribers = new Set();

export async function loadSettings() {
  if (cached) return cached;
  try {
    const { data } = await api.get("/settings");
    cached = data;
    subscribers.forEach((fn) => fn(cached));
    return cached;
  } catch {
    cached = {
      whatsapp: "5564999990000",
      whatsapp_display: "(64) 99999-0000",
      email: "contato@istech.com.br",
      instagram_url: "https://instagram.com/istech.oficial",
      instagram_handle: "@istech.oficial",
      address: "Av. Tecnologia, 100 — Cachoeira Alta, GO",
      map_embed: "https://www.google.com/maps?q=Cachoeira+Alta+GO&output=embed",
    };
    return cached;
  }
}

export function invalidateSettings() {
  cached = null;
  loadSettings();
}

export function useSettings() {
  const [s, setS] = useState(cached);
  useEffect(() => {
    if (!cached) loadSettings().then(setS);
    else setS(cached);
    const fn = (v) => setS(v);
    subscribers.add(fn);
    return () => subscribers.delete(fn);
  }, []);
  return s;
}

export const waLink = (settings, msg = "") =>
  `https://wa.me/${settings?.whatsapp || "5564999990000"}?text=${encodeURIComponent(msg)}`;
