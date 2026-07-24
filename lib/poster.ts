export const POSTER_ACCENTS = [
  { bg: "bg-poster-rust", text: "text-white" },
  { bg: "bg-poster-forest", text: "text-white" },
  { bg: "bg-poster-sky", text: "text-white" },
  { bg: "bg-poster-sand", text: "text-poster-ink" },
  { bg: "bg-poster-plum", text: "text-white" },
  { bg: "bg-poster-ink", text: "text-white" },
] as const;

export function accentFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return POSTER_ACCENTS[hash % POSTER_ACCENTS.length];
}
