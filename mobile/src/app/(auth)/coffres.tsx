import { useCallback, useState } from "react";
// RefreshControl : https://reactnative.dev/docs/refreshcontrol
import { View, Text, FlatList, ActivityIndicator, RefreshControl, StyleSheet, TouchableOpacity } from "react-native";
// useFocusEffect : https://docs.expo.dev/router/reference/hooks/#usefocuseffect
import { useFocusEffect, router } from "expo-router";
import CoffreCard from "@/components/CoffreCard";
import { getResumesCoffres } from "@/api/coffre/resumeCoffreApi";
import { CoffreResume } from "@/types/coffre";
import { messageErreurFirestore } from "@/utils/erreurs";

export default function Coffres() {
  const [resumes, setResumes] = useState<CoffreResume[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Lecture des coffres dans Firestore (pas d'écoute en temps réel)
  // useCallback : https://react.dev/reference/react/useCallback
  const chargerCoffres = useCallback(() => {
    return getResumesCoffres()
      .then((data) => {
        setResumes(data);
        setError(null);
      })
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch
      .catch((e) => {
        setError(messageErreurFirestore(e));
      });
  }, []);

  // Chargement chaque fois que l'écran est affiché (ex. au retour de l'ajout d'un coffre)
  useFocusEffect(
    useCallback(() => {
      chargerCoffres()
        // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally
        .finally(() => {
          setLoading(false);
        });
    }, [chargerCoffres])
  );

  // Geste de rafraîchissement : tirer la liste vers le bas
  const handleRefresh = () => {
    setRefreshing(true);
    chargerCoffres().finally(() => {
      setRefreshing(false);
    });
  };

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
      <TouchableOpacity style={styles.ajouter} onPress={() => router.push("/coffre/nouveau")}>
        <Text style={styles.ajouterTexte}>+ Ajouter un coffre</Text>
      </TouchableOpacity>
      {/* Rendu conditionnel (&&) : https://react.dev/learn/conditional-rendering */}
      {error && <Text style={styles.error}>{error}</Text>}

      {/* refreshControl, ListEmptyComponent : https://reactnative.dev/docs/flatlist */}
      <FlatList
        data={resumes}
        keyExtractor={(item) => item.coffre.id}
        renderItem={({ item }) => (
          <CoffreCard
            resume={item}
            onPress={() =>
              router.push({ pathname: "/coffre/[id]", params: { id: item.coffre.id } })
            }
          />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        ListEmptyComponent={
          !error ? (
            <Text style={styles.empty}>
              Aucun coffre enregistré. Ajoute ton premier coffre avec son identifiant.
            </Text>
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
    ajouter: {
    backgroundColor: "#2563eb",
    margin: 12,
    marginBottom: 0,
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  ajouterTexte: {
    color: "white",
    fontWeight: "bold",
  },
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
    flexGrow: 1,
  },
  error: {
    backgroundColor: "#fee2e2",
    color: "#dc2626",
    padding: 10,
    margin: 12,
    marginBottom: 0,
    borderRadius: 6,
  },
  empty: {
    textAlign: "center",
    color: "#555",
    marginTop: 40,
  },
});
