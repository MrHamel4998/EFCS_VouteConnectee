import { DonneesBadges } from "@/types/badge";
import { getBadges } from "@/api/badge/badgeApi";
import { getCoffres } from "@/api/coffre/coffreApi";
import { getBadgesInconnus } from "@/api/evenement/evenementApi";

// Tout ce qu'affiche l'onglet Badges : badges enregistrés, badges inconnus et coffres
// (les coffres servent à afficher le nom des coffres autorisés)
// Promise.all : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/all
export async function getDonneesBadges(): Promise<DonneesBadges> {
  const [badges, coffres] = await Promise.all([getBadges(), getCoffres()]);
  const inconnus = await getBadgesInconnus(badges.map((b) => b.uid));
  return { badges, inconnus, coffres };
}