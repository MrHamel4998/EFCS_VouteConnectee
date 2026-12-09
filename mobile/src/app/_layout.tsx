import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { Stack, router, useSegments } from "expo-router";
// ActionSheetProvider : https://github.com/expo/react-native-action-sheet
import { ActionSheetProvider } from "@expo/react-native-action-sheet";
import { AuthContextProvider } from "@/contexts/AuthContext";
import { useAuth } from "@/hooks/useAuth";

function MainLayout() {
  const { isAuthenticated } = useAuth();
  // Segments de la route courante
  // https://docs.expo.dev/versions/latest/sdk/router/#usesegments
  const segments = useSegments();

  // Règles de routage selon l'état authentifié
  useEffect(() => {
    // 1. Statut inconnu : on ne fait rien
    if (isAuthenticated === undefined) {
      return;
    }

    const inAuthGroup = segments[0] === "(auth)";
    const inLoginOrSignup = segments[0] === "login" || segments[0] === "signup";

    if (isAuthenticated && !inAuthGroup) {
      // 2. Connecté hors de la partie authentifiée : vers les coffres
      router.replace("/coffres");
    } else if (!isAuthenticated && !inLoginOrSignup) {
      // 3. Pas connecté : toute l'application est protégée, vers la connexion
      router.replace("/login");
    }
  }, [isAuthenticated]);

  // Statut inconnu : indicateur de chargement
  if (isAuthenticated === undefined) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        {/* https://reactnative.dev/docs/activityindicator */}
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    // Généré par IA (headerTransparent: false).
    // Prompt : "J'ai encore le problème de en-tête qui cache le input en haut"
    // Sur iOS 26, sans couleur de fond, l'en-tête natif est transparent (Liquid Glass) et
    // flotte par-dessus le contenu. Opaque, il pousse le contenu des écrans sous lui.
    // headerTransparent : https://reactnavigation.org/docs/native-stack-navigator#headertransparent
    <Stack screenOptions={{ headerTransparent: false }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ title: "Connexion" }} />
      <Stack.Screen name="signup" options={{ title: "Créer un compte" }} />
      <Stack.Screen name="coffre/nouveau" options={{ title: "Ajouter un coffre" }} />
      <Stack.Screen name="coffre/[id]/index" options={{ title: "Détails du coffre" }} />
      <Stack.Screen name="coffre/[id]/modifier" options={{ title: "Modifier le coffre" }} />
      <Stack.Screen name="badge/[uid]" options={{ title: "Badge" }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ActionSheetProvider>
      <AuthContextProvider>
        <MainLayout />
      </AuthContextProvider>
    </ActionSheetProvider>
  );
}
