import { View, Text, StyleSheet } from "react-native";

// Écran temporaire (remplacé à l'étape 8)
export default function Badges() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Badges enregistrés et inconnus (étape 8)</Text>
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
