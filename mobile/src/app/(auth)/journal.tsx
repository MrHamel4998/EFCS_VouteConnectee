import { View, Text, StyleSheet } from "react-native";

// Écran temporaire (remplacé à l'étape 9)
export default function Journal() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>50 derniers événements (étape 9)</Text>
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
