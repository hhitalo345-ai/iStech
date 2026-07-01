import React, { useState } from "react";
import { api } from "../lib/api";
import { toast } from "sonner";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Textarea } from "../components/ui/textarea";
import { Monitor, HardDrive, Zap, Download, ShieldCheck, Printer, Mail, MessageCircle, Smartphone, Cpu, Bot, Search } from "lucide-react";

const SERVICES = [
  { id: "formatacao", name: "Formatação", price: 89, icon: Monitor, desc: "Formatação completa com backup dos seus arquivos importantes." },
  { id: "windows", name: "Instalação de Windows", price: 129, icon: Download, desc: "Instalação e ativação do Windows 10/11 original." },
  { id: "otimizacao", name: "Otimização", price: 59, icon: Zap, desc: "Deixe seu PC rápido novamente com nossa otimização profissional." },
  { id: "programas", name: "Instalação de programas", price: 39, icon: Download, desc: "Suite Office, navegadores, antivírus e programas essenciais." },
  { id: "virus", name: "Remoção de vírus", price: 79, icon: ShieldCheck, desc: "Análise completa e remoção de malwares e vírus." },
  { id: "impressora", name: "Configuração de impressoras", price: 49, icon: Printer, desc: "Instalação e configuração de qualquer marca de impressora." },
  { id: "email", name: "Configuração de e-mail", price: 39, icon: Mail, desc: "Outlook, Gmail, Thunderbird — pronto para uso." },
  { id: "whatsapp", name: "Configuração de WhatsApp", price: 29, icon: MessageCircle, desc: "WhatsApp Business, Web ou migração." },
  { id: "migracao", name: "Migração Android → iPhone", price: 99, icon: Smartphone, desc: "Todos os seus dados migrados com segurança." },
  { id: "google-apple", name: "Configuração Google/Apple", price: 39, icon: ShieldCheck, desc: "Contas configuradas e sincronizadas em qualquer dispositivo." },
  { id: "consultoria", name: "Consultoria compra celular", price: 49, icon: Search, desc: "Encontre o celular ideal para você e seu orçamento." },
  { id: "montagem-pc", name: "Montagem personalizada PC", price: 199, icon: Cpu, desc: "PC gamer, workstation ou básico — montado por especialistas." },
  { id: "ia", name: "Configuração de IA", price: 149, icon: Bot, desc: "ChatGPT, Claude, Copilot e automações com IA para seu dia a dia." },
  { id: "diagnostico-remoto", name: "Diagnóstico remoto", price: 0, icon: Search, desc: "Análise remota do seu problema antes de orçar." },
];

export default function Suporte() {
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ customer_name: "", customer_phone: "", customer_email: "", preferred_date: "", notes: "" });
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!selected) return toast.error("Selecione um serviço");
    if (!form.customer_name || !form.customer_email || !form.customer_phone || !form.preferred_date) return toast.error("Preencha todos os campos");
    setLoading(true);
    try {
      await api.post("/appointments", { ...form, service_id: selected.id, service_name: selected.name });
      toast.success("Agendamento realizado. Retornaremos em breve!");
      setSelected(null);
      setForm({ customer_name: "", customer_phone: "", customer_email: "", preferred_date: "", notes: "" });
    } catch (e) {
      toast.error("Erro ao agendar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
      <p className="text-[#F5D67A] text-sm uppercase tracking-widest mb-2">Suporte Online</p>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">Atendimento remoto</h1>
      <p className="mt-4 text-[#A0A0A6] max-w-2xl">Resolva seus problemas de tecnologia sem sair de casa. Rápido, seguro e transparente.</p>

      <div className="mt-12 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 grid md:grid-cols-2 gap-4">
          {SERVICES.map((s) => (
            <div key={s.id} data-testid={`support-${s.id}`} className="is-card rounded-2xl p-5">
              <s.icon size={22} className="text-[#D4AF37] mb-3" />
              <h3 className="font-display text-base font-semibold">{s.name}</h3>
              <p className="text-xs text-[#A0A0A6] mt-1">{s.desc}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm">
                  {s.price === 0 ? <span className="text-[#F5D67A]">Grátis</span> : <>a partir de <b>R$ {s.price}</b></>}
                </span>
                <button
                  data-testid={`schedule-${s.id}`}
                  onClick={() => setSelected(s)}
                  className="text-xs px-3 py-1.5 rounded-full bg-[#D4AF37] text-white font-medium"
                >
                  Agendar
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="is-card rounded-3xl p-6 h-fit sticky top-24">
          <h3 className="font-display text-2xl font-semibold mb-4">Agendar atendimento</h3>
          {selected ? (
            <>
              <p className="text-sm mb-4 p-3 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/20">
                Serviço: <b>{selected.name}</b>
              </p>
              <div className="space-y-3">
                <Input data-testid="app-name" placeholder="Seu nome" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} className="bg-[#0A0A0A] border-[#262626] text-white" />
                <Input data-testid="app-phone" placeholder="WhatsApp" value={form.customer_phone} onChange={(e) => setForm({ ...form, customer_phone: e.target.value })} className="bg-[#0A0A0A] border-[#262626] text-white" />
                <Input data-testid="app-email" type="email" placeholder="E-mail" value={form.customer_email} onChange={(e) => setForm({ ...form, customer_email: e.target.value })} className="bg-[#0A0A0A] border-[#262626] text-white" />
                <Input data-testid="app-date" type="datetime-local" value={form.preferred_date} onChange={(e) => setForm({ ...form, preferred_date: e.target.value })} className="bg-[#0A0A0A] border-[#262626] text-white" />
                <Textarea data-testid="app-notes" placeholder="Descreva o problema (opcional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="bg-[#0A0A0A] border-[#262626] text-white" />
                <Button data-testid="app-submit" onClick={submit} disabled={loading} className="w-full btn-primary rounded-full">Confirmar agendamento</Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-[#A0A0A6]">Selecione um serviço ao lado para começar.</p>
          )}
        </div>
      </div>
    </div>
  );
}
