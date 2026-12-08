import { useEffect, useState } from "react";
// Alert : https://reactnative.dev/docs/alert
import { View, Text, ActivityIndicator, Alert, StyleSheet } from "react-native";
// Stack.Screen dans un écran (titre dynamique) : https://docs.expo.dev/router/advanced/stack/
import { router, Stack, useLocalSearchParams } from "expo-router";
import BadgeForm from "@/components/BadgeForm";
import { enregistrerBadge, getBadge, supprimerBadge } from "@/api/badge/badgeApi";
import { getCoffres } from "@/api/coffre/coffreApi";
import { Badge, BadgeDoc } from "@/types/badge";
import { Coffre } from "@/types/coffre";
import { messageErreurFirestore } from "@/utils/erreurs";

export default function BadgeScreen() {
  const { uid } = useLocalSearchParams<{ uid: string }>();

  const [badge, setBadge] = useState<Badge | null>(null);
  const [coffres, setCoffres] = useState<Coffre[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Le badge (null s'il est inconnu) et la liste des coffres à cocher
  // Promise.all : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/all
  useEffect(() => {
    Promise.all([getBadge(uid), getCoffres()])
      .then(([badgeLu, coffresLus]) => {
        setBadge(badgeLu);
        setCoffres(coffresLus);
      })
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch
      .catch((e) => {
        setError(messageErreurFirestore(e));
      })
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally
      .finally(() => {
        setLoading(false);
      });
  }, [uid]);

  // Crée ou remplace badges/{uid}, puis revient à l'onglet Badges
  const handleSubmit = async (values: BadgeDoc) => {
    await enregistrerBadge(uid, values);
    router.back();
  };

  // Suppression après confirmation
  // Aide IA pour alerte: "Comment faire une alerte au user pour la suppression du badge"
  const handleDelete = () => {
    Alert.alert(
      "Supprimer le badge",
      `Le badge ${uid} (${badge?.nom}) sera supprimé. S'il est présenté de nouveau à un coffre, il sera refusé comme badge inconnu.`,
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: () => {
            supprimerBadge(uid)
              .then(() => router.back())
              .catch((e) => {
                Alert.alert("Erreur", messageErreurFirestore(e));
              });
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        {/* https://reactnative.dev/docs/activityindicator */}
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text>{error}</Text>
      </View>
    );
  }

  // Badge déjà enregistré : modification. Sinon : assignation d'un badge inconnu.
  const modification = badge !== null;

  return (
    <>
      <Stack.Screen options={{ title: modification ? "Modifier le badge" : "Assigner le badge" }} />
      <BadgeForm
        uid={uid}
        initialValues={badge ?? { nom: "", coffres: [], actif: true }}
        coffres={coffres}
        afficherActif={modification}
        submitLabel={modification ? "Enregistrer les modifications" : "Assigner le badge"}
        onSubmit={handleSubmit}
        onDelete={modification ? handleDelete : undefined}
      />
    </>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
});