import React, { useState } from "react";
import { api, CONTACT, WHATSAPP_LINK } from "../lib/api";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { Instagram, MessageCircle, MapPin, Mail, Phone } from "lucide-react";

export default function Contato() {
  const [f, setF] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/contact", f);
      toast.success("Mensagem enviada. Retornaremos em breve!");
      setF({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      toast.error("Erro ao enviar. Tente novamente.");
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
      <p className="text-[#7DF9FF] text-sm uppercase tracking-widest mb-2">Contato</p>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">Vamos conversar</h1>

      <div className="mt-12 grid lg:grid-cols-2 gap-8">
        <form onSubmit={submit} className="is-card rounded-3xl p-8 space-y-4">
          <Input data-testid="contact-name" placeholder="Nome" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required className="bg-[#0D0D1A] border-[#2A2A35] text-white" />
          <Input data-testid="contact-email" type="email" placeholder="E-mail" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} required className="bg-[#0D0D1A] border-[#2A2A35] text-white" />
          <Input data-testid="contact-phone" placeholder="Telefone / WhatsApp" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} required className="bg-[#0D0D1A] border-[#2A2A35] text-white" />
          <Input data-testid="contact-subject" placeholder="Assunto" value={f.subject} onChange={e => setF({ ...f, subject: e.target.value })} required className="bg-[#0D0D1A] border-[#2A2A35] text-white" />
          <Textarea data-testid="contact-message" placeholder="Sua mensagem" rows={5} value={f.message} onChange={e => setF({ ...f, message: e.target.value })} required className="bg-[#0D0D1A] border-[#2A2A35] text-white" />
          <Button data-testid="contact-submit" type="submit" disabled={loading} className="w-full btn-primary rounded-full">Enviar mensagem</Button>
        </form>

        <div className="space-y-4">
          <a href={WHATSAPP_LINK("Olá! Vim pela página de contato.")} target="_blank" rel="noreferrer" className="is-card rounded-2xl p-5 flex items-center gap-4">
            <MessageCircle size={24} className="text-[#25D366]" />
            <div><p className="text-xs text-[#A0A0AB]">WhatsApp</p><p className="font-medium">{CONTACT.phone}</p></div>
          </a>
          <a href={CONTACT.instagram} target="_blank" rel="noreferrer" className="is-card rounded-2xl p-5 flex items-center gap-4">
            <Instagram size={24} className="text-[#0055FF]" />
            <div><p className="text-xs text-[#A0A0AB]">Instagram</p><p className="font-medium">@istech.oficial</p></div>
          </a>
          <div className="is-card rounded-2xl p-5 flex items-center gap-4">
            <Mail size={24} className="text-[#0055FF]" />
            <div><p className="text-xs text-[#A0A0AB]">E-mail</p><p className="font-medium">{CONTACT.email}</p></div>
          </div>
          <div className="is-card rounded-2xl p-5 flex items-center gap-4">
            <MapPin size={24} className="text-[#0055FF]" />
            <div><p className="text-xs text-[#A0A0AB]">Endereço</p><p className="font-medium">{CONTACT.address}</p></div>
          </div>
          <iframe
            data-testid="contact-map"
            src={CONTACT.mapEmbed}
            className="w-full h-64 rounded-2xl border border-[#2A2A35]"
            title="Mapa iS Tech"
          />
        </div>
      </div>
    </div>
  );
}
