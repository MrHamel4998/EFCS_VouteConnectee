import { Mesure, MesureDoc } from "@/types/mesure";

// Document Firestore -> mesure de l'application
// toDate : https://firebase.google.com/docs/reference/js/firestore_.timestamp#timestamptodate
export const mapMesureDocToMesure = (id: string, data: MesureDoc): Mesure => ({
  id,
  coffre: data.coffre,
  temperature: data.temperature,
  horodatage: data.horodatage ? data.horodatage.toDate() : new Date(0),
});
