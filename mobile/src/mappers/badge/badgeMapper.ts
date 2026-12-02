import { Badge, BadgeDoc } from "@/types/badge";

// Document Firestore -> badge de l'application 
export const mapBadgeDocToBadge = (uid: string, data: BadgeDoc): Badge => ({
  uid,
  nom: data.nom,
  coffres: data.coffres ?? [],
  actif: data.actif ?? false,
});
