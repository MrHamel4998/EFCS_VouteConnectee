import { BadgeDoc } from "@/types/badge";

export function validerBadge(values: BadgeDoc, nombreCoffresEnregistres: number): string | null {
  if (values.nom.trim() === "") {
    return "Le nom de la personne est obligatoire.";
  }
  if (nombreCoffresEnregistres === 0) {
    return "Aucun coffre n'est enregistré. Ajoute d'abord un coffre dans l'onglet Coffres.";
  }
  if (values.coffres.length === 0) {
    return "Coche au moins un coffre que ce badge peut ouvrir.";
  }
  return null;
}