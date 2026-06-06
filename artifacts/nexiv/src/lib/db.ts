export type DealStage = "Oportunidade" | "Em análise" | "Negociação" | "Proposta" | "Contrato" | "Fechado";
export const DEAL_STAGES: DealStage[] = ["Oportunidade", "Em análise", "Negociação", "Proposta", "Contrato", "Fechado"];

export type DealTemperature = "frio" | "morno" | "quente";

export type Deal = {
  id: string;
  userId: string;
  title: string;
  stage: DealStage;
  value: number;
  temperature: DealTemperature;
  participants: number;
  tag: string | null;
  notes: string | null;
  position: number;
  clientId: string | null;
  clientName: string | null;
  propertyId: string | null;
  propertyTitle: string | null;
  createdAt: string;
  updatedAt: string;
};

export const TEMP_COLORS: Record<DealTemperature, { dot: string; bar: string; chip: string; label: string }> = {
  frio:   { dot: "bg-sky",     bar: "bg-sky",     chip: "bg-sky-soft text-sky",         label: "Frio"   },
  morno:  { dot: "bg-amber",   bar: "bg-amber",   chip: "bg-amber-soft text-amber",     label: "Morno"  },
  quente: { dot: "bg-rose",    bar: "bg-rose",    chip: "bg-rose-soft text-rose",       label: "Quente" },
};

export const fmtBRL = (v: number) =>
  v >= 1_000_000
    ? `R$ ${(v / 1_000_000).toFixed(v % 1_000_000 === 0 ? 0 : 1)} mi`
    : v >= 1000
    ? `R$ ${(v / 1000).toFixed(0)} k`
    : `R$ ${v}`;
