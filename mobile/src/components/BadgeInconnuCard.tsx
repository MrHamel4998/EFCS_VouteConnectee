import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
// Icônes : https://docs.expo.dev/guides/icons/
import { FontAwesome } from "@expo/vector-icons";
import { BadgeInconnu } from "@/types/badge";
import { formatDateHeure } from "@/utils/format";

type BadgeInconnuCardProps = {
  badge: BadgeInconnu;
  onAssigner?: () => void;
};

// Un badge inconnu : UID, date de la dernière tentative et bouton pour l'assigner
export default function BadgeInconnuCard({ badge, onAssigner }: BadgeInconnuCardProps) {
  return (
    <View style={styles.card}>
      <FontAwesome name="question-circle" size={24} color="#d97706" />
      <View style={styles.info}>
        <Text style={styles.uid}>{badge.uid}</Text>
        <Text style={styles.date}>
          Dernière tentative : {formatDateHeure(badge.derniereTentative)}
        </Text>
      </View>

      {onAssigner && (
        <TouchableOpacity style={styles.bouton} onPress={onAssigner}>
          <Text style={styles.boutonTexte}>Assigner</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fffbeb",
    borderWidth: 1,
    borderColor: "#fcd34d",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    // gap : https://reactnative.dev/docs/layout-props#gap
    gap: 10,
  },
  info: {
    flex: 1,
  },
  uid: {
    fontSize: 15,
    fontWeight: "bold",
  },
  date: {
    fontSize: 12,
    color: "#555",
  },
  bouton: {
    backgroundColor: "#2563eb",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  boutonTexte: {
    color: "white",
    fontWeight: "bold",
    fontSize: 13,
  },
});