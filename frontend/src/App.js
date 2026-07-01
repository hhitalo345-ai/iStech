import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Layout from "./components/Layout";
import CartDrawer from "./components/CartDrawer";
import Home from "./pages/Home";
import Assistencia from "./pages/Assistencia";
import ISSelect from "./pages/ISSelect";
import Loja from "./pages/Loja";
import Suporte from "./pages/Suporte";
import ISCare from "./pages/ISCare";
import Empresarial from "./pages/Empresarial";
import QuemSomos from "./pages/QuemSomos";
import Contato from "./pages/Contato";
import Rastreio from "./pages/Rastreio";
import { Blog, BlogPost } from "./pages/Blog";
import Diagnostico from "./pages/Diagnostico";
import Checkout from "./pages/Checkout";
import { AdminLogin, AdminDashboard } from "./pages/Admin";

export default function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const openCart = () => setCartOpen(true);

  return (
    <BrowserRouter>
      <Toaster position="top-right" theme="dark" richColors />
      <Layout onOpenCart={openCart}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/assistencia" element={<Assistencia />} />
          <Route path="/is-select" element={<ISSelect />} />
          <Route path="/loja" element={<Loja onOpenCart={openCart} />} />
          <Route path="/suporte" element={<Suporte />} />
          <Route path="/is-care" element={<ISCare />} />
          <Route path="/empresarial" element={<Empresarial />} />
          <Route path="/quem-somos" element={<QuemSomos />} />
          <Route path="/contato" element={<Contato />} />
          <Route path="/rastreio" element={<Rastreio />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/diagnostico" element={<Diagnostico />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </Layout>
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </BrowserRouter>
  );
}
