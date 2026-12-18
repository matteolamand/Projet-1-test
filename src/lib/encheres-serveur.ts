import { getDb } from "./mongodb";
import { ENCHERES, PAS_MINIMUM } from "./encheres";
export async function etatEncheres(email: string | null) {
  const db = await getDb();
  if (!db) return null;
  const meta = db.collection("encheres_meta");
  let debutDoc = await meta.findOne({ _id: "debut" as never });
  if (!debutDoc) {
    const debut = Date.now();
    await meta.insertOne({ _id: "debut" as never, debut });
    debutDoc = { debut } as never;
  }
  const debut = (debutDoc as unknown as { debut: number }).debut;
  const offres = await db.collection("offres").find({}).toArray();
  const etats = ENCHERES.map(seed => {
    const pourCarte = offres.filter(o => o.slug === seed.slug);
    const meilleure = pourCarte.reduce((m, o) => Math.max(m, o.montant), 0);
    const gagnant = pourCarte.find(o => o.montant === meilleure)?.email ?? null;
    const fin = debut + seed.dureeMinutes * 60000;
    const terminee = Date.now() >= fin;
    return {
      slug: seed.slug, fin, terminee,
      offreActuelle: Math.max(seed.offreDepart, meilleure),
      nbOffres: seed.nbOffres + pourCarte.length,
      jeMene: !!email && gagnant === email && meilleure > seed.offreDepart,
      jaiEncheri: !!email && pourCarte.some(o => o.email === email),
      pasMinimum: PAS_MINIMUM,
    };
  });
  // Gain : carte terminée menée par l'utilisateur -> collection
  if (email) {
    const gagnees = etats.filter(e => e.terminee && e.jeMene).map(e => e.slug);
    if (gagnees.length)
      await db.collection("collections").updateOne({ email }, { $addToSet: { cartes: { $each: gagnees } } }, { upsert: true });
  }
  return etats;
}
