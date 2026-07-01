import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { LogOut, Loader2 } from "lucide-react";

const TOKEN_KEY = "istech_admin_token";
const getToken = () => localStorage.getItem(TOKEN_KEY);
const setToken = (t) => localStorage.setItem(TOKEN_KEY, t);
const clearToken = () => localStorage.removeItem(TOKEN_KEY);
const authHeader = () => ({ Authorization: `Bearer ${getToken()}` });

export function AdminLogin() {
  const [f, setF] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", f);
      setToken(data.token);
      toast.success("Bem-vindo, " + data.user.name);
      nav("/admin");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "Erro no login");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid place-items-center px-5">
      <form onSubmit={submit} data-testid="admin-login-form" className="is-card rounded-3xl p-8 w-full max-w-md space-y-4">
        <h1 className="font-display text-3xl font-semibold">Painel iS Tech</h1>
        <p className="text-sm text-[#A0A0A6]">Acesso restrito à administração.</p>
        <Input data-testid="login-email" type="email" placeholder="E-mail" value={f.email} onChange={e => setF({...f, email: e.target.value})} required className="bg-[#0A0A0A] border-[#262626] text-white" />
        <Input data-testid="login-password" type="password" placeholder="Senha" value={f.password} onChange={e => setF({...f, password: e.target.value})} required className="bg-[#0A0A0A] border-[#262626] text-white" />
        <Button data-testid="login-submit" type="submit" disabled={loading} className="w-full btn-primary rounded-full">
          {loading ? <Loader2 className="animate-spin" size={16} /> : "Entrar"}
        </Button>
      </form>
    </div>
  );
}

const STATUS = ["recebido", "diagnostico", "aguardando_peca", "em_reparo", "testes", "pronto", "entregue"];

export function AdminDashboard() {
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [repairs, setRepairs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [products, setProducts] = useState([]);
  const nav = useNavigate();

  const loadAll = async () => {
    try {
      const [o, r, m, a, p] = await Promise.all([
        api.get("/admin/orders", { headers: authHeader() }),
        api.get("/admin/repairs", { headers: authHeader() }),
        api.get("/admin/messages", { headers: authHeader() }),
        api.get("/admin/appointments", { headers: authHeader() }),
        api.get("/admin/products", { headers: authHeader() }),
      ]);
      setOrders(o.data); setRepairs(r.data); setMessages(m.data); setAppointments(a.data); setProducts(p.data);
    } catch (e) {
      if (e?.response?.status === 401) { clearToken(); nav("/admin/login"); }
    }
  };

  useEffect(() => {
    if (!getToken()) { nav("/admin/login"); return; }
    loadAll();
  }, []);

  const logout = () => { clearToken(); nav("/admin/login"); };

  const updateOrder = async (id, status) => {
    await api.patch(`/admin/orders/${id}`, { status }, { headers: authHeader() });
    toast.success("Pedido atualizado");
    loadAll();
  };

  const updateRepair = async (code, status) => {
    await api.patch(`/repairs/${code}`, { status }, { headers: authHeader() });
    toast.success("Status atualizado");
    loadAll();
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Excluir produto?")) return;
    await api.delete(`/admin/products/${id}`, { headers: authHeader() });
    toast.success("Produto excluído");
    loadAll();
  };

  const tabs = [
    { id: "orders", label: "Pedidos", count: orders.length },
    { id: "repairs", label: "Reparos", count: repairs.length },
    { id: "appointments", label: "Agendamentos", count: appointments.length },
    { id: "messages", label: "Mensagens", count: messages.length },
    { id: "products", label: "Produtos", count: products.length },
  ];

  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[#D4AF37] text-sm uppercase tracking-widest">Painel Admin</p>
          <h1 className="font-display text-4xl font-semibold">iS Tech · Administração</h1>
        </div>
        <Button data-testid="admin-logout" onClick={logout} variant="outline" className="rounded-full border-[#262626] bg-transparent text-white hover:bg-[#1A1A1A]">
          <LogOut size={14} className="mr-2" /> Sair
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6 border-b border-[#262626] pb-2">
        {tabs.map(t => (
          <button
            key={t.id}
            data-testid={`tab-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-sm transition-colors ${
              tab === t.id ? "bg-[#D4AF37] text-black font-medium" : "text-[#A0A0A6] hover:text-white"
            }`}
          >
            {t.label} <span className="opacity-60">({t.count})</span>
          </button>
        ))}
      </div>

      {tab === "orders" && (
        <div className="space-y-3">
          {orders.length === 0 && <p className="text-[#A0A0A6] text-sm">Nenhum pedido ainda.</p>}
          {orders.map(o => (
            <div key={o.id} className="is-card rounded-2xl p-5">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="text-xs text-[#A0A0A6]">{new Date(o.created_at).toLocaleString("pt-BR")}</p>
                  <p className="font-medium">{o.customer_name} · {o.customer_email}</p>
                  <p className="text-sm text-[#A0A0A6]">{o.items.length} item(s) · R$ {o.total.toFixed(2)} · {o.payment_method}</p>
                </div>
                <select value={o.status} onChange={e => updateOrder(o.id, e.target.value)} className="h-9 rounded-lg bg-[#0A0A0A] border border-[#262626] px-3 text-sm">
                  {["pending", "paid", "shipped", "delivered", "cancelled"].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "repairs" && (
        <div className="space-y-3">
          {repairs.map(r => (
            <div key={r.id} className="is-card rounded-2xl p-5">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-semibold">{r.code}</p>
                  <p className="text-sm">{r.customer_name} · {r.device}</p>
                  <p className="text-sm text-[#A0A0A6]">{r.issue}</p>
                </div>
                <select value={r.status} onChange={e => updateRepair(r.code, e.target.value)} className="h-9 rounded-lg bg-[#0A0A0A] border border-[#262626] px-3 text-sm">
                  {STATUS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "appointments" && (
        <div className="space-y-3">
          {appointments.map(a => (
            <div key={a.id} className="is-card rounded-2xl p-5">
              <p className="text-xs text-[#A0A0A6]">{new Date(a.created_at).toLocaleString("pt-BR")}</p>
              <p className="font-medium">{a.customer_name} · {a.service_name}</p>
              <p className="text-sm text-[#A0A0A6]">Data preferida: {a.preferred_date} · {a.customer_phone} · {a.customer_email}</p>
              {a.notes && <p className="text-sm mt-2">{a.notes}</p>}
            </div>
          ))}
        </div>
      )}

      {tab === "messages" && (
        <div className="space-y-3">
          {messages.map(m => (
            <div key={m.id} className="is-card rounded-2xl p-5">
              <p className="text-xs text-[#A0A0A6]">{new Date(m.created_at).toLocaleString("pt-BR")}</p>
              <p className="font-medium">{m.name} · {m.email} · {m.phone}</p>
              <p className="text-sm text-[#D4AF37]">Assunto: {m.subject}</p>
              <p className="text-sm mt-2">{m.message}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "products" && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map(p => (
            <div key={p.id} className="is-card rounded-2xl p-4">
              <img src={p.image} className="w-full aspect-square object-cover rounded-xl mb-3" alt="" />
              <p className="text-xs text-[#A0A0A6] uppercase">{p.category}</p>
              <p className="font-medium text-sm">{p.name}</p>
              <p className="text-[#D4AF37] font-semibold mt-1">R$ {p.price.toFixed(2)}</p>
              <p className="text-xs text-[#A0A0A6]">Estoque: {p.stock}</p>
              <Button onClick={() => deleteProduct(p.id)} variant="outline" className="mt-3 w-full rounded-full border-red-500/40 text-red-400 bg-transparent hover:bg-red-500/10">Excluir</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
