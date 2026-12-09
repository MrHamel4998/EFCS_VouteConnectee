import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
} from "react-native";
import { CoffreFormValues } from "@/types/coffre";
import { validerCoffre } from "@/utils/validationCoffre";
import { messageErreurFirestore } from "@/utils/erreurs";

type CoffreFormProps = {
  initialValues: CoffreFormValues;
  idModifiable: boolean;
  submitLabel: string;
  onSubmit: (values: CoffreFormValues) => Promise<void>;
};

// Formulaire réutilisé pour l'ajout (identifiant modifiable) et la modification (identifiant bloqué)
export default function CoffreForm({
  initialValues,
  idModifiable,
  submitLabel,
  onSubmit,
}: CoffreFormProps) {
  const [values, setValues] = useState<CoffreFormValues>(initialValues);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Met à jour un seul champ du formulaire
  // keyof : https://www.typescriptlang.org/docs/handbook/2/keyof-types.html
  const changer = (champ: keyof CoffreFormValues, texte: string) => {
    setValues((prev) => ({ ...prev, [champ]: texte }));
  };

  const handleSubmit = () => {
    const erreur = validerCoffre(values, idModifiable);
    if (erreur) {
      setError(erreur);
      return;
    }

    setError(null);
    setSaving(true);
    onSubmit(values)
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch
      .catch((e) => {
        setError(messageErreurFirestore(e));
      })
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally
      .finally(() => {
        setSaving(false);
      });
  };

  return (
    // ScrollView : https://reactnative.dev/docs/scrollview
    // keyboardShouldPersistTaps : https://reactnative.dev/docs/scrollview#keyboardshouldpersisttaps
    // Généré par IA (contentInsetAdjustmentBehavior).
    // Prompt : "Dans la vue pour ajouter un coffre on ne voit pas le haut du form caché par le header"
    // iOS : l'en-tête natif est transparent, le contenu doit laisser de l'espace sous lui.
    // https://reactnative.dev/docs/scrollview#contentinsetadjustmentbehavior-ios
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={styles.label}>Identifiant du coffre</Text>
      {/* editable, keyboardType, maxLength, autoCapitalize, autoCorrect : https://reactnative.dev/docs/textinput */}
      <TextInput
        value={values.id}
        onChangeText={(texte) => changer("id", texte)}
        editable={idModifiable}
        placeholder="ex. coffre-alice"
        placeholderTextColor="#888"
        autoCapitalize="none"
        autoCorrect={false}
        style={[styles.input, !idModifiable && styles.inputBloque]}
      />
      <Text style={styles.aide}>
        {idModifiable
          ? "Doit être identique à celui défini dans le programme du montage (secrets.h)."
          : "L'identifiant ne peut pas être modifié."}
      </Text>

      <Text style={styles.label}>Nom</Text>
      <TextInput
        value={values.nom}
        onChangeText={(texte) => changer("nom", texte)}
        placeholder="ex. Coffre d'Alice"
        placeholderTextColor="#888"
        style={styles.input}
      />

      <Text style={styles.label}>Code ouverture (4 chiffres)</Text>
      <TextInput
        value={values.code}
        onChangeText={(texte) => changer("code", texte)}
        placeholder="ex. 2705"
        placeholderTextColor="#888"
        keyboardType="number-pad"
        maxLength={4}
        style={styles.input}
      />

      <View style={styles.ligne}>
        <View style={styles.colonne}>
          <Text style={styles.label}>Temp. minimale (°C)</Text>
          <TextInput
            value={values.tempMin}
            onChangeText={(texte) => changer("tempMin", texte)}
            placeholder="ex. 15"
            placeholderTextColor="#888"
            keyboardType="numeric"
            style={styles.input}
          />
        </View>
        <View style={styles.colonne}>
          <Text style={styles.label}>Temp. maximale (°C)</Text>
          <TextInput
            value={values.tempMax}
            onChangeText={(texte) => changer("tempMax", texte)}
            placeholder="ex. 30"
            placeholderTextColor="#888"
            keyboardType="numeric"
            style={styles.input}
          />
        </View>
      </View>

      {/* Rendu conditionnel (&&) : https://react.dev/learn/conditional-rendering */}
      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={saving}>
        {/* ActivityIndicator : https://reactnative.dev/docs/activityindicator */}
        {saving ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>{submitLabel}</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eee",
  },
  content: {
    padding: 20,
  },
  label: {
    fontWeight: "bold",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "white",
    color: "black",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 12,
  },
  inputBloque: {
    backgroundColor: "#e5e5e5",
    color: "#777",
  },
  aide: {
    fontSize: 12,
    color: "#666",
    marginTop: -6,
    marginBottom: 14,
  },
  ligne: {
    flexDirection: "row",
    // gap : https://reactnative.dev/docs/layout-props#gap
    gap: 12,
  },
  colonne: {
    flex: 1,
  },
  error: {
    color: "#dc2626",
    textAlign: "center",
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});