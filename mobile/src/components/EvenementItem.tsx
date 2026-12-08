import { View, Text, StyleSheet } from "react-native";
// Icônes : https://docs.expo.dev/guides/icons/
import { FontAwesome } from "@expo/vector-icons";
import { Evenement } from "@/types/evenement";
import { INFOS_EVENEMENTS } from "@/utils/evenements";
import { formatDateHeure } from "@/utils/format";

type EvenementItemProps = {
  evenement: Evenement;
  nomCoffre: string;
  nomPersonne: string | null;
};

// Une ligne du journal : icône et libellé selon le type, coffre, personne du badge, date et heure
export default function EvenementItem({ evenement, nomCoffre, nomPersonne }: EvenementItemProps) {
  // Un type inattendu (écrit par erreur par le montage) est affiché tel quel, en gris
  const infos = INFOS_EVENEMENTS[evenement.type] ?? {
    libelle: evenement.type,
    icone: "circle",
    couleur: "#777",
  };

  return (
    <View style={styles.ligne}>
      <View style={[styles.icone, { backgroundColor: infos.couleur }]}>
        <FontAwesome name={infos.icone} size={16} color="white" />
      </View>

      <View style={styles.info}>
        <Text style={[styles.libelle, { color: infos.couleur }]}>{infos.libelle}</Text>
        <Text style={styles.detail}>{nomCoffre}</Text>
        {nomPersonne !== null && <Text style={styles.detail}>Badge : {nomPersonne}</Text>}
      </View>

      <Text style={styles.date}>{formatDateHeure(evenement.horodatage)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 10,
    marginBottom: 8,
    // gap : https://reactnative.dev/docs/layout-props#gap
    gap: 10,
  },
  icone: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
  },
  libelle: {
    fontWeight: "bold",
  },
  detail: {
    fontSize: 12,
    color: "#555",
  },
  date: {
    fontSize: 11,
    color: "#777",
  },
});