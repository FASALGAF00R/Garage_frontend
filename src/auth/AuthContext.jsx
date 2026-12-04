import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

// "client" is adminApi, managerApi or customerApi.
export function AuthProvider({ client, children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On page load, restore the session from the refresh cookie if there is one.
  useEffect(() => {
    client.setSessionEndHandler(() => setUser(null));
    client
      .refreshSession()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, [client]);

  const login = async (credentials) => setUser(await client.login(credentials));
  const register = async (details) => setUser(await client.register(details));

  const logout = async () => {
    await client.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
