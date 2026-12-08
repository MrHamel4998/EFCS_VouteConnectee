import { collection, doc, getDoc, getDocs, setDoc, deleteDoc, query, orderBy } from "firebase/firestore";
import { db } from "@/firebaseConfig";
import { Badge, BadgeDoc } from "@/types/badge";
import { mapBadgeDocToBadge } from "@/mappers/badge/badgeMapper";

// Tous les badges enregistrés, triés par nom
export async function getBadges(): Promise<Badge[]> {
  const snapshot = await getDocs(query(collection(db, "badges"), orderBy("nom")));
  return snapshot.docs.map((d) => mapBadgeDocToBadge(d.id, d.data() as BadgeDoc));
}

// Un seul badge, par son UID (null s'il n'est pas enregistré)
export async function getBadge(uid: string): Promise<Badge | null> {
  const snapshot = await getDoc(doc(db, "badges", uid));
  return snapshot.exists() ? mapBadgeDocToBadge(snapshot.id, snapshot.data() as BadgeDoc) : null;
}

// Crée badges/{uid} (assignation d'un badge inconnu) ou le remplace (modification)
export async function enregistrerBadge(uid: string, data: BadgeDoc): Promise<void> {
  await setDoc(doc(db, "badges", uid), data);
}

// Suppression d'un badge
// deleteDoc : https://firebase.google.com/docs/firestore/manage-data/delete-data?hl=fr
export async function supprimerBadge(uid: string): Promise<void> {
  await deleteDoc(doc(db, "badges", uid));
}