import React, { createContext, useContext, useMemo, useState, ReactNode } from "react";

export type UserRole = "manager" | "finance" | "storekeeper" | "fieldwork";

interface AppUser {
  username: string;
  password: string;
  role: UserRole;
  name: string;
}

interface AuthContextType {
  isAuthenticated: boolean;
  currentUser: AppUser | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  verifySecurityCode: (code: string) => boolean;
  canAccess: (path: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS: AppUser[] = [
  { username: "manager", password: "123", role: "manager", name: "Main Manager" },
  { username: "finance", password: "123", role: "finance", name: "Finance Officer" },
  { username: "store", password: "123", role: "storekeeper", name: "Store Keeper" },
  { username: "field", password: "123", role: "fieldwork", name: "Field Work Controller" },
];

const SECURITY_CODE = "admin123";

const rolePermissions: Record<UserRole, string[]> = {
  manager: ["/", "/pos", "/inventory", "/pumps", "/fieldwork", "/reports", "/vat", "/payroll", "/finance"],
  finance: ["/finance", "/payroll", "/reports", "/vat"],
  storekeeper: ["/inventory"],
  fieldwork: ["/fieldwork"],
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    const raw = sessionStorage.getItem("solar_user");
    return raw ? JSON.parse(raw) : null;
  });

  const isAuthenticated = !!currentUser;

  const login = (username: string, password: string): boolean => {
    const found = USERS.find(
      (user) => user.username === username.trim() && user.password === password.trim()
    );

    if (found) {
      setCurrentUser(found);
      sessionStorage.setItem("solar_user", JSON.stringify(found));
      sessionStorage.setItem("solar_auth", "true");
      return true;
    }

    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem("solar_user");
    sessionStorage.removeItem("solar_auth");
  };

  const verifySecurityCode = (code: string): boolean => {
    return code === SECURITY_CODE;
  };

  const canAccess = (path: string) => {
    if (!currentUser) return false;
    const allowed = rolePermissions[currentUser.role] || [];
    return allowed.some((allowedPath) => path === allowedPath || path.startsWith(`${allowedPath}/`));
  };

  const value = useMemo(
    () => ({
      isAuthenticated,
      currentUser,
      login,
      logout,
      verifySecurityCode,
      canAccess,
    }),
    [isAuthenticated, currentUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}