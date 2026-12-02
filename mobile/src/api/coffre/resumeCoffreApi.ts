import { CoffreResume } from "@/types/coffre";
import { getCoffres } from "@/api/coffre/coffreApi";
import { getEtatCoffre } from "@/api/evenement/evenementApi";
import { getDerniereMesure } from "@/api/mesure/mesureApi";

// Les coffres avec leur état et leur dernière mesure, pour la liste de l'onglet Coffres.
// Promise.all lance les lectures de tous les coffres en même temps plutôt qu'une à la fois.
// Promise.all : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/all
export async function getResumesCoffres(): Promise<CoffreResume[]> {
  const coffres = await getCoffres();

  return Promise.all(
    coffres.map(async (coffre) => {
      const [etat, derniereMesure] = await Promise.all([
        getEtatCoffre(coffre.id),
        getDerniereMesure(coffre.id),
      ]);
      return { coffre, etat, derniereMesure };
    })
  );
}
