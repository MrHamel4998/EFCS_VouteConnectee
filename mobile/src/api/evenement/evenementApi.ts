// Fichier généré par IA.
// Prompt : "Crée une fonction Firestore qui déduit l'état d'un coffre (OUVERT ou FERME)
// à partir de son dernier événement OUVERTURE ou FERMETURE dans la collection evenements,
// un coffre sans événement étant ouvert"

import { collection, getDocs, query, where, orderBy, limit } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { EtatCoffre } from "@/types/coffre";
import { EvenementDoc } from "@/types/evenement";
import { BadgeInconnu } from "@/types/badge";
import { mapEvenementDocToEvenement } from "@/mappers/evenement/evenementMapper";

// État d'un coffre, déduit de son dernier événement OUVERTURE ou FERMETURE.
// Un coffre sans événement est ouvert (c'est son état au démarrage du montage).
// where "in" : https://firebase.google.com/docs/firestore/query-data/queries?hl=fr#in_not-in_and_array-contains-any
// orderBy, limit : https://firebase.google.com/docs/firestore/query-data/order-limit-data?hl=fr
export async function getEtatCoffre(coffreId: string): Promise<EtatCoffre> {
  const q = query(
    collection(db, "evenements"),
    where("coffre", "==", coffreId),
    where("type", "in", ["OUVERTURE", "FERMETURE"]),
    orderBy("horodatage", "desc"),
    limit(1)
  );
  const snapshot = await getDocs(q);

  if (snapshot.empty) {
    return "OUVERT";
  }
  const dernier = snapshot.docs[0].data() as EvenementDoc;
  return dernier.type === "FERMETURE" ? "FERME" : "OUVERT";
}

// Les badges inconnus : UID des événements BADGE_INCONNU qui ne sont pas encore enregistrés,
// sans doublons, avec la date de leur dernière tentative.
export async function getBadgesInconnus(uidsEnregistres: string[]): Promise<BadgeInconnu[]> {
  const q = query(
    collection(db, "evenements"),
    where("type", "==", "BADGE_INCONNU"),
    orderBy("horodatage", "desc")
  );
  const snapshot = await getDocs(q);

  // Les événements arrivent du plus récent au plus ancien : la première date vue
  // pour un UID est donc celle de sa dernière tentative.
  const inconnus = new Map<string, Date>();
  snapshot.docs.forEach((d) => {
    const evenement = mapEvenementDocToEvenement(d.id, d.data() as EvenementDoc);
    const uid = evenement.badge;
    if (uid && !uidsEnregistres.includes(uid) && !inconnus.has(uid)) {
      inconnus.set(uid, evenement.horodatage);
    }
  });

  return Array.from(inconnus, ([uid, derniereTentative]) => ({ uid, derniereTentative }));
}
