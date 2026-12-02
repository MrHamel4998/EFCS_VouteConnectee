import { useActionSheet } from "@expo/react-native-action-sheet";
// Icônes : https://docs.expo.dev/guides/icons/
import { FontAwesome, MaterialIcons } from "@expo/vector-icons";
// https://docs.expo.dev/versions/latest/sdk/imagepicker/
import * as ImagePicker from "expo-image-picker";
// Alert : https://reactnative.dev/docs/alert
// Image : https://reactnative.dev/docs/image
import { Alert, Image, StyleSheet, TouchableOpacity, View } from "react-native";

type AvatarPickerProps = {
  uri: string | null;
  onChange: (uri: string) => void;
};

export default function AvatarPicker({ uri, onChange }: AvatarPickerProps) {
  const { showActionSheetWithOptions } = useActionSheet();

  const pickImageFromLibrary = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission refusée", "L'accès à la galerie est nécessaire.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      onChange(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission refusée", "L'accès à la caméra est nécessaire.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      onChange(result.assets[0].uri);
    }
  };

  const handleChangeAvatar = () => {
    const options = ["Galerie", "Caméra", "Annuler"];
    const cancelButtonIndex = 2;

    // https://github.com/expo/react-native-action-sheet
    showActionSheetWithOptions({ options, cancelButtonIndex }, (buttonIndex) => {
      if (buttonIndex === 0) {
        pickImageFromLibrary();
      } else if (buttonIndex === 1) {
        takePhoto();
      }
    });
  };

  return (
    <View style={styles.container}>
      <View>
        {uri ? (
          <Image source={{ uri }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.placeholder]}>
            <FontAwesome name="user" size={60} color="#999" />
          </View>
        )}
        <TouchableOpacity style={styles.editButton} onPress={handleChangeAvatar}>
          <MaterialIcons name="edit" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginBottom: 16,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  placeholder: {
    backgroundColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  editButton: {
    // position absolute : https://reactnative.dev/docs/layout-props#position
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#2563eb",
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
});
