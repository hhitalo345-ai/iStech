import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useCart } from "../lib/cart";
import { toast } from "sonner";
import { ShoppingCart } from "lucide-react";

const CATEGORIES = [
  { id: "", label: "Todos" },
  { id: "capinhas", label: "Capinhas" },
  { id: "peliculas", label: "Películas" },
  { id: "carregadores", label: "Carregadores" },
  { id: "cabos", label: "Cabos" },
  { id: "fones", label: "Fones" },
  { id: "smartwatches", label: "Smartwatches" },
  { id: "caixas-som", label: "Caixas de som" },
  { id: "outros", label: "Outros" },
];

export default function Loja({ onOpenCart }) {
  const [products, setProducts] = useState([]);
  const [cat, setCat] = useState("");
  const { add } = useCart();

  useEffect(() => {
    const url = cat ? `/products?category=${cat}` : "/products";
    api.get(url).then((r) => setProducts(r.data));
  }, [cat]);

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
      <p className="text-[#F5D67A] text-sm uppercase tracking-widest mb-2">Loja</p>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">Acessórios premium</h1>

      <div className="mt-8 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            data-testid={`cat-${c.id || "todos"}`}
            onClick={() => setCat(c.id)}
            className={`px-4 py-2 rounded-full text-sm border transition-colors ${
              cat === c.id ? "bg-[#D4AF37] border-[#D4AF37] text-white" : "border-[#262626] text-[#A0A0A6] hover:border-[#D4AF37]"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((p) => (
          <div key={p.id} data-testid={`product-${p.id}`} className="is-card rounded-2xl overflow-hidden group">
            <div className="aspect-square overflow-hidden bg-[#1A1A1A]">
              <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-4">
              <p className="text-xs text-[#A0A0A6] uppercase">{p.category}</p>
              <h3 className="font-display text-sm font-semibold mt-1 line-clamp-2">{p.name}</h3>
              <p className="mt-3 font-display text-lg font-semibold">R$ {p.price.toFixed(2)}</p>
              <button
                data-testid={`add-to-cart-${p.id}`}
                onClick={() => { add(p); toast.success("Adicionado ao carrinho"); onOpenCart?.(); }}
                className="mt-3 w-full btn-primary rounded-full py-2 text-xs font-medium inline-flex items-center justify-center gap-1"
              >
                <ShoppingCart size={12} /> Adicionar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
