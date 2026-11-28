import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useAuth } from "@/hooks/useAuth";

// Écran temporaire pour tester l'authentification (remplacé à l'étape 5)
export default function Coffres() {
  const { user, signout } = useAuth();

  return (
    <View style={styles.container}>
      {/* ?. (optional chaining) : https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Operators/Optional_chaining */}
      <Text>Connecté en tant que : {user?.email}</Text>
      <TouchableOpacity style={styles.button} onPress={signout}>
        <Text style={styles.buttonText}>Se déconnecter</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    // gap : https://reactnative.dev/docs/layout-props#gap
    gap: 16,
  },
  button: {
    backgroundColor: "#dc2626",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});
