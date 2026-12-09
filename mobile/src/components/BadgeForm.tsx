// Fichier IA : "Fais un formulaire pour ajouter un badge (consignes fournies)"

import { useState } from "react";
// Switch : https://reactnative.dev/docs/switch
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Switch,
  StyleSheet,
} from "react-native";
// Icônes : https://docs.expo.dev/guides/icons/
import { FontAwesome } from "@expo/vector-icons";
import { BadgeDoc } from "@/types/badge";
import { Coffre } from "@/types/coffre";
import { validerBadge } from "@/utils/validationBadge";
import { messageErreurFirestore } from "@/utils/erreurs";

type BadgeFormProps = {
  uid: string;
  initialValues: BadgeDoc;
  coffres: Coffre[];
  afficherActif: boolean;
  submitLabel: string;
  onSubmit: (values: BadgeDoc) => Promise<void>;
  onDelete?: () => void;
};

// Formulaire réutilisé pour assigner un badge inconnu et pour modifier un badge enregistré
export default function BadgeForm({
  uid,
  initialValues,
  coffres,
  afficherActif,
  submitLabel,
  onSubmit,
  onDelete,
}: BadgeFormProps) {
  const [nom, setNom] = useState<string>(initialValues.nom);
  const [coffresCoches, setCoffresCoches] = useState<string[]>(initialValues.coffres);
  const [actif, setActif] = useState<boolean>(initialValues.actif);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Coche ou décoche un coffre
  const toggleCoffre = (id: string) => {
    setCoffresCoches((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    // Seuls les coffres encore enregistrés sont conservés
    const values: BadgeDoc = {
      nom: nom.trim(),
      coffres: coffresCoches.filter((id) => coffres.some((c) => c.id === id)),
      actif,
    };

    const erreur = validerBadge(values, coffres.length);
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
      <Text style={styles.label}>UID du badge</Text>
      <Text style={styles.uid}>{uid}</Text>

      <Text style={styles.label}>Nom de la personne</Text>
      <TextInput
        value={nom}
        onChangeText={setNom}
        placeholder="ex. Alice Tremblay"
        placeholderTextColor="#888"
        style={styles.input}
      />

      <Text style={styles.label}>Coffres autorisés</Text>
      {/* Listes et clés (key) : https://react.dev/learn/rendering-lists */}
      {coffres.length === 0 ? (
        <Text style={styles.aide}>
          {"Aucun coffre enregistré. Ajoute d'abord un coffre dans l'onglet Coffres."}
        </Text>
      ) : (
        coffres.map((coffre) => {
          const coche = coffresCoches.includes(coffre.id);
          return (
            <TouchableOpacity
              key={coffre.id}
              style={[styles.coffre, coche && styles.coffreCoche]}
              onPress={() => toggleCoffre(coffre.id)}
            >
              <FontAwesome
                name={coche ? "check-square" : "square-o"}
                size={22}
                color={coche ? "#2563eb" : "#999"}
              />
              <View>
                <Text style={styles.coffreNom}>{coffre.nom}</Text>
                <Text style={styles.coffreId}>{coffre.id}</Text>
              </View>
            </TouchableOpacity>
          );
        })
      )}

      {/* Rendu conditionnel (&&) : https://react.dev/learn/conditional-rendering */}
      {afficherActif && (
        <View style={styles.actifLigne}>
          <View style={styles.actifTexte}>
            <Text style={styles.label}>Badge actif</Text>
            <Text style={styles.aide}>Un badge inactif est refusé par tous les coffres.</Text>
          </View>
          <Switch value={actif} onValueChange={setActif} />
        </View>
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={saving}>
        {/* ActivityIndicator : https://reactnative.dev/docs/activityindicator */}
        {saving ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>{submitLabel}</Text>
        )}
      </TouchableOpacity>

      {onDelete && (
        <TouchableOpacity style={styles.supprimer} onPress={onDelete} disabled={saving}>
          <Text style={styles.supprimerTexte}>Supprimer le badge</Text>
        </TouchableOpacity>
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
    padding: 20,
  },
  label: {
    fontWeight: "bold",
    marginBottom: 6,
  },
  uid: {
    fontSize: 16,
    marginBottom: 14,
  },
  input: {
    backgroundColor: "white",
    color: "black",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 14,
  },
  aide: {
    fontSize: 12,
    color: "#666",
    marginBottom: 10,
  },
  coffre: {
    flexDirection: "row",
    alignItems: "center",
    // gap : https://reactnative.dev/docs/layout-props#gap
    gap: 10,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#e5e5e5",
    borderRadius: 6,
    padding: 10,
    marginBottom: 8,
  },
  coffreCoche: {
    backgroundColor: "#eff6ff",
    borderColor: "#2563eb",
  },
  coffreNom: {
    fontWeight: "bold",
  },
  coffreId: {
    fontSize: 12,
    color: "#777",
  },
  actifLigne: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 10,
  },
  actifTexte: {
    flex: 1,
  },
  error: {
    color: "#dc2626",
    textAlign: "center",
    marginVertical: 12,
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  supprimer: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#dc2626",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  supprimerTexte: {
    color: "#dc2626",
    fontWeight: "bold",
  },
});