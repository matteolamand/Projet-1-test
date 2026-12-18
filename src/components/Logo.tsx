// Logo Cards Collector — POINT UNIQUE à remplacer quand Matteo enverra son
// nouveau logo : changer ce composant suffit (nav, pack, dos de carte).
export default function Logo({ taille = 96 }: { taille?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-full bg-[#fadfb5] font-display font-black text-black ring-4 ring-black"
      style={{ width: taille, height: taille, fontSize: taille * 0.36 }} aria-label="Cards Collector">
      CC
    </span>
  );
}
