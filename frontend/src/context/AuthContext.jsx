import { createContext, useContext, useState, useEffect } from "react";
import { Navigate, useNavigate } from "react-router-dom";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem("Authtoken"));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem("user")));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      await new Promise((res) => setTimeout(res, 300));
      setLoading(false);
    };
    checkAuth();
  }, []);

  const login = (newToken, user) => {
    localStorage.setItem("Authtoken", newToken);
    localStorage.setItem("user", JSON.stringify(user));
    setToken(newToken);
    setUser(user);
    navigate("/");
  };

  const logout = () => {
    localStorage.clear();
    setToken(null);
    navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ token, login, logout, loading , user}}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
