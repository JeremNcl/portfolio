// Builds a link that keeps working whether the site is served from the domain
// root (JeremNcl.github.io) or from a sub-path (JeremNcl.github.io/portfolio),
// as set by `base` in astro.config.mjs.
export function url(path = ""): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}/${path.replace(/^\//, "")}`;
}
