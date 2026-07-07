from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import uuid
import logging
import bcrypt
import jwt as pyjwt
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Literal
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr
import httpx
from emergentintegrations.llm.chat import LlmChat, UserMessage

# --- DB ---
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# --- App ---
app = FastAPI(title="iS Tech API")
api = APIRouter(prefix="/api")

JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALGO = "HS256"
EMERGENT_LLM_KEY = os.environ["EMERGENT_LLM_KEY"]

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("istech")


# --- Helpers ---
def hash_pw(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_pw(pw: str, hashed: str) -> bool:
    return bcrypt.checkpw(pw.encode(), hashed.encode())


def make_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id, "email": email, "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return pyjwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


async def get_admin(request: Request) -> dict:
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(401, "Not authenticated")
    token = auth[7:]
    try:
        payload = pyjwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
    except Exception:
        raise HTTPException(401, "Invalid token")
    if payload.get("role") != "admin":
        raise HTTPException(403, "Admin only")
    return payload


def uid() -> str:
    return str(uuid.uuid4())


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


# --- Models ---
class LoginIn(BaseModel):
    email: EmailStr
    password: str


class Product(BaseModel):
    id: str = Field(default_factory=uid)
    name: str
    category: str  # capinha, pelicula, carregador, cabo, fone, smartwatch, caixa-som, outros
    description: str
    price: float
    image: str
    stock: int = 10
    featured: bool = False


class UsedPhone(BaseModel):
    id: str = Field(default_factory=uid)
    model: str
    brand: str
    storage: str
    color: str
    condition: str  # excelente, muito bom, bom
    price: float
    installments: str  # "12x R$ 200 sem juros"
    warranty: str  # "90 dias"
    images: List[str] = []
    specs: List[str] = []
    available: bool = True


class Order(BaseModel):
    id: str = Field(default_factory=uid)
    customer_name: str
    customer_email: EmailStr
    customer_phone: str
    cep: str
    address: str
    items: List[dict]  # {product_id, name, qty, price}
    subtotal: float
    shipping: float
    total: float
    payment_method: Literal["pix", "cartao", "boleto"]
    status: str = "pending"  # pending, paid, cancelled, shipped, delivered
    created_at: str = Field(default_factory=now_iso)
    pix_code: Optional[str] = None
    boleto_code: Optional[str] = None


class RepairTicket(BaseModel):
    id: str = Field(default_factory=uid)
    code: str  # short human code IS-XXXXXX
    customer_name: str
    customer_phone: str
    device: str
    issue: str
    status: str = "recebido"  # recebido, diagnostico, aguardando_peca, em_reparo, testes, pronto, entregue
    notes: str = ""
    estimated_value: Optional[float] = None
    estimated_ready: Optional[str] = None
    created_at: str = Field(default_factory=now_iso)
    updated_at: str = Field(default_factory=now_iso)


class ContactMessage(BaseModel):
    id: str = Field(default_factory=uid)
    name: str
    email: EmailStr
    phone: str
    subject: str
    message: str
    created_at: str = Field(default_factory=now_iso)


class Testimonial(BaseModel):
    id: str = Field(default_factory=uid)
    name: str
    rating: int
    comment: str
    service: str
    created_at: str = Field(default_factory=now_iso)
    approved: bool = True


class BlogPost(BaseModel):
    id: str = Field(default_factory=uid)
    title: str
    slug: str
    excerpt: str
    content: str
    author: str = "Equipe iS Tech"
    cover_image: str
    tags: List[str] = []
    published_at: str = Field(default_factory=now_iso)


class Appointment(BaseModel):
    id: str = Field(default_factory=uid)
    customer_name: str
    customer_phone: str
    customer_email: EmailStr
    service_id: str
    service_name: str
    preferred_date: str
    notes: str = ""
    status: str = "agendado"
    created_at: str = Field(default_factory=now_iso)


class DiagnosticIn(BaseModel):
    device_type: str  # smartphone, notebook, tablet, desktop
    brand: str
    model: str
    symptoms: List[str]
    when_started: str
    dropped_or_wet: str  # nao, caiu, molhou, ambos
    additional_info: str = ""


class DiagnosticOut(BaseModel):
    likely_problem: str
    probable_causes: List[str]
    estimated_min: float
    estimated_max: float
    urgency: str
    confidence: str
    recommendation: str
    disclaimer: str


# --- Auth ---
@api.post("/auth/login")
async def login(body: LoginIn):
    email = body.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_pw(body.password, user["password_hash"]):
        raise HTTPException(401, "Credenciais inválidas")
    token = make_token(user["id"], email, user.get("role", "user"))
    return {"token": token, "user": {"id": user["id"], "email": email, "name": user.get("name"), "role": user.get("role")}}


@api.get("/auth/me")
async def me(admin=Depends(get_admin)):
    return {"email": admin["email"], "role": admin["role"]}


# --- Products (store) ---
@api.get("/products")
async def list_products(category: Optional[str] = None):
    q = {}
    if category:
        q["category"] = category
    docs = await db.products.find(q, {"_id": 0}).to_list(500)
    return docs


@api.post("/products")
async def create_product(p: Product, admin=Depends(get_admin)):
    await db.products.insert_one(p.model_dump())
    return p


# --- Used phones ---
@api.get("/used-phones")
async def list_used():
    docs = await db.used_phones.find({"available": True}, {"_id": 0}).to_list(200)
    return docs


@api.post("/used-phones")
async def create_used(p: UsedPhone, admin=Depends(get_admin)):
    await db.used_phones.insert_one(p.model_dump())
    return p


# --- Freight (ViaCEP + simulated) ---
@api.get("/freight/{cep}")
async def calc_freight(cep: str):
    cep_clean = "".join(c for c in cep if c.isdigit())
    if len(cep_clean) != 8:
        raise HTTPException(400, "CEP inválido")
    async with httpx.AsyncClient(timeout=8) as cli:
        try:
            r = await cli.get(f"https://viacep.com.br/ws/{cep_clean}/json/")
            data = r.json()
        except Exception:
            raise HTTPException(502, "Erro ao consultar CEP")
    if data.get("erro"):
        raise HTTPException(404, "CEP não encontrado")
    uf = data.get("uf", "")
    # Simulated freight table by region
    table = {
        "GO": (14.90, 3), "DF": (16.90, 3), "MG": (19.90, 4), "SP": (24.90, 5),
        "RJ": (26.90, 5), "MT": (22.90, 5), "MS": (22.90, 5), "TO": (24.90, 5),
        "BA": (29.90, 6), "PR": (26.90, 5), "SC": (28.90, 6), "RS": (32.90, 7),
    }
    price, days = table.get(uf, (34.90, 8))
    return {
        "cep": cep_clean, "uf": uf, "city": data.get("localidade"),
        "street": data.get("logradouro"), "neighborhood": data.get("bairro"),
        "shipping": price, "estimated_days": days,
    }


# --- Orders / Checkout (Mercado Pago MOCKED) ---
@api.post("/orders")
async def create_order(order: Order):
    order.status = "pending"
    if order.payment_method == "pix":
        order.pix_code = f"00020126580014BR.GOV.BCB.PIX0136{uid()}5204000053039865802BR5913ISTECH{order.id[:8]}"
    elif order.payment_method == "boleto":
        order.boleto_code = "23793.38128 60082.199902 60043.019008 9 " + str(int(order.total * 100)).zfill(10)
    await db.orders.insert_one(order.model_dump())
    return order


@api.get("/orders/{order_id}")
async def get_order(order_id: str):
    doc = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Pedido não encontrado")
    return doc


# --- Repair tracking ---
@api.get("/repairs/{code}")
async def get_repair(code: str):
    doc = await db.repairs.find_one({"code": code.upper()}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Código de serviço não encontrado")
    return doc


@api.post("/repairs")
async def create_repair(r: RepairTicket, admin=Depends(get_admin)):
    await db.repairs.insert_one(r.model_dump())
    return r


@api.patch("/repairs/{code}")
async def update_repair(code: str, patch: dict, admin=Depends(get_admin)):
    patch["updated_at"] = now_iso()
    await db.repairs.update_one({"code": code.upper()}, {"$set": patch})
    return await db.repairs.find_one({"code": code.upper()}, {"_id": 0})


# --- Contact form ---
@api.post("/contact")
async def contact(c: ContactMessage):
    await db.contacts.insert_one(c.model_dump())
    return {"success": True, "message": "Mensagem recebida. Retornaremos em breve."}


# --- Testimonials ---
@api.get("/testimonials")
async def list_testimonials():
    docs = await db.testimonials.find({"approved": True}, {"_id": 0}).sort("created_at", -1).to_list(50)
    return docs


@api.post("/testimonials")
async def add_testimonial(t: Testimonial):
    t.approved = True  # auto-approve for MVP
    await db.testimonials.insert_one(t.model_dump())
    return t


# --- Blog ---
@api.get("/blog")
async def list_blog():
    docs = await db.blog.find({}, {"_id": 0}).sort("published_at", -1).to_list(50)
    return docs


@api.get("/blog/{slug}")
async def get_blog(slug: str):
    doc = await db.blog.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Artigo não encontrado")
    return doc


# --- Support appointment ---
@api.post("/appointments")
async def create_appointment(a: Appointment):
    await db.appointments.insert_one(a.model_dump())
    return {"success": True, "id": a.id, "message": "Agendamento realizado. Entraremos em contato via WhatsApp."}


# --- AI Diagnostic (Claude Sonnet 4.5) ---
@api.post("/ai/diagnostic", response_model=DiagnosticOut)
async def ai_diagnostic(inp: DiagnosticIn):
    system = (
        "Você é um técnico especialista da iS Tech em Cachoeira Alta - GO, com décadas de experiência em "
        "reparo de smartphones, notebooks, tablets e desktops. Analise o defeito descrito pelo cliente e "
        "forneça uma estimativa técnica em JSON. Valores em Reais brasileiros. Seja realista com preços de mercado brasileiro.\n\n"
        "Responda APENAS com JSON válido nesse formato:\n"
        "{\n"
        '  "likely_problem": "descrição curta do problema mais provável",\n'
        '  "probable_causes": ["causa1", "causa2", "causa3"],\n'
        '  "estimated_min": 150.00,\n'
        '  "estimated_max": 450.00,\n'
        '  "urgency": "baixa|media|alta",\n'
        '  "confidence": "baixa|media|alta",\n'
        '  "recommendation": "recomendação prática ao cliente em 1-2 frases"\n'
        "}"
    )
    user_msg = (
        f"Aparelho: {inp.device_type} {inp.brand} {inp.model}\n"
        f"Sintomas: {', '.join(inp.symptoms)}\n"
        f"Quando começou: {inp.when_started}\n"
        f"Caiu ou molhou: {inp.dropped_or_wet}\n"
        f"Info adicional: {inp.additional_info or 'nenhuma'}"
    )
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"diag-{uid()}",
            system_message=system,
        ).with_model("anthropic", "claude-sonnet-4-5-20250929")
        result = await chat.send_message(UserMessage(text=user_msg))
        import json, re
        txt = result if isinstance(result, str) else str(result)
        m = re.search(r"\{.*\}", txt, re.DOTALL)
        data = json.loads(m.group(0) if m else txt)
    except Exception as e:
        logger.exception("AI diagnostic failed")
        # Fallback deterministic response
        data = {
            "likely_problem": "Não foi possível gerar diagnóstico automático agora.",
            "probable_causes": ["Falha temporária no serviço de IA"],
            "estimated_min": 0, "estimated_max": 0,
            "urgency": "media", "confidence": "baixa",
            "recommendation": "Entre em contato via WhatsApp para diagnóstico manual gratuito."
        }
    data["disclaimer"] = (
        "Este é um diagnóstico estimado por Inteligência Artificial. O valor final está "
        "sujeito à avaliação técnica presencial em nossa assistência."
    )
    return DiagnosticOut(**data)


# --- Settings (public read, admin write) ---
DEFAULT_SETTINGS = {
    "whatsapp": "5564999990000",
    "whatsapp_display": "(64) 99999-0000",
    "email": "contato@istech.com.br",
    "instagram_url": "https://instagram.com/istech.oficial",
    "instagram_handle": "@istech.oficial",
    "address": "Av. Tecnologia, 100 — Cachoeira Alta, GO",
    "map_embed": "https://www.google.com/maps?q=Cachoeira+Alta+GO&output=embed",
}


@api.get("/settings")
async def get_settings():
    s = await db.settings.find_one({"_id": "main"}, {"_id": 0})
    return s or DEFAULT_SETTINGS


@api.put("/settings")
async def update_settings(patch: dict, admin=Depends(get_admin)):
    await db.settings.update_one({"_id": "main"}, {"$set": patch}, upsert=True)
    s = await db.settings.find_one({"_id": "main"}, {"_id": 0})
    return s


# --- Admin listing endpoints ---
@api.get("/admin/orders")
async def admin_orders(admin=Depends(get_admin)):
    return await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)

@api.get("/admin/messages")
async def admin_messages(admin=Depends(get_admin)):
    return await db.contacts.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)

@api.get("/admin/appointments")
async def admin_appointments(admin=Depends(get_admin)):
    return await db.appointments.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)

@api.get("/admin/repairs")
async def admin_repairs(admin=Depends(get_admin)):
    return await db.repairs.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)

@api.get("/admin/products")
async def admin_products(admin=Depends(get_admin)):
    return await db.products.find({}, {"_id": 0}).to_list(1000)

@api.get("/admin/used-phones")
async def admin_phones(admin=Depends(get_admin)):
    return await db.used_phones.find({}, {"_id": 0}).to_list(1000)

@api.patch("/admin/orders/{oid}")
async def admin_update_order(oid: str, patch: dict, admin=Depends(get_admin)):
    await db.orders.update_one({"id": oid}, {"$set": patch})
    return await db.orders.find_one({"id": oid}, {"_id": 0})

@api.delete("/admin/products/{pid}")
async def admin_delete_product(pid: str, admin=Depends(get_admin)):
    await db.products.delete_one({"id": pid})
    return {"deleted": True}


# --- Health ---
@api.get("/")
async def root():
    return {"service": "iS Tech API", "ok": True}


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Seed on startup ---
async def seed():
    # Admin
    admin_email = os.environ["ADMIN_EMAIL"].lower()
    admin_password = os.environ["ADMIN_PASSWORD"]
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "id": uid(), "email": admin_email, "name": "Admin iS Tech",
            "password_hash": hash_pw(admin_password), "role": "admin",
            "created_at": now_iso(),
        })
    elif not verify_pw(admin_password, existing["password_hash"]):
        await db.users.update_one({"email": admin_email}, {"$set": {"password_hash": hash_pw(admin_password)}})

    # Settings default
    if not await db.settings.find_one({"_id": "main"}):
        await db.settings.insert_one({"_id": "main", **DEFAULT_SETTINGS})

    # Products
    if await db.products.count_documents({}) == 0:
        products = [
            {"name": "Capinha Silicone Premium iPhone 15", "category": "capinhas", "description": "Capinha em silicone líquido com toque aveludado. Proteção total.", "price": 79.90, "image": "https://images.unsplash.com/photo-1601593346740-925612772716?w=800", "stock": 40, "featured": True},
            {"name": "Película de Vidro 3D Ultra HD", "category": "peliculas", "description": "Proteção máxima contra impacto e riscos. Aplicação profissional.", "price": 49.90, "image": "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=800", "stock": 60, "featured": True},
            {"name": "Carregador Turbo USB-C 30W", "category": "carregadores", "description": "Carregamento rápido para dispositivos modernos. Original certificado.", "price": 149.90, "image": "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800", "stock": 25, "featured": True},
            {"name": "Cabo USB-C para Lightning 2m", "category": "cabos", "description": "Cabo reforçado em nylon trançado, alta durabilidade.", "price": 89.90, "image": "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800", "stock": 50},
            {"name": "Fone Bluetooth iS Sound Pro", "category": "fones", "description": "Cancelamento ativo de ruído, 30h de bateria, som Hi-Fi.", "price": 349.90, "image": "https://images.unsplash.com/photo-1676902496097-c5a9c7dc64f9?w=800", "stock": 18, "featured": True},
            {"name": "Smartwatch iS Watch Series X", "category": "smartwatches", "description": "Monitor de saúde 24h, GPS, resistente à água.", "price": 899.90, "image": "https://images.unsplash.com/photo-1566036655097-0dbc3253a818?w=800", "stock": 12, "featured": True},
            {"name": "Caixa de Som Bluetooth 40W", "category": "caixas-som", "description": "Som potente, à prova d'água IPX7, bateria de 18h.", "price": 449.90, "image": "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800", "stock": 15},
            {"name": "Suporte Veicular Magnético", "category": "outros", "description": "Suporte magnético premium para carro, encaixe universal.", "price": 69.90, "image": "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800", "stock": 30},
        ]
        for p in products:
            p["id"] = uid()
            p.setdefault("featured", False)
            await db.products.insert_one(p)

    # Used phones
    if await db.used_phones.count_documents({}) == 0:
        phones = [
            {"model": "iPhone 13", "brand": "Apple", "storage": "128GB", "color": "Meia-noite", "condition": "excelente", "price": 2899.00, "installments": "12x R$ 289,90 sem juros", "warranty": "90 dias iS Tech", "images": ["https://images.unsplash.com/photo-1592286927505-1def25115558?w=800"], "specs": ["Tela 6.1'' OLED", "Chip A15 Bionic", "Câmera dupla 12MP", "Bateria 100%"]},
            {"model": "Galaxy S23", "brand": "Samsung", "storage": "256GB", "color": "Preto", "condition": "muito bom", "price": 3199.00, "installments": "12x R$ 319,90 sem juros", "warranty": "90 dias iS Tech", "images": ["https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=800"], "specs": ["Tela 6.1'' Dynamic AMOLED", "Snapdragon 8 Gen 2", "Câmera tripla 50MP", "Bateria 96%"]},
            {"model": "iPhone 12", "brand": "Apple", "storage": "64GB", "color": "Branco", "condition": "bom", "price": 2199.00, "installments": "10x R$ 219,90 sem juros", "warranty": "90 dias iS Tech", "images": ["https://images.unsplash.com/photo-1603898037225-1bea09c550c2?w=800"], "specs": ["Tela 6.1'' OLED", "Chip A14 Bionic", "5G", "Bateria 88%"]},
            {"model": "Redmi Note 12 Pro", "brand": "Xiaomi", "storage": "128GB", "color": "Azul", "condition": "excelente", "price": 1499.00, "installments": "10x R$ 149,90 sem juros", "warranty": "90 dias iS Tech", "images": ["https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800"], "specs": ["Tela 6.67'' AMOLED 120Hz", "MediaTek Dimensity 1080", "Câmera 108MP", "Bateria nova"]},
        ]
        for p in phones:
            p["id"] = uid()
            p["available"] = True
            await db.used_phones.insert_one(p)

    # Repair sample
    if await db.repairs.count_documents({}) == 0:
        sample = RepairTicket(
            code="IS-000123",
            customer_name="Cliente Demonstração",
            customer_phone="+55 64 99999-9999",
            device="iPhone 12 Pro",
            issue="Troca de tela",
            status="em_reparo",
            notes="Peça original em estoque. Previsão de conclusão para amanhã.",
            estimated_value=890.00,
            estimated_ready=(datetime.now(timezone.utc) + timedelta(days=1)).isoformat(),
        )
        await db.repairs.insert_one(sample.model_dump())

    # Testimonials
    if await db.testimonials.count_documents({}) == 0:
        ts = [
            {"name": "Marina Ferreira", "rating": 5, "comment": "Serviço impecável! Trocaram a tela do meu iPhone em menos de 2 horas. Atendimento premium.", "service": "Troca de tela"},
            {"name": "Rafael Oliveira", "rating": 5, "comment": "Comprei um seminovo pela iS Select e superou minhas expectativas. Aparelho impecável.", "service": "iS Select"},
            {"name": "Juliana Costa", "rating": 5, "comment": "Suporte remoto salvou meu dia. Formataram meu notebook sem eu sair de casa.", "service": "Suporte Online"},
            {"name": "Pedro Henrique", "rating": 5, "comment": "Diagnóstico transparente e preço justo. Nunca fui tão bem atendido em uma assistência.", "service": "Microsoldagem"},
        ]
        for t in ts:
            t["id"] = uid()
            t["created_at"] = now_iso()
            t["approved"] = True
            await db.testimonials.insert_one(t)

    # Blog
    if await db.blog.count_documents({}) == 0:
        posts = [
            {"title": "5 sinais de que seu celular precisa de manutenção", "slug": "5-sinais-manutencao-celular", "excerpt": "Descubra os principais indícios de que seu aparelho precisa de atenção técnica antes que o problema piore.", "content": "A manutenção preventiva é a chave para prolongar a vida útil do seu celular. Preste atenção a: bateria que descarrega rápido, superaquecimento constante, travamentos frequentes, câmera embaçada, e carregamento lento. Ao notar qualquer um desses sinais, procure a iS Tech para um diagnóstico transparente.", "cover_image": "https://images.unsplash.com/photo-1550041473-d296a3a8a18a?w=1200", "tags": ["celular", "manutenção", "dicas"]},
            {"title": "SSD vs HDD: qual escolher em 2026?", "slug": "ssd-vs-hdd-2026", "excerpt": "Entenda as diferenças e por que o upgrade para SSD transforma qualquer computador.", "content": "Se seu computador está lento, o upgrade para SSD é a melhor decisão. SSDs são até 10x mais rápidos que HDDs tradicionais, consomem menos energia e são silenciosos. Na iS Tech fazemos o upgrade completo com backup dos seus dados.", "cover_image": "https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?w=1200", "tags": ["computador", "upgrade", "ssd"]},
            {"title": "Como cuidar da bateria do seu smartphone", "slug": "cuidados-bateria-smartphone", "excerpt": "Dicas essenciais para manter sua bateria em 100% por muito mais tempo.", "content": "Evite carregar o celular até 100% todos os dias, use carregadores originais, mantenha o aparelho longe do calor excessivo e ative o modo de otimização de bateria. Essas práticas prolongam significativamente a vida útil.", "cover_image": "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=1200", "tags": ["bateria", "dicas", "celular"]},
        ]
        for p in posts:
            p["id"] = uid()
            p["author"] = "Equipe iS Tech"
            p["published_at"] = now_iso()
            await db.blog.insert_one(p)


@app.on_event("startup")
async def on_start():
    try:
        await seed()
        logger.info("Seed complete")
    except Exception as e:
        logger.exception("Seed failed: %s", e)


@app.on_event("shutdown")
async def on_stop():
    client.close()
