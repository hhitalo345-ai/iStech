import React, { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useCart } from "../lib/cart";
import { api } from "../lib/api";
import { X, Plus, Minus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

export default function CartDrawer({ open, onOpenChange }) {
  const { items, remove, setQty, subtotal, clear } = useCart();
  const [cep, setCep] = useState("");
  const [freight, setFreight] = useState(null);
  const [loadingFreight, setLoadingFreight] = useState(false);

  const calcFreight = async () => {
    const clean = cep.replace(/\D/g, "");
    if (clean.length !== 8) return toast.error("Informe um CEP válido");
    setLoadingFreight(true);
    try {
      const { data } = await api.get(`/freight/${clean}`);
      setFreight(data);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Erro ao calcular frete");
    } finally {
      setLoadingFreight(false);
    }
  };

  const total = subtotal + (freight?.shipping || 0);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        data-testid="cart-drawer"
        side="right"
        className="bg-[#0D0D1A] border-l border-[#2A2A35] text-white w-full sm:max-w-lg overflow-y-auto"
      >
        <SheetHeader>
          <SheetTitle className="font-display text-2xl text-white">Seu carrinho</SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="mt-16 text-center text-[#A0A0AB]">
            Carrinho vazio. <Link to="/loja" className="text-[#0055FF] underline">Ver produtos</Link>
          </div>
        ) : (
          <>
            <div className="mt-6 space-y-4">
              {items.map((i) => (
                <div key={i.product_id} data-testid={`cart-item-${i.product_id}`} className="flex gap-3 p-3 rounded-xl bg-[#12121A] border border-[#2A2A35]">
                  <img src={i.image} alt={i.name} className="w-16 h-16 rounded-lg object-cover" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{i.name}</p>
                    <p className="text-[#A0A0AB] text-xs mt-1">R$ {i.price.toFixed(2)}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <button onClick={() => setQty(i.product_id, i.qty - 1)} className="w-7 h-7 grid place-items-center rounded-full border border-[#2A2A35]"><Minus size={12} /></button>
                      <span className="text-sm w-6 text-center">{i.qty}</span>
                      <button onClick={() => setQty(i.product_id, i.qty + 1)} className="w-7 h-7 grid place-items-center rounded-full border border-[#2A2A35]"><Plus size={12} /></button>
                      <button onClick={() => remove(i.product_id)} className="ml-auto text-[#A0A0AB] hover:text-red-400"><X size={16} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 rounded-xl bg-[#12121A] border border-[#2A2A35]">
              <p className="text-sm font-medium mb-2">Calcular frete</p>
              <div className="flex gap-2">
                <Input
                  data-testid="cep-input"
                  placeholder="CEP (ex: 75845-000)"
                  value={cep}
                  onChange={(e) => setCep(e.target.value)}
                  className="bg-[#0D0D1A] border-[#2A2A35] text-white"
                />
                <Button data-testid="calc-freight-btn" onClick={calcFreight} disabled={loadingFreight} className="btn-primary rounded-full">
                  {loadingFreight ? <Loader2 className="animate-spin" size={16} /> : "Calcular"}
                </Button>
              </div>
              {freight && (
                <div data-testid="freight-result" className="mt-3 text-xs text-[#A0A0AB]">
                  <p>{freight.city} — {freight.uf}</p>
                  <p>Frete: <span className="text-white font-medium">R$ {freight.shipping.toFixed(2)}</span> · {freight.estimated_days} dias úteis</p>
                </div>
              )}
            </div>

            <div className="mt-6 space-y-1 text-sm">
              <div className="flex justify-between text-[#A0A0AB]"><span>Subtotal</span><span>R$ {subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-[#A0A0AB]"><span>Frete</span><span>R$ {(freight?.shipping || 0).toFixed(2)}</span></div>
              <div className="flex justify-between text-xl font-display font-semibold mt-2"><span>Total</span><span data-testid="cart-total">R$ {total.toFixed(2)}</span></div>
            </div>

            <div className="mt-6 flex gap-3">
              <Button variant="outline" onClick={clear} className="rounded-full border-[#2A2A35] text-white bg-transparent hover:bg-[#1A1A26]">Limpar</Button>
              <Link
                data-testid="checkout-link"
                to={`/checkout?cep=${cep.replace(/\D/g, "")}`}
                onClick={() => onOpenChange(false)}
                className="flex-1 btn-primary rounded-full py-3 text-center text-sm font-medium"
              >
                Finalizar compra
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
