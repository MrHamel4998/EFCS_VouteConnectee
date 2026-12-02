import { Evenement, EvenementDoc } from "@/types/evenement";

// Document Firestore -> événement de l'application
// toDate : https://firebase.google.com/docs/reference/js/firestore_.timestamp#timestamptodate
export const mapEvenementDocToEvenement = (id: string, data: EvenementDoc): Evenement => ({
  id,
  type: data.type,
  coffre: data.coffre,
  badge: data.badge ?? null,
  horodatage: data.horodatage ? data.horodatage.toDate() : new Date(0),
});
