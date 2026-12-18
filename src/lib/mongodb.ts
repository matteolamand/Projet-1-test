import { MongoClient } from "mongodb";
// Connexion MongoDB Atlas, activée dès que MONGODB_URI est définie
// (dans .env en local, dans les variables Vercel en production).
// Sans elle, l'app sert le catalogue de départ intégré.
let client: MongoClient | null = null;
export async function getDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;
  if (!client) { client = new MongoClient(uri); await client.connect(); }
  return client.db(process.env.MONGODB_DB ?? "cardcollector");
}
