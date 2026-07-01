import React, { useState } from "react";
import { api } from "../lib/api";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Search, CheckCircle2, Loader2 } from "lucide-react";

const STATUS_MAP = {
  recebido: "Recebido",
  diagnostico: "Em diagnóstico",
  aguardando_peca: "Aguardando peça",
  em_reparo: "Em reparo",
  testes: "Em testes",
  pronto: "Pronto para retirada",
  entregue: "Entregue",
};
const ORDER = ["recebido", "diagnostico", "aguardando_peca", "em_reparo", "testes", "pronto", "entregue"];

export default function Rastreio() {
  const [code, setCode] = useState("");
  const [repair, setRepair] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const search = async () => {
    if (!code.trim()) return;
    setError(""); setRepair(null); setLoading(true);
    try {
      const { data } = await api.get(`/repairs/${code.trim()}`);
      setRepair(data);
    } catch (e) {
      setError(e?.response?.data?.detail || "Código não encontrado");
    } finally { setLoading(false); }
  };

  const currentIdx = repair ? ORDER.indexOf(repair.status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-5 lg:px-8 py-16">
      <p className="text-[#F5D67A] text-sm uppercase tracking-widest mb-2">Rastreio de reparo</p>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">Acompanhe seu serviço</h1>
      <p className="mt-4 text-[#A0A0A6]">Digite o código que recebemos ao dar entrada no seu aparelho (ex: IS-000123).</p>

      <div className="mt-8 flex gap-3">
        <Input
          data-testid="repair-code"
          placeholder="IS-000123"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="bg-[#0A0A0A] border-[#262626] text-white text-lg h-14"
        />
        <Button data-testid="repair-search" onClick={search} disabled={loading} className="btn-primary rounded-full h-14 px-8">
          {loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
        </Button>
      </div>

      {error && <p data-testid="repair-error" className="mt-4 text-red-400 text-sm">{error}</p>}

      {repair && (
        <div data-testid="repair-details" className="mt-10 is-card rounded-3xl p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="text-xs text-[#A0A0A6]">Código</p>
              <p className="font-display text-2xl font-semibold">{repair.code}</p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#F5D67A] border border-[#D4AF37]/30">
              {STATUS_MAP[repair.status]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div><p className="text-[#A0A0A6] text-xs">Cliente</p><p>{repair.customer_name}</p></div>
            <div><p className="text-[#A0A0A6] text-xs">Aparelho</p><p>{repair.device}</p></div>
            <div className="col-span-2"><p className="text-[#A0A0A6] text-xs">Serviço</p><p>{repair.issue}</p></div>
            {repair.notes && <div className="col-span-2"><p className="text-[#A0A0A6] text-xs">Notas do técnico</p><p>{repair.notes}</p></div>}
          </div>

          <div className="mt-8">
            <p className="text-sm font-medium mb-4">Progresso</p>
            <div className="space-y-3">
              {ORDER.map((st, i) => (
                <div key={st} className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-full grid place-items-center ${i <= currentIdx ? "bg-[#D4AF37] text-white" : "bg-[#1A1A1A] text-[#A0A0A6] border border-[#262626]"}`}>
                    {i <= currentIdx ? <CheckCircle2 size={14} /> : <span className="text-[10px]">{i + 1}</span>}
                  </div>
                  <span className={i <= currentIdx ? "text-white" : "text-[#A0A0A6]"}>{STATUS_MAP[st]}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
