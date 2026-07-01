import React, { useState } from "react";
import { api } from "../lib/api";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Button } from "../components/ui/button";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

const SYMPTOMS = [
  "Tela quebrada", "Não liga", "Bateria descarrega rápido", "Superaquecimento",
  "Não carrega", "Sem som", "Câmera embaçada", "Travando", "Molhou",
  "Sem sinal", "Botões não funcionam", "Riscos na tela",
];

export default function Diagnostico() {
  const [f, setF] = useState({
    device_type: "smartphone", brand: "", model: "",
    symptoms: [], when_started: "hoje",
    dropped_or_wet: "nao", additional_info: "",
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const toggleSymptom = (s) => {
    setF((p) => ({ ...p, symptoms: p.symptoms.includes(s) ? p.symptoms.filter(x => x !== s) : [...p.symptoms, s] }));
  };

  const submit = async () => {
    if (!f.brand || !f.model || f.symptoms.length === 0) return toast.error("Preencha marca, modelo e ao menos 1 sintoma.");
    setLoading(true); setResult(null);
    try {
      const { data } = await api.post("/ai/diagnostic", f);
      setResult(data);
    } catch (e) {
      toast.error("Erro no diagnóstico. Tente novamente.");
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-16">
      <div className="flex items-center gap-2 text-[#7DF9FF] text-sm uppercase tracking-widest mb-2">
        <Sparkles size={14} /> Diagnóstico Inteligente
      </div>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">Descubra o que seu aparelho tem</h1>
      <p className="mt-4 text-[#A0A0AB] max-w-2xl">Nossa IA analisa os sintomas do seu aparelho e gera uma estimativa do problema e do valor de reparo em segundos.</p>

      <div className="mt-10 is-card rounded-3xl p-6 md:p-8 space-y-5">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-[#A0A0AB]">Tipo de aparelho</label>
            <select data-testid="diag-type" value={f.device_type} onChange={e => setF({...f, device_type: e.target.value})} className="mt-2 w-full h-10 rounded-lg bg-[#0D0D1A] border border-[#2A2A35] px-3 text-white text-sm">
              <option value="smartphone">Smartphone</option>
              <option value="notebook">Notebook</option>
              <option value="tablet">Tablet</option>
              <option value="desktop">Desktop</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-[#A0A0AB]">Marca</label>
            <Input data-testid="diag-brand" placeholder="Ex: Apple, Samsung..." value={f.brand} onChange={e => setF({...f, brand: e.target.value})} className="mt-2 bg-[#0D0D1A] border-[#2A2A35] text-white" />
          </div>
          <div>
            <label className="text-xs text-[#A0A0AB]">Modelo</label>
            <Input data-testid="diag-model" placeholder="Ex: iPhone 13, Galaxy S22..." value={f.model} onChange={e => setF({...f, model: e.target.value})} className="mt-2 bg-[#0D0D1A] border-[#2A2A35] text-white" />
          </div>
        </div>

        <div>
          <label className="text-xs text-[#A0A0AB]">Sintomas (selecione todos que se aplicam)</label>
          <div className="mt-2 flex flex-wrap gap-2">
            {SYMPTOMS.map(s => (
              <button
                key={s}
                data-testid={`sym-${s.replace(/\s+/g, "-").toLowerCase()}`}
                onClick={() => toggleSymptom(s)}
                className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${
                  f.symptoms.includes(s) ? "bg-[#0055FF] border-[#0055FF] text-white" : "border-[#2A2A35] text-[#A0A0AB] hover:border-[#0055FF]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-[#A0A0AB]">Quando começou?</label>
            <select data-testid="diag-when" value={f.when_started} onChange={e => setF({...f, when_started: e.target.value})} className="mt-2 w-full h-10 rounded-lg bg-[#0D0D1A] border border-[#2A2A35] px-3 text-white text-sm">
              <option value="hoje">Hoje</option>
              <option value="essa-semana">Essa semana</option>
              <option value="esse-mes">Esse mês</option>
              <option value="mais-de-um-mes">Há mais de um mês</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-[#A0A0AB]">Sofreu queda ou molhou?</label>
            <select data-testid="diag-damage" value={f.dropped_or_wet} onChange={e => setF({...f, dropped_or_wet: e.target.value})} className="mt-2 w-full h-10 rounded-lg bg-[#0D0D1A] border border-[#2A2A35] px-3 text-white text-sm">
              <option value="nao">Não</option>
              <option value="caiu">Sofreu queda</option>
              <option value="molhou">Contato com líquido</option>
              <option value="ambos">Ambos</option>
            </select>
          </div>
        </div>

        <Textarea data-testid="diag-info" placeholder="Informações adicionais (opcional)" value={f.additional_info} onChange={e => setF({...f, additional_info: e.target.value})} className="bg-[#0D0D1A] border-[#2A2A35] text-white" />

        <Button data-testid="diag-submit" onClick={submit} disabled={loading} className="w-full btn-primary rounded-full h-12">
          {loading ? <><Loader2 className="animate-spin mr-2" size={16} /> Analisando com IA...</> : <><Sparkles size={16} className="mr-2" /> Gerar diagnóstico</>}
        </Button>
      </div>

      {result && (
        <div data-testid="diag-result" className="mt-10 tracing-border rounded-3xl p-8">
          <div className="flex items-center gap-2 text-[#7DF9FF] text-xs uppercase tracking-widest">
            <Sparkles size={12} /> Resultado da análise
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold">{result.likely_problem}</h2>

          <div className="mt-6 grid md:grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-[#A0A0AB] mb-2">Causas prováveis</p>
              <ul className="space-y-1 text-sm">
                {result.probable_causes.map((c, i) => <li key={i} className="text-[#F5F5F7]">• {c}</li>)}
              </ul>
            </div>
            <div className="space-y-3">
              {result.estimated_max > 0 && (
                <div>
                  <p className="text-xs text-[#A0A0AB]">Estimativa do reparo</p>
                  <p className="font-display text-3xl font-semibold text-[#0055FF]">R$ {result.estimated_min.toFixed(2)} — R$ {result.estimated_max.toFixed(2)}</p>
                </div>
              )}
              <div className="flex gap-3 text-xs">
                <span className="px-3 py-1 rounded-full bg-[#0055FF]/15 text-[#7DF9FF] border border-[#0055FF]/30">Urgência: {result.urgency}</span>
                <span className="px-3 py-1 rounded-full bg-[#12121A] border border-[#2A2A35]">Confiança: {result.confidence}</span>
              </div>
            </div>
          </div>

          <p className="mt-6 text-sm text-[#F5F5F7]"><b>Recomendação:</b> {result.recommendation}</p>

          <div className="mt-6 flex items-start gap-2 p-4 rounded-xl bg-[#1A1A26] border border-[#2A2A35]">
            <AlertCircle size={16} className="text-[#7DF9FF] shrink-0 mt-0.5" />
            <p className="text-xs text-[#A0A0AB]">{result.disclaimer}</p>
          </div>
        </div>
      )}
    </div>
  );
}
