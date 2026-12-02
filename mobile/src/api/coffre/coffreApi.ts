// Fichier généré par IA.
// Prompt : "Crée un fichier qui regroupe les accès Firestore à la collection coffres
// (obtenir tous les coffres triés par nom, obtenir un coffre par son id, créer un coffre
// en refusant un id déjà enregistré, modifier le nom, le code et les limites) avec mes
// types CoffreDoc, Coffre, CoffreInput et mon mapper"

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Coffre, CoffreDoc, CoffreInput } from "@/types/coffre";
import { mapCoffreDocToCoffre } from "@/mappers/coffre/coffreMapper";

// Tous les coffres, triés par nom
// orderBy : https://firebase.google.com/docs/firestore/query-data/order-limit-data?hl=fr
export async function getCoffres(): Promise<Coffre[]> {
  const snapshot = await getDocs(query(collection(db, "coffres"), orderBy("nom")));
  return snapshot.docs.map((d) => mapCoffreDocToCoffre(d.id, d.data() as CoffreDoc));
}

// Un seul coffre, par son identifiant (null s'il n'existe pas)
export async function getCoffre(id: string): Promise<Coffre | null> {
  const snapshot = await getDoc(doc(db, "coffres", id));
  return snapshot.exists() ? mapCoffreDocToCoffre(snapshot.id, snapshot.data() as CoffreDoc) : null;
}

// Enregistrement d'un coffre : crée coffres/{id}, ce qui permet au montage de se jumeler.
// Un identifiant déjà enregistré est refusé.
export async function createCoffre(id: string, input: CoffreInput): Promise<void> {
  const ref = doc(db, "coffres", id);

  const existing = await getDoc(ref);
  if (existing.exists()) {
    throw new Error(`L'identifiant « ${id} » est déjà enregistré.`);
  }

  // Timestamp.now : https://firebase.google.com/docs/reference/js/firestore_.timestamp#timestampnow
  const data: CoffreDoc = { ...input, dateCreation: Timestamp.now() };
  await setDoc(ref, data);
}

// Modification du nom, du code et des limites (l'identifiant ne change pas)
// updateDoc : https://firebase.google.com/docs/firestore/manage-data/add-data?hl=fr#update-data
export async function updateCoffre(id: string, input: CoffreInput): Promise<void> {
  await updateDoc(doc(db, "coffres", id), { ...input });
}
