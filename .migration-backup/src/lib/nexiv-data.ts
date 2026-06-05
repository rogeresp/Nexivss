// Mock data layer for NEXIV v1 (pre-Cloud).
// Replace with Supabase queries once backend is enabled.

export type Client = {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  interest: string;
  budget: string;
  status: "Lead Novo" | "Contatado" | "Interessado" | "Visita" | "Proposta" | "Fechado";
  temperature: "frio" | "morno" | "quente";
  notes?: string;
};

export type Owner = {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  propertyCount: number;
  notes?: string;
};

export type Property = {
  id: string;
  title: string;
  category: "Apartamento" | "Casa" | "Terreno" | "Condomínio" | "Prédio" | "Área" | "Comercial";
  price: number;
  city: string;
  state: string;
  bedrooms?: number;
  area: number;
  ownerId: string;
  status: "Disponível" | "Em negociação" | "Vendido";
  visibility: "Privado" | "Imobiliária" | "Rede NEXIV";
  image: string;
  highlights: string[];
};

export type SwapAsset = {
  id: string;
  type: "Imóvel" | "Terreno" | "Carro" | "Caminhão" | "Máquina" | "Embarcação" | "Empresa" | "Crédito" | "Material";
  title: string;
  value: number;
  city: string;
  accepts: string;
  description: string;
};

export type Deal = {
  id: string;
  title: string;
  stage: "Oportunidade" | "Em análise" | "Negociação" | "Proposta" | "Contrato" | "Fechado";
  value: number;
  participants: number;
  updatedAt: string;
  tag?: string;
};

export type Opportunity = {
  id: string;
  title: string;
  type: "Match" | "Permuta" | "Parceria" | "Incorporação" | "Multi-partes";
  score: number;
  potential: number;
  parties: string[];
  summary: string;
};

export type NetworkBroker = {
  id: string;
  name: string;
  city: string;
  state: string;
  specialty: string;
  partnerships: number;
  avatar: string;
};

export const clients: Client[] = [
  { id: "c1", name: "Mariana Albuquerque", phone: "(11) 98221-4470", email: "mariana@studio.co", city: "São Paulo", state: "SP", interest: "Cobertura Jardins", budget: "R$ 4–6 mi", status: "Proposta", temperature: "quente" },
  { id: "c2", name: "Rafael Tomé", phone: "(21) 99183-0021", email: "rafael.tome@me.com", city: "Rio de Janeiro", state: "RJ", interest: "Casa de praia", budget: "R$ 2–3 mi", status: "Visita", temperature: "quente" },
  { id: "c3", name: "Construtora Vértice", phone: "(11) 3045-7700", email: "negocios@vertice.com", city: "São Paulo", state: "SP", interest: "Área para incorporação", budget: "R$ 12 mi+", status: "Interessado", temperature: "morno" },
  { id: "c4", name: "Helena Pacheco", phone: "(31) 99721-1108", email: "helena.p@gmail.com", city: "Belo Horizonte", state: "MG", interest: "Apartamento 3 dorm", budget: "R$ 900k–1,2 mi", status: "Contatado", temperature: "morno" },
  { id: "c5", name: "Investidor Itaim", phone: "(11) 97700-2210", email: "fundo@itaim.vc", city: "São Paulo", state: "SP", interest: "Renda comercial", budget: "R$ 8 mi", status: "Lead Novo", temperature: "frio" },
  { id: "c6", name: "Luiz Fernando Sá", phone: "(48) 99221-8821", email: "lfsa@outlook.com", city: "Florianópolis", state: "SC", interest: "Permuta terreno + imóvel", budget: "R$ 3,5 mi", status: "Negociação" as never, temperature: "quente" },
];

export const owners: Owner[] = [
  { id: "o1", name: "Família Bertolino", phone: "(11) 97001-2231", email: "contato@bertolino.fam", city: "São Paulo", state: "SP", propertyCount: 4 },
  { id: "o2", name: "Espólio Camargo", phone: "(11) 3071-0099", email: "espolio@camargo.adv", city: "Campinas", state: "SP", propertyCount: 2 },
  { id: "o3", name: "Aurora Holding", phone: "(21) 3232-7766", email: "imoveis@aurora.hld", city: "Rio de Janeiro", state: "RJ", propertyCount: 7 },
  { id: "o4", name: "Renato Vilela", phone: "(31) 99820-3344", email: "renato.v@gmail.com", city: "Belo Horizonte", state: "MG", propertyCount: 1 },
];

export const properties: Property[] = [
  { id: "p1", title: "Cobertura duplex • Jardim Europa", category: "Apartamento", price: 5400000, city: "São Paulo", state: "SP", bedrooms: 4, area: 380, ownerId: "o1", status: "Em negociação", visibility: "Rede NEXIV", image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80&auto=format&fit=crop", highlights: ["4 suítes", "Piscina privativa", "Vista 360°"] },
  { id: "p2", title: "Casa contemporânea • Alphaville", category: "Casa", price: 3800000, city: "Barueri", state: "SP", bedrooms: 5, area: 620, ownerId: "o1", status: "Disponível", visibility: "Imobiliária", image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80&auto=format&fit=crop", highlights: ["Lazer completo", "Home theater"] },
  { id: "p3", title: "Terreno 4.200m² • Granja Viana", category: "Terreno", price: 2200000, city: "Cotia", state: "SP", area: 4200, ownerId: "o2", status: "Disponível", visibility: "Rede NEXIV", image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80&auto=format&fit=crop", highlights: ["Zoneamento misto", "Aceita permuta"] },
  { id: "p4", title: "Sala comercial AAA • Faria Lima", category: "Comercial", price: 4100000, city: "São Paulo", state: "SP", area: 240, ownerId: "o3", status: "Disponível", visibility: "Privado", image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80&auto=format&fit=crop", highlights: ["Locado p/ tech", "Cap rate 0,75% a.m."] },
  { id: "p5", title: "Casa pé-na-areia • Jurerê", category: "Casa", price: 7900000, city: "Florianópolis", state: "SC", bedrooms: 5, area: 480, ownerId: "o4", status: "Disponível", visibility: "Rede NEXIV", image: "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80&auto=format&fit=crop", highlights: ["Pé na areia", "5 suítes", "Aceita permuta"] },
  { id: "p6", title: "Área para incorporação • Vila Mariana", category: "Área", price: 14500000, city: "São Paulo", state: "SP", area: 2800, ownerId: "o3", status: "Disponível", visibility: "Rede NEXIV", image: "https://images.unsplash.com/photo-1486325212027-8081e485255e?w=800&q=80&auto=format&fit=crop", highlights: ["CA 4.0", "Pronto p/ incorporar"] },
];

export const swapAssets: SwapAsset[] = [
  { id: "s1", type: "Caminhão", title: "Scania R450 2021", value: 620000, city: "Curitiba", accepts: "Apartamento até R$ 800k", description: "Frota com manutenção em dia. 180.000 km." },
  { id: "s2", type: "Embarcação", title: "Iate Azimut 50", value: 2800000, city: "Angra dos Reis", accepts: "Casa litoral ou cobertura SP", description: "2 cabines, vaga marina inclusa." },
  { id: "s3", type: "Crédito", title: "Carta consórcio R$ 1,2 mi", value: 1200000, city: "Remoto", accepts: "Imóvel pronto", description: "Contemplada, sem entrada." },
  { id: "s4", type: "Empresa", title: "Rede de academias (3 unidades)", value: 4500000, city: "Belo Horizonte", accepts: "Imóveis + capital", description: "Faturamento R$ 380k/mês." },
];

export const deals: Deal[] = [
  { id: "d1", title: "Cobertura Jardins ↔ Mariana A.", stage: "Proposta", value: 5400000, participants: 3, updatedAt: "há 2h", tag: "Quente" },
  { id: "d2", title: "Permuta Terreno + Iate", stage: "Negociação", value: 5000000, participants: 4, updatedAt: "há 1d", tag: "Multi-partes" },
  { id: "d3", title: "Incorporação Vila Mariana", stage: "Em análise", value: 14500000, participants: 2, updatedAt: "há 3d" },
  { id: "d4", title: "Casa Jurerê • family office", stage: "Contrato", value: 7900000, participants: 5, updatedAt: "ontem", tag: "Fechando" },
  { id: "d5", title: "Sala AAA Faria Lima", stage: "Oportunidade", value: 4100000, participants: 1, updatedAt: "há 4h" },
  { id: "d6", title: "Casa Alphaville • Pacheco", stage: "Oportunidade", value: 3800000, participants: 2, updatedAt: "há 6h" },
  { id: "d7", title: "Renda comercial Itaim", stage: "Em análise", value: 8200000, participants: 2, updatedAt: "há 2d" },
  { id: "d8", title: "Permuta carta + apto Higienópolis", stage: "Negociação", value: 1200000, participants: 3, updatedAt: "há 5h" },
  { id: "d9", title: "Closing Vértice • área SP", stage: "Fechado", value: 12000000, participants: 4, updatedAt: "semana passada" },
];

export const opportunities: Opportunity[] = [
  { id: "op1", title: "Match • Mariana ↔ Cobertura Jardins", type: "Match", score: 96, potential: 5400000, parties: ["Mariana A.", "Família Bertolino"], summary: "Perfil de busca, faixa de investimento e localização batem com 96% de aderência." },
  { id: "op2", title: "Permuta multi-partes • Iate + Terreno + Cobertura", type: "Multi-partes", score: 88, potential: 11000000, parties: ["Luiz F. Sá", "Espólio Camargo", "Família Bertolino"], summary: "Operação triangular: iate cobre entrada, terreno entra como permuta, cobertura completa o ciclo." },
  { id: "op3", title: "Incorporação • Vértice + Vila Mariana", type: "Incorporação", score: 92, potential: 14500000, parties: ["Construtora Vértice", "Aurora Holding"], summary: "Construtora busca área CA 4.0; Aurora possui terreno pronto para incorporar." },
  { id: "op4", title: "Parceria com corretor SC • Casa Jurerê", type: "Parceria", score: 81, potential: 7900000, parties: ["Você", "Camila Brandão (Floripa)"], summary: "Corretora local com 3 clientes ativos para pé-na-areia." },
  { id: "op5", title: "Permuta • Carta consórcio ↔ apto Higienópolis", type: "Permuta", score: 74, potential: 1200000, parties: ["Cliente carta", "Proprietário Higienópolis"], summary: "Carta contemplada cobre 100% do valor pedido." },
];

export const networkBrokers: NetworkBroker[] = [
  { id: "n1", name: "Camila Brandão", city: "Florianópolis", state: "SC", specialty: "Alto padrão litoral", partnerships: 14, avatar: "CB" },
  { id: "n2", name: "Diego Matos", city: "Rio de Janeiro", state: "RJ", specialty: "Comercial Zona Sul", partnerships: 22, avatar: "DM" },
  { id: "n3", name: "Patrícia Lemos", city: "Belo Horizonte", state: "MG", specialty: "Residencial 1–3 mi", partnerships: 9, avatar: "PL" },
  { id: "n4", name: "Henrique Sato", city: "Curitiba", state: "PR", specialty: "Permutas / ativos", partnerships: 31, avatar: "HS" },
];

export const dealStages: Deal["stage"][] = ["Oportunidade", "Em análise", "Negociação", "Proposta", "Contrato", "Fechado"];

export const fmtBRL = (v: number) =>
  v >= 1_000_000
    ? `R$ ${(v / 1_000_000).toFixed(v % 1_000_000 === 0 ? 0 : 1)} mi`
    : `R$ ${(v / 1000).toFixed(0)} k`;
