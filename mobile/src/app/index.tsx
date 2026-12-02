import { View, ActivityIndicator, StyleSheet } from "react-native";

// Route de départ : le layout redirige aussitôt vers /coffres ou /login
export default function Index() {
  return (
    <View style={styles.container}>
      {/* https://reactnative.dev/docs/activityindicator */}
      <ActivityIndicator size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
