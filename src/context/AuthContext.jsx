import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { alCerrarSesion, api, tokens } from "../api/cliente.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => tokens.leer()?.username ?? null);

  const cerrarSesion = useCallback(() => {
    tokens.borrar();
    setUsuario(null);
  }, []);

  useEffect(() => { alCerrarSesion(() => setUsuario(null)); }, []);

  const iniciarSesion = useCallback(async (username, password) => {
    await api.iniciarSesion(username, password);
    setUsuario(username);
  }, []);

  const valor = useMemo(() => ({ usuario, iniciarSesion, cerrarSesion }), [usuario, iniciarSesion, cerrarSesion]);
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return ctx;
}
