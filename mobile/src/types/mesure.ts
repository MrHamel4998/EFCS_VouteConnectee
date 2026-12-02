// Timestamp : https://firebase.google.com/docs/reference/js/firestore_.timestamp
import { Timestamp } from "firebase/firestore";

// Format d'un document mesures dans Firestore
export interface MesureDoc {
  coffre: string;
  temperature: number;
  horodatage: Timestamp;
}

// Une mesure dans l'application
export interface Mesure {
  id: string;
  coffre: string;
  temperature: number;
  horodatage: Date;
}
