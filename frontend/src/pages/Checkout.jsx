import React, { useState } from "react";
import { useCart } from "../lib/cart";
import { api } from "../lib/api";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { QrCode, CreditCard, Barcode, CheckCircle2 } from "lucide-react";

export default function Checkout() {
  const { items, subtotal, clear } = useCart();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [form, setForm] = useState({
    customer_name: "", customer_email: "", customer_phone: "",
    cep: params.get("cep") || "", address: "",
  });
  const [method, setMethod] = useState("pix");
  const [freight, setFreight] = useState(null);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const calcFreight = async () => {
    const clean = form.cep.replace(/\D/g, "");
    if (clean.length !== 8) return;
    try {
      const { data } = await api.get(`/freight/${clean}`);
      setFreight(data);
      if (!form.address) setForm(p => ({ ...p, address: `${data.street || ""}, ${data.neighborhood || ""} — ${data.city}/${data.uf}` }));
    } catch (e) { toast.error("CEP inválido"); }
  };

  const total = subtotal + (freight?.shipping || 0);

  const finish = async () => {
    if (!form.customer_name || !form.customer_email || !form.customer_phone || !form.cep || !form.address) return toast.error("Preencha todos os dados");
    if (items.length === 0) return toast.error("Carrinho vazio");
    if (!freight) return toast.error("Calcule o frete");
    setLoading(true);
    try {
      const { data } = await api.post("/orders", {
        ...form,
        items: items.map(i => ({ product_id: i.product_id, name: i.name, qty: i.qty, price: i.price })),
        subtotal, shipping: freight.shipping, total,
        payment_method: method,
      });
      setOrder(data);
      clear();
      toast.success("Pedido criado com sucesso!");
    } catch (e) {
      toast.error("Erro ao finalizar pedido");
    } finally { setLoading(false); }
  };

  if (order) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16 text-center">
        <CheckCircle2 size={56} className="mx-auto text-[#0055FF]" />
        <h1 className="font-display text-4xl font-semibold mt-4">Pedido confirmado!</h1>
        <p className="text-[#A0A0AB] mt-2">Número do pedido: <b>{order.id.slice(0, 8).toUpperCase()}</b></p>
        <div className="mt-8 is-card rounded-3xl p-6 text-left">
          {order.payment_method === "pix" && (
            <>
              <p className="text-sm font-medium mb-2">Pague com Pix (código copia-e-cola):</p>
              <p data-testid="pix-code" className="text-xs bg-[#0D0D1A] p-3 rounded-lg break-all border border-[#2A2A35]">{order.pix_code}</p>
              <p className="text-xs text-[#7DF9FF] mt-2">⚠️ Integração Mercado Pago em modo demonstração (MOCKED).</p>
            </>
          )}
          {order.payment_method === "boleto" && (
            <>
              <p className="text-sm font-medium mb-2">Linha digitável do boleto:</p>
              <p data-testid="boleto-code" className="text-xs bg-[#0D0D1A] p-3 rounded-lg font-mono border border-[#2A2A35]">{order.boleto_code}</p>
              <p className="text-xs text-[#7DF9FF] mt-2">⚠️ Integração Mercado Pago em modo demonstração (MOCKED).</p>
            </>
          )}
          {order.payment_method === "cartao" && (
            <p className="text-sm">Pagamento por cartão em processamento. Você receberá a confirmação por e-mail. <span className="text-[#7DF9FF]">(MOCKED)</span></p>
          )}
        </div>
        <Link to="/" className="mt-8 inline-flex btn-primary rounded-full px-6 py-3 text-sm">Voltar à página inicial</Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 lg:px-8 py-16">
      <h1 className="font-display text-4xl font-semibold tracking-tight mb-8">Checkout</h1>

      {items.length === 0 ? (
        <div className="is-card rounded-2xl p-10 text-center text-[#A0A0AB]">
          Seu carrinho está vazio. <Link to="/loja" className="text-[#0055FF]">Ver produtos</Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="is-card rounded-3xl p-6 space-y-3">
              <h3 className="font-display text-xl font-semibold mb-2">Dados</h3>
              <Input data-testid="co-name" placeholder="Nome completo" value={form.customer_name} onChange={e => setForm({...form, customer_name: e.target.value})} className="bg-[#0D0D1A] border-[#2A2A35] text-white" />
              <Input data-testid="co-email" type="email" placeholder="E-mail" value={form.customer_email} onChange={e => setForm({...form, customer_email: e.target.value})} className="bg-[#0D0D1A] border-[#2A2A35] text-white" />
              <Input data-testid="co-phone" placeholder="Telefone / WhatsApp" value={form.customer_phone} onChange={e => setForm({...form, customer_phone: e.target.value})} className="bg-[#0D0D1A] border-[#2A2A35] text-white" />
              <div className="flex gap-2">
                <Input data-testid="co-cep" placeholder="CEP" value={form.cep} onChange={e => setForm({...form, cep: e.target.value})} onBlur={calcFreight} className="bg-[#0D0D1A] border-[#2A2A35] text-white" />
                <Button data-testid="co-calc" type="button" onClick={calcFreight} className="btn-primary rounded-full">Calcular</Button>
              </div>
              <Input data-testid="co-address" placeholder="Endereço completo (rua, número, complemento)" value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="bg-[#0D0D1A] border-[#2A2A35] text-white" />
            </div>

            <div className="is-card rounded-3xl p-6">
              <h3 className="font-display text-xl font-semibold mb-4">Forma de pagamento</h3>
              <div className="grid md:grid-cols-3 gap-3">
                {[
                  { id: "pix", label: "Pix", icon: QrCode, desc: "Instantâneo" },
                  { id: "cartao", label: "Cartão", icon: CreditCard, desc: "Até 12x" },
                  { id: "boleto", label: "Boleto", icon: Barcode, desc: "Até 3 dias" },
                ].map(m => (
                  <button
                    key={m.id}
                    data-testid={`pay-${m.id}`}
                    onClick={() => setMethod(m.id)}
                    className={`p-4 rounded-2xl border text-left transition-colors ${
                      method === m.id ? "border-[#0055FF] bg-[#0055FF]/10" : "border-[#2A2A35]"
                    }`}
                  >
                    <m.icon size={20} className="text-[#0055FF] mb-2" />
                    <p className="font-medium">{m.label}</p>
                    <p className="text-xs text-[#A0A0AB]">{m.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="is-card rounded-3xl p-6 h-fit sticky top-24">
            <h3 className="font-display text-xl font-semibold mb-4">Resumo</h3>
            <div className="space-y-2 text-sm">
              {items.map(i => (
                <div key={i.product_id} className="flex justify-between text-[#A0A0AB]">
                  <span>{i.qty}x {i.name}</span>
                  <span>R$ {(i.price * i.qty).toFixed(2)}</span>
                </div>
              ))}
              <hr className="border-[#2A2A35] my-3" />
              <div className="flex justify-between text-[#A0A0AB]"><span>Subtotal</span><span>R$ {subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-[#A0A0AB]"><span>Frete</span><span>R$ {(freight?.shipping || 0).toFixed(2)}</span></div>
              <div className="flex justify-between font-display text-xl font-semibold mt-2"><span>Total</span><span data-testid="co-total">R$ {total.toFixed(2)}</span></div>
            </div>
            <Button data-testid="co-finish" onClick={finish} disabled={loading} className="mt-6 w-full btn-primary rounded-full h-12">
              {loading ? "Processando..." : "Finalizar pedido"}
            </Button>
            <p className="mt-3 text-xs text-[#7DF9FF] text-center">Integração Mercado Pago em modo demonstração</p>
          </div>
        </div>
      )}
    </div>
  );
}
