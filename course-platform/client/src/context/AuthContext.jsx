import { createContext, useContext, useEffect, useState } from "react";
import { STUB_USER_STORAGE_KEY, TOKEN_STORAGE_KEY, getErrorMessage } from "../api/axios";
import { fetchStubUsers } from "../api/courses.api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [stubUserId, setStubUserId] = useState(
    () => localStorage.getItem(STUB_USER_STORAGE_KEY) || ""
  );
  const [stubUsers, setStubUsers] = useState([]);
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    let active = true;
    fetchStubUsers()
      .then((users) => {
        if (!active) return;
        setStubUsers(users);
        setServerError("");
      })
      .catch((err) => {
        if (!active) return;
        setServerError(getErrorMessage(err, "Backend server is unreachable"));
      });
    return () => {
      active = false;
    };
  }, []);

  const setStubUser = (id) => {
    const trimmed = id.trim();
    if (trimmed) {
      localStorage.setItem(STUB_USER_STORAGE_KEY, trimmed);
    } else {
      localStorage.removeItem(STUB_USER_STORAGE_KEY);
    }
    setStubUserId(trimmed);
  };

  const currentUser = stubUsers.find((u) => u._id === stubUserId) || null;

  return (
    <AuthContext.Provider
      value={{
        stubUserId,
        stubUsers,
        currentUser,
        serverError,
        setStubUser,
        isAuthenticated: Boolean(stubUserId || localStorage.getItem(TOKEN_STORAGE_KEY)),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
