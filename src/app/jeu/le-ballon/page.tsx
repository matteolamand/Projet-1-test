import { redirect } from "next/navigation";

// « Coup d'envoi » remplace « Le ballon » (prompt Matteo 2026-12-31).
export default function LeBallon() {
  redirect("/jeu/coup-denvoi");
}
