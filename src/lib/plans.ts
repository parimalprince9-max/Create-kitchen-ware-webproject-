// Server-side plan map. Amounts are ALWAYS taken from here, never from the client.
export type PlanId = "pack_10" | "creator_60" | "agency_300";

export interface Plan {
  id: PlanId;
  name: string;
  amountInr: number; // in rupees
  credits: number;
  tagline: string;
  highlight?: boolean;
}

export const PLANS: Record<PlanId, Plan> = {
  pack_10: {
    id: "pack_10",
    name: "Starter Pack",
    amountInr: 199,
    credits: 10,
    tagline: "Perfect to try things out",
  },
  creator_60: {
    id: "creator_60",
    name: "Creator",
    amountInr: 299,
    credits: 60,
    tagline: "Best value for regular uploaders",
    highlight: true,
  },
  agency_300: {
    id: "agency_300",
    name: "Agency",
    amountInr: 999,
    credits: 300,
    tagline: "For channels & content teams",
  },
};

export const PLAN_LIST: Plan[] = [PLANS.pack_10, PLANS.creator_60, PLANS.agency_300];

export function getPlan(id: string): Plan | null {
  if (id === "pack_10" || id === "creator_60" || id === "agency_300") {
    return PLANS[id];
  }
  return null;
}
