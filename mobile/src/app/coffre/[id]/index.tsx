import { useCallback, useState } from "react";
// RefreshControl : https://reactnative.dev/docs/refreshcontrol
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
// useFocusEffect : https://docs.expo.dev/router/reference/hooks/#usefocuseffect
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import MesureItem from "@/components/MesureItem";
import { getCoffre } from "@/api/coffre/coffreApi";
import { getMesures } from "@/api/mesure/mesureApi";
import { Coffre } from "@/types/coffre";
import { Mesure } from "@/types/mesure";
import { formatDateHeure } from "@/utils/format";
import { messageErreurFirestore } from "@/utils/erreurs";

const NOMBRE_MESURES = 20;

export default function DetailCoffre() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [coffre, setCoffre] = useState<Coffre | null>(null);
  const [mesures, setMesures] = useState<Mesure[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Le coffre et ses 20 dernières mesures, lus en même temps
  // useCallback : https://react.dev/reference/react/useCallback
  // Promise.all : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/all
  const charger = useCallback(() => {
    return Promise.all([getCoffre(id), getMesures(id, NOMBRE_MESURES)])
      .then(([coffreLu, mesuresLues]) => {
        setCoffre(coffreLu);
        setMesures(mesuresLues);
        setError(null);
      })
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch
      .catch((e) => {
        setError(messageErreurFirestore(e));
      });
  }, [id]);

  // Rechargé chaque fois que l'écran est affiché (ex. au retour de la modification)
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

  if (loading) {
    return (
      <View style={styles.center}>
        {/* https://reactnative.dev/docs/activityindicator */}
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!coffre) {
    return (
      <View style={styles.center}>
        <Text>{error ?? "Ce coffre n'existe pas."}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* refreshControl, ListHeaderComponent, ListEmptyComponent : https://reactnative.dev/docs/flatlist */}
      {/* Généré par IA (contentInsetAdjustmentBehavior). Prompt : "Dans la vue pour ajouter un coffre
          on ne voit pas le haut du form caché par le header". iOS : l'en-tête natif est transparent.
          https://reactnative.dev/docs/scrollview#contentinsetadjustmentbehavior-ios */}
      <FlatList
        contentInsetAdjustmentBehavior="automatic"
        data={mesures}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MesureItem mesure={item} tempMin={coffre.tempMin} tempMax={coffre.tempMax} />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        ListHeaderComponent={
          <View>
            {/* Rendu conditionnel (&&) : https://react.dev/learn/conditional-rendering */}
            {error && <Text style={styles.error}>{error}</Text>}

            <View style={styles.infos}>
              <Text style={styles.nom}>{coffre.nom}</Text>
              <Text style={styles.id}>{coffre.id}</Text>
              <Text style={styles.detail}>
                Limites : {coffre.tempMin} °C à {coffre.tempMax} °C
              </Text>
              <Text style={styles.detail}>
                Enregistré le {formatDateHeure(coffre.dateCreation)}
              </Text>

              <TouchableOpacity
                style={styles.modifier}
                onPress={() =>
                  router.push({ pathname: "/coffre/[id]/modifier", params: { id: coffre.id } })
                }
              >
                <Text style={styles.modifierTexte}>Modifier le coffre</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.titreSection}>{NOMBRE_MESURES} dernières mesures</Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            Aucune mesure pour ce coffre. Le montage en envoie une toutes les 60 secondes.
          </Text>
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
  infos: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  nom: {
    fontSize: 18,
    fontWeight: "bold",
  },
  id: {
    color: "#777",
    marginBottom: 8,
  },
  detail: {
    color: "#555",
    marginBottom: 2,
  },
  modifier: {
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#2563eb",
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: "center",
  },
  modifierTexte: {
    color: "#2563eb",
    fontWeight: "bold",
  },
  titreSection: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 8,
  },
  empty: {
    textAlign: "center",
    color: "#555",
    marginTop: 10,
  },
});