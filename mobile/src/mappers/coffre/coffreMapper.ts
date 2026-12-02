import { Coffre, CoffreDoc } from "@/types/coffre";

// Document Firestore -> coffre de l'application
// toDate : https://firebase.google.com/docs/reference/js/firestore_.timestamp#timestamptodate
export const mapCoffreDocToCoffre = (id: string, data: CoffreDoc): Coffre => ({
  id,
  nom: data.nom,
  code: data.code,
  tempMin: data.tempMin,
  tempMax: data.tempMax,
  dateCreation: data.dateCreation ? data.dateCreation.toDate() : new Date(0),
});
