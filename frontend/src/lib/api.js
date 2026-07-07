import axios from "axios";

const BACKEND = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND}/api`;

export const api = axios.create({ baseURL: API });

// Kept for backward compat — dynamic values come from useSettings()
export const WHATSAPP = "5564999990000";
export const WHATSAPP_LINK = (msg = "") =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

export const CONTACT = {
  phone: "(64) 99999-0000",
  email: "contato@istech.com.br",
  instagram: "https://instagram.com/istech.oficial",
  address: "Av. Tecnologia, 100 — Cachoeira Alta, GO",
  mapEmbed: "https://www.google.com/maps?q=Cachoeira+Alta+GO&output=embed",
};
