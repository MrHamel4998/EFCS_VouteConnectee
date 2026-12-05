// Fichier IA : Selon le type d'événement, fichier pour obtenir les bonnes données rapidement

import { ComponentProps } from "react";
import { FontAwesome } from "@expo/vector-icons";
import { TypeEvenement } from "@/types/evenement";

// Le type des noms d'icônes FontAwesome ("lock", "unlock", ...)
type NomIcone = ComponentProps<typeof FontAwesome>["name"];

interface InfosEvenement {
  libelle: string;
  icone: NomIcone;
  couleur: string;
}

// Libellé lisible, icône et couleur de chaque type d'événement
export const INFOS_EVENEMENTS: Record<TypeEvenement, InfosEvenement> = {
  OUVERTURE: { libelle: "Ouverture", icone: "unlock", couleur: "#16a34a" },
  FERMETURE: { libelle: "Fermeture", icone: "lock", couleur: "#2563eb" },
  BADGE_INCONNU: { libelle: "Badge inconnu", icone: "question-circle", couleur: "#d97706" },
  BADGE_REFUSE: { libelle: "Badge refusé", icone: "ban", couleur: "#dc2626" },
  CODE_ERRONE: { libelle: "Code erroné", icone: "keyboard-o", couleur: "#dc2626" },
  TEMP_ALERTE: { libelle: "Alerte de température", icone: "thermometer-full", couleur: "#ea580c" },
  MOUVEMENT: { libelle: "Mouvement détecté", icone: "exclamation-triangle", couleur: "#7c3aed" },
};

// La liste des 7 types, dans l'ordre ci-dessus (pour le filtre du Journal)
export const TYPES_EVENEMENTS = Object.keys(INFOS_EVENEMENTS) as TypeEvenement[];