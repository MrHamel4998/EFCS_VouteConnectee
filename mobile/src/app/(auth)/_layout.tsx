// Options des Tabs : https://docs.expo.dev/router/advanced/tabs/
import { Tabs } from "expo-router";
// Icônes : https://docs.expo.dev/guides/icons/
import { FontAwesome } from "@expo/vector-icons";
// SafeAreaView : https://docs.expo.dev/versions/latest/sdk/safe-area-context/
import { SafeAreaView } from "react-native-safe-area-context";
import AppHeader from "@/components/AppHeader";

export default function AuthTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#2563eb",
        // En-tête personnalisé : notre AppHeader avec le titre de l'onglet
        header: ({ options }) => (
          <SafeAreaView edges={["top"]} style={{ backgroundColor: "white" }}>
            <AppHeader title={options.title ?? ""} />
          </SafeAreaView>
        ),
      }}
    >
      {/* color as string : les couleurs des onglets sont des textes ("#2563eb"), mais le type
          de React Native 0.88 est plus large que celui attendu par les icônes.
          as (assertion de type) : https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-assertions */}
      <Tabs.Screen
        name="coffres"
        options={{
          title: "Coffres",
          tabBarIcon: ({ color }) => <FontAwesome name="lock" size={22} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="badges"
        options={{
          title: "Badges",
          tabBarIcon: ({ color }) => <FontAwesome name="id-card" size={20} color={color as string} />,
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: "Journal",
          tabBarIcon: ({ color }) => <FontAwesome name="list" size={20} color={color as string} />,
        }}
      />
    </Tabs>
  );
}
