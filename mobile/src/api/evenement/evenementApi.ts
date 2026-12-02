// Fichier généré par IA.
// Prompt : "Crée une fonction Firestore qui déduit l'état d'un coffre (OUVERT ou FERME)
// à partir de son dernier événement OUVERTURE ou FERMETURE dans la collection evenements,
// un coffre sans événement étant ouvert"

import { collection, getDocs, query, where, orderBy, limit } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { EtatCoffre } from "@/types/coffre";
import { EvenementDoc } from "@/types/evenement";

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
