import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Badge } from "@/types/badge";

type BadgeCardProps = {
  badge: Badge;
  nomsCoffres: string[];
  onPress?: () => void;
};

// Un badge enregistré : nom, UID, coffres autorisés (par leur nom) et état actif ou inactif
export default function BadgeCard({ badge, nomsCoffres, onPress }: BadgeCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} disabled={!onPress}>
      <View style={styles.header}>
        <View style={styles.titre}>
          <Text style={styles.nom}>{badge.nom}</Text>
          <Text style={styles.uid}>{badge.uid}</Text>
        </View>
        <View style={[styles.etat, badge.actif ? styles.actif : styles.inactif]}>
          <Text style={styles.etatTexte}>{badge.actif ? "Actif" : "Inactif"}</Text>
        </View>
      </View>

      <Text style={styles.coffres}>
        {nomsCoffres.length > 0 ? `Coffres : ${nomsCoffres.join(", ")}` : "Aucun coffre autorisé"}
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
    marginBottom: 6,
  },
  titre: {
    flex: 1,
  },
  nom: {
    fontSize: 16,
    fontWeight: "bold",
  },
  uid: {
    fontSize: 12,
    color: "#777",
  },
  etat: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  actif: {
    backgroundColor: "#16a34a",
  },
  inactif: {
    backgroundColor: "#9ca3af",
  },
  etatTexte: {
    color: "white",
    fontWeight: "bold",
    fontSize: 12,
  },
  coffres: {
    fontSize: 13,
    color: "#555",
  },
});