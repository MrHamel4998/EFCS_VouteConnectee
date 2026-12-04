// Timestamp : https://firebase.google.com/docs/reference/js/firestore_.timestamp
import { Timestamp } from "firebase/firestore";
import { Mesure } from "@/types/mesure";

// Format d'un document coffres dans Firestore
export interface CoffreDoc {
  nom: string;
  code: string;
  tempMin: number;
  tempMax: number;
  dateCreation: Timestamp;
}

// Un coffre dans l'application
export interface Coffre {
  id: string;
  nom: string;
  code: string;
  tempMin: number;
  tempMax: number;
  dateCreation: Date;
}

// Les champs saisis dans les formulaires d'ajout et de modification
export interface CoffreInput {
  nom: string;
  code: string;
  tempMin: number;
  tempMax: number;
}

// État d'un coffre, déduit de son dernier événement OUVERTURE ou FERMETURE
export type EtatCoffre = "OUVERT" | "FERME";

// Ce qu'affiche la liste des coffres : le coffre, son état et sa dernière mesure
export interface CoffreResume {
  coffre: Coffre;
  etat: EtatCoffre;
  derniereMesure: Mesure | null;
}

// Les valeurs du formulaire d'un coffre, telles que saisies (des textes)
export interface CoffreFormValues {
  id: string;
  nom: string;
  code: string;
  tempMin: string;
  tempMax: string;
}
