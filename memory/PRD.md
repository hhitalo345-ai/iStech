# PRD — iS Tech Website

## Original Problem Statement
Site premium para iS Tech (Cachoeira Alta - GO): assistência técnica, seminovos (iS Select), loja de acessórios com carrinho e frete via CEP, suporte online, planos mensais iS Care, área empresarial, quem somos, contato, rastreamento de reparos, blog, avaliações de clientes, botão flutuante de WhatsApp, e Diagnóstico Inteligente (IA).

## Stack
- Frontend: React 19 + Tailwind + shadcn/ui + framer-motion + lucide-react
- Backend: FastAPI + Motor (MongoDB)
- IA: Claude Sonnet 4.5 via Emergent LLM Key
- Pagamentos: Mercado Pago (Pix / cartão / boleto) — MOCKED nesta iteração
- Frete: ViaCEP + tabela simulada por UF
- Auth: JWT (admin)

## What's Implemented (Feb 2026)
- Página inicial com hero, diferenciais em Bento grid, destaques, avaliações
- Assistência Técnica (11 serviços + CTA orçamento WhatsApp)
- iS Select (grid de seminovos com specs, garantia, parcelamento)
- Loja (carrinho slide-out, cálculo de frete via CEP, checkout com Pix/cartão/boleto — MOCKED)
- Suporte Online (14 serviços remotos, agendamento)
- Planos iS Care (comparação Essencial / Plus / Premium)
- Área Empresarial
- Quem Somos
- Contato (formulário, WhatsApp, Instagram, Google Maps embed)
- Rastreamento de reparo por código (IS-XXXXXX)
- Blog para SEO
- Diagnóstico Inteligente IA (Claude Sonnet 4.5)
- Botão flutuante de WhatsApp em todas as páginas
- Login admin JWT

## Prioritized Backlog
- P0: Integração real com Mercado Pago (credenciais reais)
- P1: Painel admin completo (produtos, pedidos, reparos, mensagens)
- P1: Assinatura recorrente dos planos iS Care via Mercado Pago
- P2: Newsletter, comparador de aparelhos, chat ao vivo, PWA/offline
- P2: Autenticação de clientes com histórico de pedidos e reparos
