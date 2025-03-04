


// import { createContext, useContext, ReactNode, useReducer, useEffect } from 'react';
// import { CMS_TOKEN, CMS_USERINFO, CMS_TOKEN_EXPIRATION } from '../utils/constants';
// import { UserInfo } from '../utils/api-common';

// type UserAction =
//   | { type: 'LOGIN'; userInfo: UserInfo; authToken: string; tokenExpiration: number }
//   | { type: 'LOGOUT' };

// type UserState = {
//   user: UserInfo | null;
//   token: string | null;
//   tokenExpiration: number | null;
//   isLogin: boolean;
// };

// const initialState: UserState = {
//   user: JSON.parse(localStorage.getItem(CMS_USERINFO) || 'null'),
//   token: localStorage.getItem(CMS_TOKEN),
//   tokenExpiration: parseInt(localStorage.getItem(CMS_TOKEN_EXPIRATION) || '0', 10),
//   isLogin: !!(localStorage.getItem(CMS_USERINFO) && localStorage.getItem(CMS_TOKEN)),
// };

// const userReducer = (state: UserState, action: UserAction): UserState => {
//   switch (action.type) {
//     case 'LOGIN':
//       return {
//         ...state,
//         user: action.userInfo,
//         token: action.authToken,
//         tokenExpiration: action.tokenExpiration,
//         isLogin: true,
//       };
//     case 'LOGOUT':
//       return {
//         ...state,
//         user: null,
//         token: null,
//         tokenExpiration: null,
//         isLogin: false,
//       };
//     default:
//       return state;
//   }
// };

// type UserContextProps = {
//   login: (userInfo: UserInfo, authToken: string) => void;
//   logout: () => void;
//   state: UserState;
// };

// const UserContext = createContext<UserContextProps | undefined>(undefined);

// type UserContextProviderProps = {
//   children: ReactNode;
// };

// const UserContextProvider = ({ children }: UserContextProviderProps) => {
//   const [state, dispatch] = useReducer(userReducer, initialState);
//   const login = (userInfo: UserInfo, authToken: string, rememberMe: boolean ) => {
//     const expirationTime = new Date().getTime() + (rememberMe ? 30 : 1) * 24 * 60 * 60 * 1000; // 30 days or 1 day
//     // const expirationTime = new Date().getTime() + 1 * 60 * 1000; // **Set token to expire in 1 minute**
//     console.log("rememberMe:", rememberMe);

//     console.log("expirationTime", expirationTime)

//     dispatch({ type: 'LOGIN', userInfo, authToken, tokenExpiration: expirationTime });

//     localStorage.setItem(CMS_USERINFO, JSON.stringify(userInfo));
//     localStorage.setItem(CMS_TOKEN, authToken);
//     localStorage.setItem(CMS_TOKEN_EXPIRATION, expirationTime.toString());
//   };

//   const logout = () => {
//     dispatch({ type: 'LOGOUT' });
//     localStorage.removeItem(CMS_USERINFO);
//     localStorage.removeItem(CMS_TOKEN);
//     localStorage.removeItem(CMS_TOKEN_EXPIRATION);
//     window.location.href = '/account/login'; // Redirect to login page
//   };

//   // Check token expiration every 10 seconds to ensure logout
//   useEffect(() => {
//     const checkTokenExpiration = () => {
//       const currentTime = new Date().getTime();
//       if (state.token && state.tokenExpiration && currentTime > state.tokenExpiration) {
//         logout(); // Token expired, log the user out
//       }
//     };

//     // Run check on mount
//     checkTokenExpiration();

//     // Run check every 10 seconds
//     const interval = setInterval(checkTokenExpiration, 10000);

//     return () => clearInterval(interval);
//   }, [state.token, state.tokenExpiration]);

//   const contextValue: UserContextProps = {
//     state,
//     login: (userInfo: UserInfo, authToken: string) => login(userInfo, authToken, false),
//     logout,
//   };

//   return <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>;
// };
// export const useUserContext = (): UserContextProps => {
//   const context = useContext(UserContext);
//   if (!context) {
//     throw new Error('useUserContext must be used within a UserContextProvider');
//   }
//   return context;
// };

// export default UserContextProvider;


import { createContext, useContext, ReactNode, useReducer, useEffect } from 'react';
import { CMS_TOKEN, CMS_USERINFO, CMS_TOKEN_EXPIRATION } from '../utils/constants';
import { UserInfo } from '../utils/api-common';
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
  login: (userInfo: UserInfo, authToken: string, rememberMe: boolean) => void;
  logout: () => void;
  state: UserState;
};

const UserContext = createContext<UserContextProps | undefined>(undefined);

type UserContextProviderProps = {
  children: ReactNode;
};

const UserContextProvider = ({ children }: UserContextProviderProps) => {
  const [state, dispatch] = useReducer(userReducer, initialState);
  const login = (userInfo: UserInfo, authToken: string, rememberMe: boolean = false) => {
    // console.log("rememberMe context:", rememberMe);

    const expirationTime = new Date().getTime() + (rememberMe ? 30 : 1) * 24 * 60 * 60 * 1000; // 30 days or 1 day
    // console.log("expirationTime", expirationTime);

    dispatch({ type: 'LOGIN', userInfo, authToken, tokenExpiration: expirationTime });

    localStorage.setItem(CMS_USERINFO, JSON.stringify(userInfo));
    localStorage.setItem(CMS_TOKEN, authToken);
    localStorage.setItem(CMS_TOKEN_EXPIRATION, expirationTime.toString());
  };

  // const logout = () => {
  //   dispatch({ type: 'LOGOUT' });
  //   localStorage.removeItem(CMS_USERINFO);
  //   localStorage.removeItem(CMS_TOKEN);
  //   localStorage.removeItem(CMS_TOKEN_EXPIRATION);
  //   localStorage.removeItem("Module")
  //   localStorage.removeItem("selectedMenuKey");
  //   localStorage.removeItem("openMenuKeys");
  //   window.location.reload();
  //   window.location.href = '/account/login'; // Redirect to login page
  // };


  const logout = async () => {
    try {
      if (state.token) {
        await featuredFetch({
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
      }
    } catch (error: any) {
      message.error(error);
    } finally {
      dispatch({ type: "LOGOUT" });
      localStorage.removeItem(CMS_USERINFO);
      localStorage.removeItem(CMS_TOKEN);
      localStorage.removeItem(CMS_TOKEN_EXPIRATION);
      localStorage.removeItem("Module");
      localStorage.removeItem("selectedMenuKey");
      localStorage.removeItem("openMenuKeys");
      window.location.reload();
      window.location.href = "/account/login"; // Redirect to login page
    }
  };


  //  const changeLoginStatus = async ( token: string) => {
  //   if (!token) {
  //     message.error("User not authenticated");
  //     return;
  //   }

  //   try {
  //     const response = await featuredFetch({
  //       input: "/auth/login/change-status",
  //       init: {
  //         method: "PUT",
  //         headers: {
  //           "Content-Type": "application/json",
  //           source: "web-admin",
  //           Authorization: `Bearer ${token}`,
  //         },
  //       },
  //     });

  //     return response; // Return response if needed
  //   } catch (error: any) {
  //     message.error(error || "Something went wrong");
  //     throw error; // Re-throw error for further handling
  //   }
  // };


  // Check token expiration every 10 seconds to ensure logout
  useEffect(() => {
    const checkTokenExpiration = () => {
      const currentTime = new Date().getTime();
      if (state.token && state.tokenExpiration && currentTime > state.tokenExpiration) {
        logout(); // Token expired, log the user out
      }
    };

    // Run check on mount
    checkTokenExpiration();

    // Run check every 10 seconds
    const interval = setInterval(checkTokenExpiration, 10000);

    return () => clearInterval(interval);
  }, [state.token, state.tokenExpiration]);

  const contextValue: UserContextProps = {
    state,
    login,
    logout,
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
