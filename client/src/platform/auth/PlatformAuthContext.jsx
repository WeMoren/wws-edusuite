
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const PlatformAuthContext = createContext();

const API_BASE_URL = "http://localhost:5000/api/platform/auth";

export const PlatformAuthProvider = ({ children }) => {
  const [developer, setDeveloper] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore the administrator session using the HttpOnly cookie.
  useEffect(() => {
    let isMounted = true;

    const checkPlatformSession = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/session`, {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) {
          if (isMounted) {
            setDeveloper(null);
          }
          return;
        }

        const data = await response.json();

        if (isMounted) {
          setDeveloper(data.admin || null);
        }
      } catch (error) {
        console.error("Platform session check failed:", error);

        if (isMounted) {
          setDeveloper(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    checkPlatformSession();

    return () => {
      isMounted = false;
    };
  }, []);

    // Authenticate through the platform backend.
  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.admin) {
        console.error("Platform login response:", {
          status: response.status,
          message: data.message,
          code: data.code,
        });

        setDeveloper(null);
        return false;
      }

      setDeveloper(data.admin);
      return true;
    } catch (error) {
      console.error("Platform login request failed:", error);
      setDeveloper(null);
      return false;
    }
  };


  // Revoke the server-side platform session.
  const logout = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });

    if (!response.ok) {
      return false;
    }

    setDeveloper(null);
    return true;
  } catch (error) {
    console.error("Platform logout request failed:", error);
    return false;
  }
};

const clearPlatformAuth = () => {
  setDeveloper(null);
};

  return (
    <PlatformAuthContext.Provider
      value={{
        developer,
        loading,
        login,
        logout,
        clearPlatformAuth,
      }}
    >
      {children}
    </PlatformAuthContext.Provider>
  );
};

export const usePlatformAuth = () => {
  return useContext(PlatformAuthContext);
};

export default PlatformAuthContext;
