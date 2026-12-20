// Logo Cards Collector — POINT UNIQUE à remplacer quand Matteo enverra son
// nouveau logo : changer ce composant suffit (nav, pack, dos de carte).
export default function Logo({ taille = 96, variante = "creme" }: { taille?: number; variante?: "creme" | "or" }) {
  if (variante === "or") {
    return (
      <span className="flex shrink-0 items-center justify-center rounded-full font-display font-black text-[#f6e27a] ring-2 ring-[#d4af37]"
        style={{ width: taille, height: taille, fontSize: taille * 0.36,
          background: "radial-gradient(circle at 50% 35%, rgba(212,175,55,.35), rgba(0,0,0,.85) 75%)",
          boxShadow: "0 0 34px rgba(212,175,55,.55), inset 0 0 22px rgba(212,175,55,.35)" }}
        aria-label="Cards Collector">
        CC
      </span>
    );
  }
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-[#fadfb5] font-display font-black text-black ring-4 ring-black"
      style={{ width: taille, height: taille, fontSize: taille * 0.36 }} aria-label="Cards Collector">
      CC
    </span>
  );
}
