import { Coffre, CoffreFormValues, CoffreInput } from "@/types/coffre";

// Convertit un texte saisi en nombre ("21,5" est accepté). null si ce n'est pas un nombre.
// Number.isFinite : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Number/isFinite
export function lireNombre(texte: string): number | null {
  const nettoye = texte.trim().replace(",", ".");
  if (nettoye === "") {
    return null;
  }
  const nombre = Number(nettoye);
  return Number.isFinite(nombre) ? nombre : null;
}

// Expressions régulières générées par IA
const FORMAT_ID = /^[A-Za-z0-9_-]+$/; // lettres, chiffres, - et _
const FORMAT_CODE = /^\d{4}$/; // exactement 4 chiffres

// Vérifie le formulaire. Retourne le premier message d'erreur, ou null si tout est valide.
export function validerCoffre(values: CoffreFormValues, verifierId: boolean): string | null {
  if (verifierId) {
    if (values.id.trim() === "") {
      return "L'identifiant du coffre est obligatoire.";
    }
    if (!FORMAT_ID.test(values.id.trim())) {
      return "L'identifiant ne peut contenir que des lettres, des chiffres, - et _ (ex. coffre-alice).";
    }
  }
  if (values.nom.trim() === "") {
    return "Le nom est obligatoire.";
  }
  if (!FORMAT_CODE.test(values.code.trim())) {
    return "Le code doit contenir exactement 4 chiffres.";
  }

  const tempMin = lireNombre(values.tempMin);
  const tempMax = lireNombre(values.tempMax);
  if (tempMin === null || tempMax === null) {
    return "Les limites de température doivent être des nombres.";
  }
  if (tempMin >= tempMax) {
    return "La température minimale doit être inférieure à la température maximale.";
  }
  return null;
}

// Convertit le formulaire (déjà validé) en données à enregistrer dans Firestore
export function versCoffreInput(values: CoffreFormValues): CoffreInput {
  return {
    nom: values.nom.trim(),
    code: values.code.trim(),
    tempMin: lireNombre(values.tempMin) ?? 0,
    tempMax: lireNombre(values.tempMax) ?? 0,
  };
}

// Coffre existant -> valeurs du formulaire (pour la modification)
export function versFormValues(coffre: Coffre): CoffreFormValues {
  return {
    id: coffre.id,
    nom: coffre.nom,
    code: coffre.code,
    tempMin: String(coffre.tempMin),
    tempMax: String(coffre.tempMax),
  };
}