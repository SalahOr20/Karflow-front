export const SUBSCRIPTION_STATUS: Record<string, { label: string; color: string; bg: string }> = {
  TRIAL: { label: 'En essai', color: 'text-amber-700', bg: 'bg-amber-50' },
  ACTIVE: { label: 'Actif', color: 'text-emerald-700', bg: 'bg-emerald-50' },
  EXPIRED: { label: 'Expir\u00e9', color: 'text-red-700', bg: 'bg-red-50' },
  SUSPENDED: { label: 'Suspendu', color: 'text-red-700', bg: 'bg-red-50' },
  CANCELLED: { label: 'Annul\u00e9', color: 'text-slate-700', bg: 'bg-slate-100' },
};
