import { useContext } from "react";
import { AuthContext } from "@/contexts/AuthContext";

// Hook qui permet l'utilisation du contexte d'authentification
export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth doit être contenu dans un AuthContextProvider");
  }
  return value;
};
