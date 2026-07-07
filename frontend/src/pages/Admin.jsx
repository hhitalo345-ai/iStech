import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { toast } from "sonner";
import { LogOut, Loader2, Plus } from "lucide-react";
import { invalidateSettings } from "../lib/settings";
import { Textarea } from "../components/ui/textarea";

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
  const [phones, setPhones] = useState([]);
  const [settings, setSettings] = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddPhone, setShowAddPhone] = useState(false);
  const nav = useNavigate();

  const loadAll = async () => {
    try {
      const [o, r, m, a, p, ph, s] = await Promise.all([
        api.get("/admin/orders", { headers: authHeader() }),
        api.get("/admin/repairs", { headers: authHeader() }),
        api.get("/admin/messages", { headers: authHeader() }),
        api.get("/admin/appointments", { headers: authHeader() }),
        api.get("/admin/products", { headers: authHeader() }),
        api.get("/admin/used-phones", { headers: authHeader() }),
        api.get("/settings"),
      ]);
      setOrders(o.data); setRepairs(r.data); setMessages(m.data);
      setAppointments(a.data); setProducts(p.data); setPhones(ph.data); setSettings(s.data);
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
    { id: "phones", label: "Seminovos", count: phones.length },
    { id: "settings", label: "Configurações", count: null },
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
            {t.label} {t.count !== null && <span className="opacity-60">({t.count})</span>}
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
        <>
          <Button onClick={() => setShowAddProduct(true)} className="mb-4 btn-primary rounded-full"><Plus size={14} className="mr-1" /> Novo produto</Button>
          {showAddProduct && <ProductForm onClose={() => setShowAddProduct(false)} onDone={loadAll} />}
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
        </>
      )}

      {tab === "phones" && (
        <>
          <Button onClick={() => setShowAddPhone(true)} className="mb-4 btn-primary rounded-full"><Plus size={14} className="mr-1" /> Novo seminovo</Button>
          {showAddPhone && <PhoneForm onClose={() => setShowAddPhone(false)} onDone={loadAll} />}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {phones.map(p => (
              <div key={p.id} className="is-card rounded-2xl p-4">
                <img src={p.images[0]} className="w-full aspect-square object-cover rounded-xl mb-3" alt="" />
                <p className="text-xs text-[#A0A0A6] uppercase">{p.brand}</p>
                <p className="font-medium text-sm">{p.model} — {p.storage}</p>
                <p className="text-[#D4AF37] font-semibold mt-1">R$ {p.price.toFixed(2)}</p>
                <p className="text-xs text-[#A0A0A6]">Cor: {p.color} · Estado: {p.condition}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "settings" && settings && (
        <SettingsForm current={settings} onDone={loadAll} />
      )}
    </div>
  );
}

function ProductForm({ onClose, onDone }) {
  const [f, setF] = useState({ name: "", category: "capinhas", description: "", price: 0, image: "", stock: 10, featured: false });
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (!f.name || !f.image || !f.price) return toast.error("Preencha nome, imagem e preço");
    setLoading(true);
    try {
      await api.post("/products", { ...f, price: parseFloat(f.price), stock: parseInt(f.stock) }, { headers: authHeader() });
      toast.success("Produto adicionado!");
      onClose(); onDone();
    } catch (e) { toast.error("Erro ao criar"); }
    finally { setLoading(false); }
  };
  return (
    <div className="is-card rounded-2xl p-6 mb-4 space-y-3">
      <h3 className="font-display text-xl font-semibold">Novo produto</h3>
      <Input placeholder="Nome" value={f.name} onChange={e => setF({...f, name: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
      <select value={f.category} onChange={e => setF({...f, category: e.target.value})} className="w-full h-10 rounded-lg bg-[#0A0A0A] border border-[#262626] px-3 text-white text-sm">
        {["capinhas","peliculas","carregadores","cabos","fones","smartwatches","caixas-som","outros"].map(c => <option key={c} value={c}>{c}</option>)}
      </select>
      <Textarea placeholder="Descrição" value={f.description} onChange={e => setF({...f, description: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
      <Input placeholder="URL da imagem" value={f.image} onChange={e => setF({...f, image: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
      <div className="grid grid-cols-2 gap-3">
        <Input placeholder="Preço" type="number" step="0.01" value={f.price} onChange={e => setF({...f, price: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
        <Input placeholder="Estoque" type="number" value={f.stock} onChange={e => setF({...f, stock: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
      </div>
      <div className="flex gap-3">
        <Button onClick={submit} disabled={loading} className="btn-primary rounded-full flex-1">Adicionar</Button>
        <Button onClick={onClose} variant="outline" className="rounded-full border-[#262626] bg-transparent text-white">Cancelar</Button>
      </div>
    </div>
  );
}

function PhoneForm({ onClose, onDone }) {
  const [f, setF] = useState({
    model: "", brand: "", storage: "", color: "", condition: "excelente",
    price: 0, installments: "12x sem juros", warranty: "90 dias iS Tech",
    images: "", specs: "",
  });
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (!f.model || !f.brand || !f.price || !f.images) return toast.error("Preencha modelo, marca, preço e imagem");
    setLoading(true);
    try {
      await api.post("/used-phones", {
        ...f,
        price: parseFloat(f.price),
        images: f.images.split("\n").map(s => s.trim()).filter(Boolean),
        specs: f.specs.split("\n").map(s => s.trim()).filter(Boolean),
      }, { headers: authHeader() });
      toast.success("Seminovo publicado!");
      onClose(); onDone();
    } catch (e) { toast.error("Erro ao publicar"); }
    finally { setLoading(false); }
  };
  return (
    <div className="is-card rounded-2xl p-6 mb-4 space-y-3">
      <h3 className="font-display text-xl font-semibold">Novo seminovo</h3>
      <div className="grid grid-cols-2 gap-3">
        <Input placeholder="Marca (Apple, Samsung...)" value={f.brand} onChange={e => setF({...f, brand: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
        <Input placeholder="Modelo (iPhone 13)" value={f.model} onChange={e => setF({...f, model: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
        <Input placeholder="Armazenamento (128GB)" value={f.storage} onChange={e => setF({...f, storage: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
        <Input placeholder="Cor" value={f.color} onChange={e => setF({...f, color: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
        <select value={f.condition} onChange={e => setF({...f, condition: e.target.value})} className="h-10 rounded-lg bg-[#0A0A0A] border border-[#262626] px-3 text-white text-sm">
          <option value="excelente">excelente</option>
          <option value="muito bom">muito bom</option>
          <option value="bom">bom</option>
        </select>
        <Input placeholder="Preço" type="number" step="0.01" value={f.price} onChange={e => setF({...f, price: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
        <Input placeholder="Parcelamento" value={f.installments} onChange={e => setF({...f, installments: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
        <Input placeholder="Garantia" value={f.warranty} onChange={e => setF({...f, warranty: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
      </div>
      <Textarea placeholder="URLs das imagens (uma por linha)" rows={3} value={f.images} onChange={e => setF({...f, images: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
      <Textarea placeholder="Especificações (uma por linha)" rows={4} value={f.specs} onChange={e => setF({...f, specs: e.target.value})} className="bg-[#0A0A0A] border-[#262626] text-white" />
      <div className="flex gap-3">
        <Button onClick={submit} disabled={loading} className="btn-primary rounded-full flex-1">Publicar</Button>
        <Button onClick={onClose} variant="outline" className="rounded-full border-[#262626] bg-transparent text-white">Cancelar</Button>
      </div>
    </div>
  );
}

function SettingsForm({ current, onDone }) {
  const [f, setF] = useState(current);
  const [loading, setLoading] = useState(false);
  const save = async () => {
    setLoading(true);
    try {
      await api.put("/settings", f, { headers: authHeader() });
      invalidateSettings();
      toast.success("Configurações atualizadas!");
      onDone();
    } catch (e) { toast.error("Erro ao salvar"); }
    finally { setLoading(false); }
  };
  return (
    <div className="is-card rounded-3xl p-6 max-w-2xl space-y-4">
      <h3 className="font-display text-2xl font-semibold">Contatos e integrações</h3>
      <p className="text-sm text-[#A0A0A6]">Estas configurações aparecem no site inteiro: botões de WhatsApp, rodapé, página de contato, mapa etc.</p>

      <div>
        <label className="text-xs text-[#A0A0A6]">WhatsApp (só números, com DDD e DDI 55)</label>
        <Input placeholder="5564999990000" value={f.whatsapp} onChange={e => setF({...f, whatsapp: e.target.value.replace(/\D/g, "")})} className="mt-1 bg-[#0A0A0A] border-[#262626] text-white" />
        <p className="text-xs text-[#A0A0A6] mt-1">Exemplo: <b>5564999990000</b> (Brasil + DDD 64 + número).</p>
      </div>

      <div>
        <label className="text-xs text-[#A0A0A6]">Como o WhatsApp aparece exibido</label>
        <Input placeholder="(64) 99999-0000" value={f.whatsapp_display} onChange={e => setF({...f, whatsapp_display: e.target.value})} className="mt-1 bg-[#0A0A0A] border-[#262626] text-white" />
      </div>

      <div>
        <label className="text-xs text-[#A0A0A6]">E-mail</label>
        <Input value={f.email} onChange={e => setF({...f, email: e.target.value})} className="mt-1 bg-[#0A0A0A] border-[#262626] text-white" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-[#A0A0A6]">Instagram (URL completa)</label>
          <Input value={f.instagram_url} onChange={e => setF({...f, instagram_url: e.target.value})} className="mt-1 bg-[#0A0A0A] border-[#262626] text-white" />
        </div>
        <div>
          <label className="text-xs text-[#A0A0A6]">Instagram (@)</label>
          <Input value={f.instagram_handle} onChange={e => setF({...f, instagram_handle: e.target.value})} className="mt-1 bg-[#0A0A0A] border-[#262626] text-white" />
        </div>
      </div>

      <div>
        <label className="text-xs text-[#A0A0A6]">Endereço</label>
        <Input value={f.address} onChange={e => setF({...f, address: e.target.value})} className="mt-1 bg-[#0A0A0A] border-[#262626] text-white" />
      </div>

      <div>
        <label className="text-xs text-[#A0A0A6]">Google Maps (URL de embed — modo Incorporar mapa)</label>
        <Textarea rows={2} value={f.map_embed} onChange={e => setF({...f, map_embed: e.target.value})} className="mt-1 bg-[#0A0A0A] border-[#262626] text-white" />
        <p className="text-xs text-[#A0A0A6] mt-1">No Google Maps → compartilhar → Incorporar mapa → copie o valor do atributo <b>src</b>.</p>
      </div>

      <Button onClick={save} disabled={loading} className="btn-primary rounded-full w-full">Salvar configurações</Button>
    </div>
  );
}
