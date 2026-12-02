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
