import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { ShieldCheck, CheckCircle2 } from "lucide-react";
import { useSettings, waLink } from "../lib/settings";

export default function ISSelect() {
  const settings = useSettings();
  const [phones, setPhones] = useState([]);
  useEffect(() => { api.get("/used-phones").then(r => setPhones(r.data)); }, []);

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
      <p className="text-[#F5D67A] text-sm uppercase tracking-widest mb-2">iS Select</p>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">Seminovos com garantia</h1>
      <p className="mt-4 text-[#A0A0A6] max-w-2xl">Aparelhos revisados, testados e certificados pela nossa equipe técnica. Parcelamento em até 12x sem juros.</p>

      <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {phones.map((p) => (
          <div key={p.id} data-testid={`phone-${p.id}`} className="is-card rounded-3xl overflow-hidden">
            <img src={p.images[0]} alt={p.model} className="w-full aspect-square object-cover" />
            <div className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-xs text-[#A0A0A6]">{p.brand}</p>
                  <h3 className="font-display text-xl font-semibold">{p.model}</h3>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-[#D4AF37]/15 text-[#F5D67A] border border-[#D4AF37]/30">
                  {p.condition}
                </span>
              </div>
              <p className="text-xs text-[#A0A0A6]">{p.storage} · {p.color}</p>
              <ul className="mt-3 space-y-1">
                {p.specs.slice(0, 3).map((s, i) => (
                  <li key={i} className="text-xs text-[#A0A0A6] flex items-center gap-2"><CheckCircle2 size={12} className="text-[#D4AF37]" /> {s}</li>
                ))}
              </ul>
              <div className="mt-5 flex items-center gap-2 text-xs text-[#F5D67A]">
                <ShieldCheck size={14} /> {p.warranty}
              </div>
              <div className="mt-4">
                <p className="font-display text-2xl font-semibold">R$ {p.price.toFixed(2)}</p>
                <p className="text-xs text-[#A0A0A6]">{p.installments}</p>
              </div>
              <a
                data-testid={`phone-buy-${p.id}`}
                href={waLink(settings, `Olá! Tenho interesse no ${p.brand} ${p.model} ${p.storage}.`)}
                target="_blank" rel="noreferrer"
                className="mt-5 block text-center btn-primary rounded-full py-2.5 text-sm font-medium"
              >
                Falar sobre este aparelho
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
