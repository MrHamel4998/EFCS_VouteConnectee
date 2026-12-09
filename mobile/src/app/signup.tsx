import { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Link } from "expo-router";
import { useAuth } from "@/hooks/useAuth";
import AvatarPicker from "@/components/AvatarPicker";

export default function Signup() {
  const { signup } = useAuth();

  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignup = () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Veuillez remplir tous les champs.");
      return;
    }
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    setError(null);

    signup(email.trim(), password, firstName.trim(), lastName.trim(), avatarUri)
      // Codes d'erreur : https://firebase.google.com/docs/reference/js/auth#autherrorcodes
      .catch((e) => {
        if (e.code === "auth/email-already-in-use") {
          setError("Ce courriel est déjà utilisé.");
        } else if (e.code === "auth/invalid-email") {
          setError("Le courriel est invalide.");
        } else {
          setError("Impossible de créer le compte.");
        }
      })
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/catch
      // https://developer.mozilla.org/fr/docs/Web/JavaScript/Reference/Global_Objects/Promise/finally
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    // ScrollView : https://reactnative.dev/docs/scrollview
    // keyboardShouldPersistTaps : https://reactnative.dev/docs/scrollview#keyboardshouldpersisttaps
    // Généré par IA (contentInsetAdjustmentBehavior).
    // Prompt : "Dans la vue pour ajouter un coffre on ne voit pas le haut du form caché par le header"
    // iOS : l'en-tête natif est transparent, le contenu doit laisser de l'espace sous lui.
    // https://reactnative.dev/docs/scrollview#contentinsetadjustmentbehavior-ios
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={styles.title}>Créer un compte</Text>

      <AvatarPicker uri={avatarUri} onChange={setAvatarUri} />

      <TextInput
        placeholder="Prénom"
        placeholderTextColor="#888"
        value={firstName}
        onChangeText={setFirstName}
        style={styles.input}
      />
      <TextInput
        placeholder="Nom de famille"
        placeholderTextColor="#888"
        value={lastName}
        onChangeText={setLastName}
        style={styles.input}
      />
      {/* keyboardType, autoCapitalize, secureTextEntry : https://reactnative.dev/docs/textinput */}
      <TextInput
        placeholder="Courriel"
        placeholderTextColor="#888"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
      />
      <TextInput
        placeholder="Mot de passe (6 caractères min.)"
        placeholderTextColor="#888"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={styles.input}
      />
      <TextInput
        placeholder="Confirmer le mot de passe"
        placeholderTextColor="#888"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
        style={styles.input}
      />

      {/* Rendu conditionnel (&&) : https://react.dev/learn/conditional-rendering */}
      {error && <Text style={styles.error}>{error}</Text>}

      <TouchableOpacity style={styles.button} onPress={handleSignup} disabled={loading}>
        {/* ActivityIndicator : https://reactnative.dev/docs/activityindicator */}
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Créer mon compte</Text>
        )}
      </TouchableOpacity>

      {/* Link avec replace : https://docs.expo.dev/router/navigating-pages/ */}
      <Link href="/login" replace style={styles.link}>
        Déjà un compte? Se connecter
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eee",
  },
  content: {
    padding: 20,
    flexGrow: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    backgroundColor: "white",
    color: "black",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    marginBottom: 12,
  },
  error: {
    color: "red",
    textAlign: "center",
    marginBottom: 12,
  },
  button: {
    backgroundColor: "#2563eb",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  link: {
    color: "#2563eb",
    textAlign: "center",
    marginTop: 16,
  },
});
