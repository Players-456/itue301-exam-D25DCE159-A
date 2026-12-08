import {
  createContext,
  useContext,
  useState,
  useCallback
} from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    return {
      customer: JSON.parse(
        localStorage.getItem("customer") || "null"
      ),
      token: localStorage.getItem("token"),
      role: localStorage.getItem("role")
    };
  });

  const login = (customer, token) => {
    localStorage.setItem(
      "customer",
      JSON.stringify(customer)
    );

    localStorage.setItem("token", token);
    localStorage.setItem("role", customer.role);

    setAuth({
      customer,
      token,
      role: customer.role
    });
  };

  const logout = useCallback(() => {
    localStorage.removeItem("customer");
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    setAuth({
      customer: null,
      token: null,
      role: null
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{ ...auth, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}