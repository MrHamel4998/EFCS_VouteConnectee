import { View, Text, StyleSheet } from "react-native";
import { Mesure } from "@/types/mesure";
import { estHorsLimites, formatDateHeure, formatTemperature } from "@/utils/format";

type MesureItemProps = {
  mesure: Mesure;
  tempMin: number;
  tempMax: number;
};

// Une ligne de la liste des mesures, mise en évidence si la température est hors limites
export default function MesureItem({ mesure, tempMin, tempMax }: MesureItemProps) {
  const horsLimites = estHorsLimites(mesure.temperature, tempMin, tempMax);

  return (
    <View style={[styles.ligne, horsLimites && styles.ligneAlerte]}>
      <Text style={[styles.heure, horsLimites && styles.texteAlerte]}>
        {formatDateHeure(mesure.horodatage)}
      </Text>
      <Text style={[styles.valeur, horsLimites && styles.texteAlerte]}>
        {formatTemperature(mesure.temperature)}
      </Text>
      {/* Rendu conditionnel (&&) : https://react.dev/learn/conditional-rendering */}
      {horsLimites && <Text style={styles.alerte}>Hors limites</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 6,
    // gap : https://reactnative.dev/docs/layout-props#gap
    gap: 12,
  },
  ligneAlerte: {
    backgroundColor: "#fee2e2",
  },
  heure: {
    color: "#555",
  },
  valeur: {
    fontWeight: "bold",
  },
  texteAlerte: {
    color: "#dc2626",
  },
  alerte: {
    marginLeft: "auto",
    color: "#dc2626",
    fontWeight: "bold",
    fontSize: 12,
  },
});