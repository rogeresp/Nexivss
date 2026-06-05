// Shared DB types and helpers for NEXIV.
import { supabase } from "@/integrations/supabase/client";

export type DealStage = "Oportunidade" | "Em análise" | "Negociação" | "Proposta" | "Contrato" | "Fechado";
export const DEAL_STAGES: DealStage[] = ["Oportunidade", "Em análise", "Negociação", "Proposta", "Contrato", "Fechado"];

export type DealTemperature = "frio" | "morno" | "quente";

export type Deal = {
  id: string;
  user_id: string;
  title: string;
  stage: DealStage;
  value: number;
  temperature: DealTemperature;
  participants: number;
  tag: string | null;
  notes: string | null;
  position: number;
  created_at: string;
  updated_at: string;
};

export type Property = {
  id: string;
  user_id: string;
  owner_id: string | null;
  title: string;
  category: string;
  price: number;
  city: string | null;
  state: string | null;
  bedrooms: number | null;
  area: number | null;
  status: string;
  visibility: "Privado" | "Imobiliária" | "Rede NEXIV";
  is_published: boolean;
  image: string | null;
  description: string | null;
  highlights: string[];
  accepts_swap: boolean;
  created_at: string;
};

export type Profile = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  specialty: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_public: boolean;
};

export type Partnership = {
  id: string;
  requester_id: string;
  receiver_id: string;
  property_id: string | null;
  status: "pending" | "accepted" | "declined" | "closed";
  message: string | null;
  created_at: string;
};

export type Message = {
  id: string;
  partnership_id: string;
  sender_id: string;
  content: string;
  created_at: string;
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

export { supabase };
