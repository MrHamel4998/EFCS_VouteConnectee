import { View, Text, StyleSheet } from "react-native";

// Écran temporaire (remplacé à l'étape 5)
export default function Coffres() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Liste des coffres (étape 5)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    color: "#555",
  },
});
