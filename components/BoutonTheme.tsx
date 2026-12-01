"use client";

export default function BoutonTheme() {
  function basculer() {
    const html = document.documentElement;
    const sombreActuel =
      html.dataset.theme === "dark" || (!html.dataset.theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
    const suivant = sombreActuel ? "light" : "dark";
    html.dataset.theme = suivant;
    try {
      localStorage.setItem("macs-theme", suivant);
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={basculer}
      className="size-9 grid place-items-center rounded-lg hover:bg-papier-2"
      aria-label="Basculer thème clair / sombre"
      title="Thème clair / sombre"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      </svg>
    </button>
  );
}
