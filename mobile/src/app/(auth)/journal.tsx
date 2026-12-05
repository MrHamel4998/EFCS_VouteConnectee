// Fichier IA : Comment faire l'écran du journal (consignes fournies et autres fichiers fournis)
import { useCallback, useState } from "react";
// RefreshControl : https://reactnative.dev/docs/refreshcontrol
import { View, Text, FlatList, ActivityIndicator, RefreshControl, StyleSheet } from "react-native";
// useFocusEffect : https://docs.expo.dev/router/reference/hooks/#usefocuseffect
import { useFocusEffect } from "expo-router";
import EvenementItem from "@/components/EvenementItem";
import FiltreChips, { OptionFiltre } from "@/components/FiltreChips";
import { getDonneesJournal } from "@/api/evenement/journalApi";
import { DonneesJournal, FiltresJournal, TypeEvenement } from "@/types/evenement";
import { INFOS_EVENEMENTS, TYPES_EVENEMENTS } from "@/utils/evenements";
import { messageErreurFirestore } from "@/utils/erreurs";

const FILTRES_INITIAUX: FiltresJournal = { coffre: null, type: null };
const DONNEES_VIDES: DonneesJournal = { evenements: [], coffres: [], badges: [] };

export default function Journal() {
  const [filtres, setFiltres] = useState<FiltresJournal>(FILTRES_INITIAUX);
  const [donnees, setDonnees] = useState<DonneesJournal>(DONNEES_VIDES);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Lecture des événements selon les filtres courants.
  // Comme charger dépend de filtres, un changement de filtre relance le chargement.
  // useCallback : https://react.dev/reference/react/useCallback
  const charger = useCallback(() => {
    return getDonneesJournal(filtres)
      .then((data) => {
        setDonnees(data);
        setError(null);
      })
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch
      .catch((e) => {
        setError(messageErreurFirestore(e));
      });
  }, [filtres]);

  // À l'affichage de l'écran, et chaque fois que les filtres changent
  useFocusEffect(
    useCallback(() => {
      charger()
        // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally
        .finally(() => {
          setLoading(false);
        });
    }, [charger])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    charger().finally(() => {
      setRefreshing(false);
    });
  };

  // Nom du coffre (son identifiant s'il n'existe plus)
  const nomCoffre = (id: string) => donnees.coffres.find((c) => c.id === id)?.nom ?? id;

  // Nom de la personne associée au badge, ou son UID s'il est inconnu (null si pas de badge)
  const nomPersonne = (uid: string | null) =>
    uid === null ? null : donnees.badges.find((b) => b.uid === uid)?.nom ?? uid;

  // Les options des deux filtres, avec « Tous » en premier
  const optionsCoffres: OptionFiltre[] = [
    { valeur: null, libelle: "Tous" },
    ...donnees.coffres.map((c) => ({ valeur: c.id, libelle: c.nom })),
  ];
  const optionsTypes: OptionFiltre[] = [
    { valeur: null, libelle: "Tous" },
    ...TYPES_EVENEMENTS.map((type) => ({ valeur: type, libelle: INFOS_EVENEMENTS[type].libelle })),
  ];

  if (loading) {
    return (
      <View style={styles.center}>
        {/* https://reactnative.dev/docs/activityindicator */}
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* refreshControl, ListHeaderComponent, ListEmptyComponent : https://reactnative.dev/docs/flatlist */}
      <FlatList
        data={donnees.evenements}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <EvenementItem
            evenement={item}
            nomCoffre={nomCoffre(item.coffre)}
            nomPersonne={nomPersonne(item.badge)}
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        ListHeaderComponent={
          <View>
            <FiltreChips
              titre="Coffre"
              options={optionsCoffres}
              valeur={filtres.coffre}
              onChange={(valeur) => setFiltres((prev) => ({ ...prev, coffre: valeur }))}
            />
            <FiltreChips
              titre="Type d'événement"
              options={optionsTypes}
              valeur={filtres.type}
              onChange={(valeur) =>
                setFiltres((prev) => ({ ...prev, type: valeur as TypeEvenement | null }))
              }
            />

            {/* Rendu conditionnel (&&) : https://react.dev/learn/conditional-rendering */}
            {error && <Text style={styles.error}>{error}</Text>}

            <Text style={styles.compteur}>
              {donnees.evenements.length} événement(s), du plus récent au plus ancien (50 au maximum)
            </Text>
          </View>
        }
        ListEmptyComponent={
          !error ? <Text style={styles.empty}>Aucun événement pour ces filtres.</Text> : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eee",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    padding: 12,
  },
  error: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: 10,
    borderRadius: 6,
    marginBottom: 10,
  },
  compteur: {
    fontSize: 12,
    color: "#666",
    marginBottom: 8,
  },
  empty: {
    textAlign: "center",
    color: "#555",
    marginTop: 20,
  },
});