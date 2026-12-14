type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const IconeInicio = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z" /></svg>
);
export const IconeConversa = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M5 5h14v10H9l-4 4z" /></svg>
);
export const IconeBiblioteca = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><rect x="4" y="4" width="7" height="9" rx="1" /><rect x="13" y="4" width="7" height="5" rx="1" /><rect x="13" y="11" width="7" height="9" rx="1" /><rect x="4" y="15" width="7" height="5" rx="1" /></svg>
);
export const IconeClipe = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="m20 11.5-8.2 8.2a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8" /></svg>
);
export const IconeEnviar = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M12 19V5M5 12l7-7 7 7" /></svg>
);
export const IconeMais = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M12 5v14M5 12h14" /></svg>
);
export const IconeFechar = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const IconeArquivo = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5" /></svg>
);
export const IconeLink = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base}><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
);
