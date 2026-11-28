import { User } from "firebase/auth";

export interface AuthContextType {
  isAuthenticated: boolean | undefined;
  user: User | null;
  avatarUri: string | null;
  signin: (email: string, password: string) => Promise<void>;
  signup: (
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    avatarUri: string | null
  ) => Promise<void>;
  signout: () => Promise<void>;
}
