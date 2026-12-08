import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  QueryConstraint,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { DonneesJournal, Evenement, EvenementDoc, FiltresJournal } from "@/types/evenement";
import { mapEvenementDocToEvenement } from "@/mappers/evenement/evenementMapper";
import { getCoffres } from "@/api/coffre/coffreApi";
import { getBadges } from "@/api/badge/badgeApi";

const NOMBRE_EVENEMENTS = 50;

// Fonction IA: Comment récupérer les 50 derniers événements du Firestore?
export async function getEvenements(filtres: FiltresJournal): Promise<Evenement[]> {
  const contraintes: QueryConstraint[] = [];
  if (filtres.coffre) {
    contraintes.push(where("coffre", "==", filtres.coffre));
  }
  if (filtres.type) {
    contraintes.push(where("type", "==", filtres.type));
  }
  contraintes.push(orderBy("horodatage", "desc"), limit(NOMBRE_EVENEMENTS));

  const snapshot = await getDocs(query(collection(db, "evenements"), ...contraintes));
  return snapshot.docs.map((d) => mapEvenementDocToEvenement(d.id, d.data() as EvenementDoc));
}

// Les événements, avec les coffres et les badges pour afficher leurs noms
// Promise.all : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/all
export async function getDonneesJournal(filtres: FiltresJournal): Promise<DonneesJournal> {
  const [evenements, coffres, badges] = await Promise.all([
    getEvenements(filtres),
    getCoffres(),
    getBadges(),
  ]);
  return { evenements, coffres, badges };
}