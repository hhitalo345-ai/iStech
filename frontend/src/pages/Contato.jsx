import React, { useState } from "react";
import { api } from "../lib/api";
import { useSettings, waLink } from "../lib/settings";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { Instagram, MessageCircle, MapPin, Mail, Phone } from "lucide-react";

export default function Contato() {
  const settings = useSettings();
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
      <p className="text-[#F5D67A] text-sm uppercase tracking-widest mb-2">Contato</p>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">Vamos conversar</h1>

      <div className="mt-12 grid lg:grid-cols-2 gap-8">
        <form onSubmit={submit} className="is-card rounded-3xl p-8 space-y-4">
          <Input data-testid="contact-name" placeholder="Nome" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required className="bg-[#0A0A0A] border-[#262626] text-white" />
          <Input data-testid="contact-email" type="email" placeholder="E-mail" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} required className="bg-[#0A0A0A] border-[#262626] text-white" />
          <Input data-testid="contact-phone" placeholder="Telefone / WhatsApp" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} required className="bg-[#0A0A0A] border-[#262626] text-white" />
          <Input data-testid="contact-subject" placeholder="Assunto" value={f.subject} onChange={e => setF({ ...f, subject: e.target.value })} required className="bg-[#0A0A0A] border-[#262626] text-white" />
          <Textarea data-testid="contact-message" placeholder="Sua mensagem" rows={5} value={f.message} onChange={e => setF({ ...f, message: e.target.value })} required className="bg-[#0A0A0A] border-[#262626] text-white" />
          <Button data-testid="contact-submit" type="submit" disabled={loading} className="w-full btn-primary rounded-full">Enviar mensagem</Button>
        </form>

        <div className="space-y-4">
          <a href={waLink(settings, "Olá! Vim pela página de contato.")} target="_blank" rel="noreferrer" className="is-card rounded-2xl p-5 flex items-center gap-4">
            <MessageCircle size={24} className="text-[#25D366]" />
            <div><p className="text-xs text-[#A0A0A6]">WhatsApp</p><p className="font-medium">{settings?.whatsapp_display}</p></div>
          </a>
          <a href={settings?.instagram_url} target="_blank" rel="noreferrer" className="is-card rounded-2xl p-5 flex items-center gap-4">
            <Instagram size={24} className="text-[#D4AF37]" />
            <div><p className="text-xs text-[#A0A0A6]">Instagram</p><p className="font-medium">{settings?.instagram_handle}</p></div>
          </a>
          <div className="is-card rounded-2xl p-5 flex items-center gap-4">
            <Mail size={24} className="text-[#D4AF37]" />
            <div><p className="text-xs text-[#A0A0A6]">E-mail</p><p className="font-medium">{settings?.email}</p></div>
          </div>
          <div className="is-card rounded-2xl p-5 flex items-center gap-4">
            <MapPin size={24} className="text-[#D4AF37]" />
            <div><p className="text-xs text-[#A0A0A6]">Endereço</p><p className="font-medium">{settings?.address}</p></div>
          </div>
          <iframe
            data-testid="contact-map"
            src={settings?.map_embed}
            className="w-full h-64 rounded-2xl border border-[#262626]"
            title="Mapa iS Tech"
          />
        </div>
      </div>
    </div>
  );
}
