import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
// Icônes : https://docs.expo.dev/guides/icons/
import { FontAwesome } from "@expo/vector-icons";
import { CoffreResume } from "@/types/coffre";
import { estHorsLimites, formatDateHeure, formatTemperature } from "@/utils/format";

type CoffreCardProps = {
  resume: CoffreResume;
  onPress?: () => void;
};

export default function CoffreCard({ resume, onPress }: CoffreCardProps) {
  const { coffre, etat, derniereMesure } = resume;
  const ouvert = etat === "OUVERT";
  const horsLimites =
    derniereMesure !== null &&
    estHorsLimites(derniereMesure.temperature, coffre.tempMin, coffre.tempMax);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} disabled={!onPress}>
      <View style={styles.header}>
        <View style={styles.titre}>
          <Text style={styles.nom}>{coffre.nom}</Text>
          <Text style={styles.id}>{coffre.id}</Text>
        </View>

        {/* Pastille de l'état */}
        <View style={[styles.etat, ouvert ? styles.etatOuvert : styles.etatFerme]}>
          <FontAwesome name={ouvert ? "unlock" : "lock"} size={12} color="white" />
          <Text style={styles.etatTexte}>{ouvert ? "Ouvert" : "Fermé"}</Text>
        </View>
      </View>

      {/* Dernière température, mise en évidence si hors limites */}
      {derniereMesure ? (
        <View style={[styles.mesure, horsLimites && styles.mesureAlerte]}>
          <FontAwesome
            name="thermometer-half"
            size={16}
            color={horsLimites ? "#dc2626" : "#555"}
          />
          <Text style={[styles.temperature, horsLimites && styles.texteAlerte]}>
            {formatTemperature(derniereMesure.temperature)}
          </Text>
          <Text style={[styles.heure, horsLimites && styles.texteAlerte]}>
            {formatDateHeure(derniereMesure.horodatage)}
          </Text>
          {horsLimites && <Text style={styles.alerte}>Hors limites</Text>}
        </View>
      ) : (
        <Text style={styles.aucuneMesure}>{"Aucune mesure pour l'instant"}</Text>
      )}

      <Text style={styles.limites}>
        Limites : {coffre.tempMin} °C à {coffre.tempMax} °C
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  titre: {
    flex: 1,
  },
  nom: {
    fontSize: 16,
    fontWeight: "bold",
  },
  id: {
    fontSize: 12,
    color: "#777",
  },
  etat: {
    flexDirection: "row",
    alignItems: "center",
    // gap : https://reactnative.dev/docs/layout-props#gap
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  etatOuvert: {
    backgroundColor: "#16a34a",
  },
  etatFerme: {
    backgroundColor: "#dc2626",
  },
  etatTexte: {
    color: "white",
    fontWeight: "bold",
    fontSize: 12,
  },
  mesure: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 8,
    borderRadius: 6,
    backgroundColor: "#f5f5f5",
  },
  mesureAlerte: {
    backgroundColor: "#fee2e2",
  },
  temperature: {
    fontSize: 16,
    fontWeight: "bold",
  },
  heure: {
    fontSize: 12,
    color: "#555",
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
  aucuneMesure: {
    fontSize: 12,
    color: "#777",
    fontStyle: "italic",
  },
  limites: {
    marginTop: 6,
    fontSize: 11,
    color: "#777",
  },
});
