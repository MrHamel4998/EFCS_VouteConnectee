import { createContext, ReactNode, useEffect, useState } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth, db } from "@/firebaseConfig";
import { AuthContextType } from "@/types/auth";
import { UserProfile } from "@/types/user";

// Clé AsyncStorage de l'avatar, propre à chaque utilisateur, aide AI ici.
// Prompt : "Comment persister l'avatar (le uri du fichier) dans le AsyncStorage
// pour chaque utilisateur"
const avatarKey = (uid: string) => `avatar_${uid}`;

export const AuthContext = createContext<AuthContextType | null>(null);

// Le provider du contexte. Aide IA pour ceci : Fais moi la fonction pour provide le contexte d'authentification
export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | undefined>(undefined);
  const [user, setUser] = useState<User | null>(null);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);

  // Écouteur du statut d'authentification
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
        setUser(user);
        // https://react-native-async-storage.github.io/async-storage/docs/usage
        AsyncStorage.getItem(avatarKey(user.uid)).then((uri) => {
          setAvatarUri(uri);
        });
      } else {
        setIsAuthenticated(false);
        setUser(null);
        setAvatarUri(null);
      }
    });
    return unsub;
  }, []);

  // Méthodes Firebase : https://firebase.google.com/docs/auth/web/password-auth?hl=fr
  const signin = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    avatarUri: string | null
  ) => {
    const credential = await createUserWithEmailAndPassword(auth, email, password);

    // Avatar dans AsyncStorage, pas dans Firestore
    // https://react-native-async-storage.github.io/async-storage/docs/usage
    if (avatarUri) {
      await AsyncStorage.setItem(avatarKey(credential.user.uid), avatarUri);
      setAvatarUri(avatarUri);
    }

    // Prénom et nom dans Firestore, avec le uid comme clé primaire
    // https://firebase.google.com/docs/firestore/manage-data/add-data?hl=fr#set_a_document
    const profile: UserProfile = { firstName, lastName, email };
    await setDoc(doc(db, "users", credential.user.uid), profile);
  };

  const signout = async () => {
    await signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, avatarUri, signin, signup, signout }}>
      {children}
    </AuthContext.Provider>
  );
};
