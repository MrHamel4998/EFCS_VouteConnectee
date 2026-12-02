// Fichier généré par IA.
// Prompt : "Crée une fonction Firestore qui retourne les N dernières mesures d'un coffre
// (collection mesures, champs coffre et horodatage), de la plus récente à la plus ancienne,
// et une fonction qui retourne seulement la dernière mesure"

import { collection, getDocs, query, where, orderBy, limit } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Mesure, MesureDoc } from "@/types/mesure";
import { mapMesureDocToMesure } from "@/mappers/mesure/mesureMapper";

// Les dernières mesures d'un coffre, de la plus récente à la plus ancienne.
// where + orderBy sur des champs différents : Firestore exige un index composite
// (le message d'erreur contient un lien qui le crée).
// orderBy, limit : https://firebase.google.com/docs/firestore/query-data/order-limit-data?hl=fr
// Index : https://firebase.google.com/docs/firestore/query-data/indexing?hl=fr
export async function getMesures(coffreId: string, nombre: number): Promise<Mesure[]> {
  const q = query(
    collection(db, "mesures"),
    where("coffre", "==", coffreId),
    orderBy("horodatage", "desc"),
    limit(nombre)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => mapMesureDocToMesure(d.id, d.data() as MesureDoc));
}

// La dernière mesure d'un coffre (null s'il n'en a pas encore)
export async function getDerniereMesure(coffreId: string): Promise<Mesure | null> {
  const mesures = await getMesures(coffreId, 1);
  return mesures.length > 0 ? mesures[0] : null;
}
