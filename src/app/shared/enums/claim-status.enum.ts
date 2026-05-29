export const CLAIM_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  OPEN: { label: 'Ouverte', color: 'text-blue-700', bg: 'bg-blue-50' },
  IN_PROGRESS: { label: 'En cours', color: 'text-amber-700', bg: 'bg-amber-50' },
  RESOLVED: { label: 'Résolue', color: 'text-emerald-700', bg: 'bg-emerald-50' },
  CLOSED: { label: 'Fermée', color: 'text-slate-700', bg: 'bg-slate-100' },
};
