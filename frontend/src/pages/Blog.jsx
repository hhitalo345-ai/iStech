import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Link, useParams } from "react-router-dom";
import { Calendar, ArrowLeft } from "lucide-react";

export function Blog() {
  const [posts, setPosts] = useState([]);
  useEffect(() => { api.get("/blog").then(r => setPosts(r.data)); }, []);
  return (
    <div className="max-w-7xl mx-auto px-5 lg:px-8 py-16">
      <p className="text-[#F5D67A] text-sm uppercase tracking-widest mb-2">Blog</p>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">Tecnologia sem mistério</h1>

      <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((p) => (
          <Link key={p.id} to={`/blog/${p.slug}`} data-testid={`post-${p.slug}`} className="is-card rounded-2xl overflow-hidden group">
            <div className="aspect-[16/10] overflow-hidden">
              <img src={p.cover_image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            </div>
            <div className="p-6">
              <div className="flex items-center gap-2 text-xs text-[#A0A0A6] mb-3">
                <Calendar size={12} /> {new Date(p.published_at).toLocaleDateString("pt-BR")}
              </div>
              <h3 className="font-display text-xl font-semibold mb-2">{p.title}</h3>
              <p className="text-sm text-[#A0A0A6]">{p.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  useEffect(() => { api.get(`/blog/${slug}`).then(r => setPost(r.data)).catch(() => {}); }, [slug]);
  if (!post) return <div className="max-w-3xl mx-auto py-24 px-5 text-[#A0A0A6]">Carregando...</div>;
  return (
    <article className="max-w-3xl mx-auto px-5 lg:px-8 py-16">
      <Link to="/blog" className="text-[#D4AF37] text-sm inline-flex items-center gap-1 mb-6"><ArrowLeft size={14} /> Voltar ao blog</Link>
      <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight">{post.title}</h1>
      <div className="text-xs text-[#A0A0A6] mt-4">Por {post.author} · {new Date(post.published_at).toLocaleDateString("pt-BR")}</div>
      <img src={post.cover_image} alt="" className="mt-8 w-full aspect-[16/9] object-cover rounded-2xl" />
      <div className="mt-8 text-lg text-[#A0A0A6] leading-relaxed whitespace-pre-line">{post.content}</div>
    </article>
  );
}
