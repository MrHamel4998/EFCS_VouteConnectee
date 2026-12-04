import { Coffre } from "@/types/coffre";

// Format d'un document badges dans Firestore
export interface BadgeDoc {
  nom: string;
  coffres: string[];
  actif: boolean;
}

// Un badge dans l'application
// extends : https://www.typescriptlang.org/docs/handbook/2/objects.html#extending-types
export interface Badge extends BadgeDoc {
  uid: string;
}

// Un badge inconnu : un UID apparu dans un événement BADGE_INCONNU, pas encore enregistré
export interface BadgeInconnu {
  uid: string;
  derniereTentative: Date;
}

// Tout ce qu'affiche l'onglet Badges
export interface DonneesBadges {
  badges: Badge[];
  inconnus: BadgeInconnu[];
  coffres: Coffre[];
}
