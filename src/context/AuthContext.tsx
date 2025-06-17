

import { createContext, useContext, ReactNode, useReducer, useEffect } from 'react';
import { CMS_TOKEN, CMS_USERINFO, CMS_TOKEN_EXPIRATION } from '../utils/constants';
import { ApiResult, UserInfo } from '../utils/api-common';
import featuredFetch from '../utils/featured-fetch';
import { message } from 'antd';

type UserAction =
  | { type: 'LOGIN'; userInfo: UserInfo; authToken: string; tokenExpiration: number }
  | { type: 'LOGOUT' };

type UserState = {
  user: UserInfo | null;
  token: string | null;
  tokenExpiration: number | null;
  isLogin: boolean;
};

const initialState: UserState = {
  user: JSON.parse(localStorage.getItem(CMS_USERINFO) || 'null'),
  token: localStorage.getItem(CMS_TOKEN),
  tokenExpiration: parseInt(localStorage.getItem(CMS_TOKEN_EXPIRATION) || '0', 10),
  isLogin: !!(localStorage.getItem(CMS_USERINFO) && localStorage.getItem(CMS_TOKEN)),
};


const userReducer = (state: UserState, action: UserAction): UserState => {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.userInfo,
        token: action.authToken,
        tokenExpiration: action.tokenExpiration,
        isLogin: true,
      };

    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        tokenExpiration: null,
        isLogin: false,
      };
    default:
      return state;
  }
};

type UserContextProps = {
  login: (userInfo: UserInfo, authToken: string, expiresIn: number) => void;
  logout: () => void;
  changeLoginStatus: (token: string) => Promise<any>; // <- Add this line

  state: UserState;
};

const UserContext = createContext<UserContextProps | undefined>(undefined);

type UserContextProviderProps = {
  children: ReactNode;
};

const UserContextProvider = ({ children }: UserContextProviderProps) => {
  const [state, dispatch] = useReducer(userReducer, initialState);
  const login = (userInfo: UserInfo, authToken: string, expiresIn: number) => {

    const expiresInMs = expiresIn * 1000; // convert to milliseconds
    dispatch({ type: 'LOGIN', userInfo, authToken, tokenExpiration: expiresInMs });

    localStorage.setItem(CMS_USERINFO, JSON.stringify(userInfo));
    localStorage.setItem(CMS_TOKEN, authToken);
    localStorage.setItem(CMS_TOKEN_EXPIRATION, expiresInMs.toString());
  };


  const logout = async () => {
    try {
      if (state.token) {
        // localStorage.setItem("lastVisitedURL", window.location.pathname); // ✅ move this before clear


        const userInfo = state?.user?.ID;

        // Store last visited URL with user-specific key
        if (userInfo) {
          localStorage.setItem(
            `lastVisitedURL_${userInfo}`,
            window.location.pathname
          );
        }


        const result = await featuredFetch<ApiResult<any>>({
          input: "auth/logout",
          init: {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              source: "web-admin",
              Authorization: `Bearer ${state.token}`,
            },
          },
        });

        if (result.status === 1) {

          dispatch({ type: "LOGOUT" });
          localStorage.removeItem(CMS_TOKEN);
          localStorage.removeItem(CMS_USERINFO);
          localStorage.removeItem(CMS_TOKEN_EXPIRATION);

          window.location.href = "/account/login";
          if (window.history) {
            window.history.pushState(null, "", "/account/login");
          }
        } else {
          message.warning(result.message || "Logout failed on server");
        }
      }
    } catch (error: any) {
      message.error(error?.message || "Logout error occurred");
    }
  };

  const changeLoginStatus = async (token: string) => {
    if (!token) {
      message.error("User not authenticated");
      return;
    }

    try {
      const response = await featuredFetch({
        input: "/auth/login/change-status",
        init: {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            source: "web-admin",
            Authorization: `Bearer ${token}`,
          },
        },
      });


      if (response.messageCode === "INVALID_TOKEN") {
        localStorage.clear()
        window.location.href = "/account/login";
      }
      if (response.messageCode === "UNAUTHORIZED" || response.messageCode === "FORBIDDEN") {
        await logout();
      }

      return response;

    } catch (error: any) {
      throw error;
    }
  };


  useEffect(() => {
    const checkTokenExpiration = () => {
      const currentTime = new Date().getTime();
      if (state.token && state.tokenExpiration && currentTime > state.tokenExpiration) {
        logout(); // Token expired, log the user out
      }
    };
    checkTokenExpiration();
    const interval = setInterval(checkTokenExpiration, 10000);
    return () => clearInterval(interval);
  }, [state.token, state.tokenExpiration]);


  const contextValue: UserContextProps = {
    state,
    login,
    logout,
    changeLoginStatus, // <- Add this line

  };
  return <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>;
};

export const useUserContext = (): UserContextProps => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUserContext must be used within a UserContextProvider');
  }
  return context;
};

export default UserContextProvider;

