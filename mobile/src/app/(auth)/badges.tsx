// Fichier IA : "Fais l'écran d'affichage des badges (autres fichiers fournis et consignes fournies)"

import { useCallback, useState } from "react";
// RefreshControl : https://reactnative.dev/docs/refreshcontrol
import { View, Text, ScrollView, ActivityIndicator, RefreshControl, StyleSheet } from "react-native";
// useFocusEffect : https://docs.expo.dev/router/reference/hooks/#usefocuseffect
import { router, useFocusEffect } from "expo-router";
import BadgeCard from "@/components/BadgeCard";
import BadgeInconnuCard from "@/components/BadgeInconnuCard";
import { getDonneesBadges } from "@/api/badge/resumeBadgeApi";
import { DonneesBadges } from "@/types/badge";
import { messageErreurFirestore } from "@/utils/erreurs";

const DONNEES_VIDES: DonneesBadges = { badges: [], inconnus: [], coffres: [] };

export default function Badges() {
  const [donnees, setDonnees] = useState<DonneesBadges>(DONNEES_VIDES);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // useCallback : https://react.dev/reference/react/useCallback
  const charger = useCallback(() => {
    return getDonneesBadges()
      .then((data) => {
        setDonnees(data);
        setError(null);
      })
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch
      .catch((e) => {
        setError(messageErreurFirestore(e));
      });
  }, []);

  // Chargement chaque fois que l'écran est affiché (ex. au retour d'une assignation)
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

  // Nom d'un coffre à partir de son identifiant (l'identifiant si le coffre n'existe plus)
  const nomCoffre = (id: string) => donnees.coffres.find((c) => c.id === id)?.nom ?? id;

  if (loading) {
    return (
      <View style={styles.center}>
        {/* https://reactnative.dev/docs/activityindicator */}
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    // ScrollView : https://reactnative.dev/docs/scrollview
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
    >
      {/* Rendu conditionnel (&&) : https://react.dev/learn/conditional-rendering */}
      {error && <Text style={styles.error}>{error}</Text>}

      <Text style={styles.titreSection}>Badges inconnus ({donnees.inconnus.length})</Text>
      {/* Listes et clés (key) : https://react.dev/learn/rendering-lists */}
      {donnees.inconnus.length === 0 ? (
        <Text style={styles.empty}>
          Aucun badge inconnu. Présente une nouvelle carte à un coffre fermé pour la voir apparaître ici.
        </Text>
      ) : (
        donnees.inconnus.map((inconnu) => (
          <BadgeInconnuCard
            key={inconnu.uid}
            badge={inconnu}
            onAssigner={() => router.push({ pathname: "/badge/[uid]", params: { uid: inconnu.uid } })}
          />
        ))
      )}

      <Text style={styles.titreSection}>Badges enregistrés ({donnees.badges.length})</Text>
      {donnees.badges.length === 0 ? (
        <Text style={styles.empty}>Aucun badge enregistré.</Text>
      ) : (
        donnees.badges.map((badge) => (
          <BadgeCard
            key={badge.uid}
            badge={badge}
            nomsCoffres={badge.coffres.map(nomCoffre)}
            onPress={() => router.push({ pathname: "/badge/[uid]", params: { uid: badge.uid } })}
          />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eee",
  },
  content: {
    padding: 12,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  error: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: 10,
    borderRadius: 6,
    marginBottom: 10,
  },
  titreSection: {
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 8,
    marginBottom: 8,
  },
  empty: {
    color: "#555",
    fontSize: 13,
    marginBottom: 10,
  },
});