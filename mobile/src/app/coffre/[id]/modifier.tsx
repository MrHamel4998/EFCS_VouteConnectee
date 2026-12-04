import { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import CoffreForm from "@/components/CoffreForm";
import { getCoffre, updateCoffre } from "@/api/coffre/coffreApi";
import { Coffre, CoffreFormValues } from "@/types/coffre";
import { versCoffreInput, versFormValues } from "@/utils/validationCoffre";
import { messageErreurFirestore } from "@/utils/erreurs";

export default function ModifierCoffre() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [coffre, setCoffre] = useState<Coffre | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Lecture du coffre à modifier (une seule fois)
  useEffect(() => {
    getCoffre(id)
      .then((data) => {
        setCoffre(data);
      })
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch
      .catch((e) => {
        setError(messageErreurFirestore(e));
      })
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  // Enregistre le nom, le code et les limites, puis revient au détail
  const handleSubmit = async (values: CoffreFormValues) => {
    await updateCoffre(id, versCoffreInput(values));
    router.back();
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
    <CoffreForm
      initialValues={versFormValues(coffre)}
      idModifiable={false}
      submitLabel="Enregistrer les modifications"
      onSubmit={handleSubmit}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});