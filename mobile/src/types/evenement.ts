// Timestamp : https://firebase.google.com/docs/reference/js/firestore_.timestamp
import { Timestamp } from "firebase/firestore";
import { Coffre } from "@/types/coffre";
import { Badge } from "@/types/badge";

// Les 7 types d'événements écrits par le montage
export type TypeEvenement =
  | "OUVERTURE"
  | "FERMETURE"
  | "BADGE_INCONNU"
  | "BADGE_REFUSE"
  | "CODE_ERRONE"
  | "TEMP_ALERTE"
  | "MOUVEMENT";

// Format d'un document evenements dans Firestore
export interface EvenementDoc {
  type: TypeEvenement;
  coffre: string;
  badge?: string; // présent seulement pour les événements liés à un badge
  horodatage: Timestamp;
}

// Un événement dans l'application
export interface Evenement {
  id: string;
  type: TypeEvenement;
  coffre: string;
  badge: string | null;
  horodatage: Date;
}

// Les filtres du Journal (null = tous)
export interface FiltresJournal {
  coffre: string | null;
  type: TypeEvenement | null;
}

// Tout ce qu'affiche le Journal : les événements, et les coffres et badges pour retrouver les noms
export interface DonneesJournal {
  evenements: Evenement[];
  coffres: Coffre[];
  badges: Badge[];
}
