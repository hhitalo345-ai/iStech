import React from "react";
import { Heart, Award, Target } from "lucide-react";

export default function QuemSomos() {
  return (
    <div className="max-w-5xl mx-auto px-5 lg:px-8 py-16">
      <p className="text-[#7DF9FF] text-sm uppercase tracking-widest mb-2">Quem Somos</p>
      <h1 className="font-display text-5xl md:text-6xl font-semibold tracking-tight">A história por trás da iS Tech</h1>
      <div className="mt-8 space-y-6 text-[#A0A0AB] text-lg leading-relaxed">
        <p>A <b className="text-white">iS Tech</b> nasceu em Cachoeira Alta - GO com um propósito claro: oferecer uma experiência diferenciada em tecnologia para nossa comunidade. Cansados de assistências técnicas sem compromisso com o cliente, decidimos criar algo novo — uma marca premium, transparente e humana.</p>
        <p>Nossa filosofia é simples: cada aparelho que recebemos é tratado como se fosse nosso. Cada cliente é atendido com respeito, clareza e um padrão de qualidade que você espera de uma grande marca — mas com o carinho e a proximidade que só uma empresa da nossa região pode oferecer.</p>
        <p>Combinamos <b className="text-white">técnicos certificados</b>, ferramentas de ponta e um atendimento personalizado. Desde a troca de uma tela até a montagem de um computador gamer, passando por seminovos revisados, planos mensais e suporte remoto — tudo com garantia e confiança.</p>
        <p>Nosso compromisso é fazer da tecnologia algo simples, acessível e confiável para você.</p>
      </div>

      <div className="mt-14 grid md:grid-cols-3 gap-4">
        {[
          { icon: Heart, title: "Humanos", desc: "Atendimento próximo, respeitoso e transparente." },
          { icon: Award, title: "Premium", desc: "Padrão de qualidade Apple/Samsung ao seu alcance." },
          { icon: Target, title: "Confiáveis", desc: "Garantia real, orçamento claro, prazos cumpridos." },
        ].map((v, i) => (
          <div key={i} data-testid={`value-${i}`} className="is-card rounded-2xl p-6">
            <v.icon size={24} className="text-[#0055FF] mb-3" />
            <h3 className="font-display text-lg font-semibold">{v.title}</h3>
            <p className="text-sm text-[#A0A0AB] mt-1">{v.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
