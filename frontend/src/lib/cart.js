// Simple cart store using localStorage
const load = () => {
  try {
    return JSON.parse(localStorage.getItem("istech_cart") || "[]");
  } catch {
    return [];
  }
};
const save = (items) => localStorage.setItem("istech_cart", JSON.stringify(items));

// Zustand isn't in deps — implement plain event-based store
class CartStore {
  constructor() {
    this.items = load();
    this.listeners = new Set();
  }
  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  emit() {
    save(this.items);
    this.listeners.forEach((fn) => fn(this.items));
  }
  add(product, qty = 1) {
    const existing = this.items.find((i) => i.product_id === product.id);
    if (existing) existing.qty += qty;
    else
      this.items.push({
        product_id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        qty,
      });
    this.emit();
  }
  remove(product_id) {
    this.items = this.items.filter((i) => i.product_id !== product_id);
    this.emit();
  }
  setQty(product_id, qty) {
    const it = this.items.find((i) => i.product_id === product_id);
    if (it) it.qty = Math.max(1, qty);
    this.emit();
  }
  clear() {
    this.items = [];
    this.emit();
  }
  subtotal() {
    return this.items.reduce((s, i) => s + i.price * i.qty, 0);
  }
  count() {
    return this.items.reduce((s, i) => s + i.qty, 0);
  }
}

export const cart = new CartStore();

// react hook
import { useEffect, useState } from "react";
export function useCart() {
  const [items, setItems] = useState(cart.items);
  useEffect(() => cart.subscribe(setItems), []);
  return {
    items,
    add: (p, q) => cart.add(p, q),
    remove: (id) => cart.remove(id),
    setQty: (id, q) => cart.setQty(id, q),
    clear: () => cart.clear(),
    subtotal: cart.subtotal(),
    count: cart.count(),
  };
}
