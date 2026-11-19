import {createContext, useCallback, useContext, useEffect, useState} from "react";
import api, {clearTokens, getAccess, getRefresh, setTokens } from "../api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getAccess() || getRefresh()));
  const [signInOpen, setSignInOpen] = useState(false);
  const [signInDestination, setSignInDestination] = useState("/dashboard");
  const openSignIn = useCallback((destination = "/dashboard") => {
    setSignInDestination(destination);
    setSignInOpen(true);
  }, []);

  // On first load: if we hold a token, ask the server who we are.
  useEffect(() => {
    if (!getAccess() && !getRefresh()) return;
    api
      .get("/auth/me/")
      .then((res) => setUser(res.data))
      .catch(() => clearTokens())
      .finally(() => setLoading(false));
  }, []);

  // api.js fires this when the refresh token has also expired.
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, []);

  const login = useCallback(async (username, password) => {
    const { data } = await api.post("/auth/login/", { username, password });
    setTokens(data);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await api.post("/auth/register/", payload);
    setTokens(data);
    setUser(data.user);
    return data.user;
  }, []);

  const registerNgo = useCallback(async (payload) => {
    const { data } = await api.post("/auth/register/ngo/", payload);
    setTokens(data);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout/", { refresh: getRefresh() });
    } catch {
      /* logging out locally is enough */
    }
    clearTokens();
    setUser(null);
  }, []);

  const value = {
    user, setUser, loading, login, register, registerNgo, logout,
    signInOpen, signInDestination, openSignIn,
    closeSignIn: () => setSignInOpen(false),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
