// ComponentRef : https://react.dev/reference/react/useRef#typing-refs
import { ComponentRef, useRef, useState } from "react";
// Image : https://reactnative.dev/docs/image
// Modal : https://reactnative.dev/docs/modal
// Pressable : https://reactnative.dev/docs/pressable
import { View, Text, Image, TouchableOpacity, Modal, Pressable, StyleSheet } from "react-native";
// Href et router.navigate : https://docs.expo.dev/router/reference/router/
import { Href, router } from "expo-router";
// Icônes : https://docs.expo.dev/guides/icons/
import { FontAwesome } from "@expo/vector-icons";
import { useAuth } from "@/hooks/useAuth";

type AppHeaderProps = {
  title: string;
};

// Les liens du menu de l'avatar
const MENU_ITEMS: { label: string; href: Href }[] = [
  { label: "Coffres", href: "/coffres" },
  { label: "Badges", href: "/badges" },
  { label: "Journal", href: "/journal" },
];

export default function AppHeader({ title }: AppHeaderProps) {
  const { avatarUri, signout } = useAuth();
  const [menuVisible, setMenuVisible] = useState<boolean>(false);

  // Généré par IA (menuTop, avatarRef, openMenu, ref sur l'avatar, statusBarTranslucent, top du menu).
  // Prompt : "Le menu lorsqu'on clique sur l'avatar est trop élevé, on devrait voir
  // l'avatar au-dessus du menu"
  // Position verticale du menu : juste sous l'avatar
  const [menuTop, setMenuTop] = useState<number>(0);
  // Référence vers l'avatar pour mesurer sa position à l'écran
  // https://react.dev/reference/react/useRef
  const avatarRef = useRef<ComponentRef<typeof View>>(null);

  const openMenu = () => {
    // https://reactnative.dev/docs/the-new-architecture/layout-measurements
    avatarRef.current?.measureInWindow((x, y, width, height) => {
      setMenuTop(y + height + 6);
      setMenuVisible(true);
    });
  };

  const goTo = (href: Href) => {
    setMenuVisible(false);
    router.navigate(href);
  };

  const handleSignout = () => {
    setMenuVisible(false);
    signout();
  };

  return (
    <View style={styles.bar}>
      {/* numberOfLines : https://reactnative.dev/docs/text#numberoflines */}
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>

      <TouchableOpacity onPress={openMenu}>
        {/* collapsable : https://reactnative.dev/docs/view#collapsable-android */}
        <View ref={avatarRef} collapsable={false}>
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatar} />
          ) : (
            <FontAwesome name="user-circle" size={30} color="black" />
          )}
        </View>
      </TouchableOpacity>

      {/* statusBarTranslucent : https://reactnative.dev/docs/modal#statusbartranslucent-android */}
      <Modal
        visible={menuVisible}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        {/* Clic sur le fond gris = fermer le menu */}
        <Pressable style={styles.overlay} onPress={() => setMenuVisible(false)}>
          <View style={[styles.menu, { top: menuTop }]}>
            {MENU_ITEMS.map((item) => (
              <TouchableOpacity
                key={item.label}
                style={styles.menuItem}
                onPress={() => goTo(item.href)}
              >
                <Text style={styles.menuText}>{item.label}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.menuItem} onPress={handleSignout}>
              <Text style={[styles.menuText, styles.logout]}>Se déconnecter</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  title: {
    flex: 1,
    fontWeight: "bold",
    fontSize: 18,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.25)",
  },
  menu: {
    // position absolute : https://reactnative.dev/docs/layout-props#position
    position: "absolute",
    right: 12,
    backgroundColor: "white",
    borderRadius: 8,
    paddingVertical: 6,
    minWidth: 170,
    // elevation (ombre Android) : https://reactnative.dev/docs/view-style-props#elevation-android
    elevation: 5,
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  menuText: {
    fontSize: 14,
  },
  logout: {
    color: "red",
  },
});
