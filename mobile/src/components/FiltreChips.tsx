// Fichier IA: Comment faire un composant de filtre réutilisable?
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";

export type OptionFiltre = {
  valeur: string | null; // null = « Tous »
  libelle: string;
};

type FiltreChipsProps = {
  titre: string;
  options: OptionFiltre[];
  valeur: string | null;
  onChange: (valeur: string | null) => void;
};

// Une rangée de boutons défilante horizontalement ; un seul peut être sélectionné
export default function FiltreChips({ titre, options, valeur, onChange }: FiltreChipsProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.titre}>{titre}</Text>
      {/* horizontal, showsHorizontalScrollIndicator : https://reactnative.dev/docs/scrollview */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {/* Listes et clés (key) : https://react.dev/learn/rendering-lists */}
        {options.map((option) => {
          const selectionne = option.valeur === valeur;
          return (
            <TouchableOpacity
              key={option.valeur ?? "tous"}
              style={[styles.chip, selectionne && styles.chipSelectionne]}
              onPress={() => onChange(option.valeur)}
            >
              <Text style={[styles.chipTexte, selectionne && styles.chipTexteSelectionne]}>
                {option.libelle}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
  },
  titre: {
    fontWeight: "bold",
    marginBottom: 6,
  },
  chips: {
    // gap : https://reactnative.dev/docs/layout-props#gap
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: "#2563eb",
    backgroundColor: "white",
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  chipSelectionne: {
    backgroundColor: "#2563eb",
  },
  chipTexte: {
    color: "#2563eb",
    fontSize: 13,
  },
  chipTexteSelectionne: {
    color: "white",
    fontWeight: "bold",
  },
});