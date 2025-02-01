// import { createContext, useContext, ReactNode, useReducer } from 'react';

// import { CMS_TOKEN, CMS_USERINFO } from '../utils/constants';
// import { UserInfo } from '../utils/api-common';

// type UserAction = { type: 'LOGIN'; userInfo: UserInfo; authToken: string } | { type: 'LOGOUT' };

// type UserState = {
//     user: UserInfo | null;
//     token: string | null;
//     isLogin: boolean;
// };

// const initialState: UserState = {
//     user: JSON.parse(localStorage.getItem(CMS_USERINFO) || '{}'),
//     token: localStorage.getItem(CMS_TOKEN),
//     isLogin: !!(localStorage.getItem(CMS_USERINFO) && localStorage.getItem(CMS_TOKEN)),
// };

// const userReducer = (state: UserState, action: UserAction): UserState => {
//     switch (action.type) {
//         case 'LOGIN':
//             return {
//                 ...state,
//                 user: action.userInfo,
//                 token: action.authToken,
//                 isLogin: true,
//             };
//         case 'LOGOUT':
//             return {
//                 ...state,
//                 user: null,
//                 token: null,
//                 isLogin: false,
//             };
//         default:
//             return state;
//     }
// };

// type UserContextProps = {
//     login: (userInfo: UserInfo, authToken: string) => void;
//     logout: () => void;
//     state: UserState;
// };

// const UserContext = createContext<UserContextProps | undefined>(undefined);

// type UserContextProviderProps = {
//     children: ReactNode;
// };

// const UserContextProvider = ({ children }: UserContextProviderProps) => {
//     const [state, dispatch] = useReducer(userReducer, initialState);

//     const login = (userInfo: UserInfo, authToken: string) => {
//         dispatch({ type: 'LOGIN', userInfo, authToken });
//         localStorage.setItem(CMS_USERINFO, JSON.stringify(userInfo));
//         localStorage.setItem(CMS_TOKEN, authToken);
//     };

//     const logout = () => {
//         dispatch({ type: 'LOGOUT' });
//         localStorage.removeItem(CMS_USERINFO);
//         localStorage.removeItem(CMS_TOKEN);

//     };

//     const contextValue: UserContextProps = {
//         state,
//         login,
//         logout,
//     };

//     return <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>;
// };

// export const useUserContext = (): UserContextProps => {
//     const context = useContext(UserContext);
//     if (!context) {
//         throw new Error('useUserContext must be used within a UserContextProvider');
//     }
//     return context;
// };

// export default UserContextProvider;



import { createContext, useContext, ReactNode, useReducer, useEffect } from 'react';
import { CMS_TOKEN, CMS_USERINFO, CMS_TOKEN_EXPIRATION } from '../utils/constants';
import { UserInfo } from '../utils/api-common';

type UserAction = { type: 'LOGIN'; userInfo: UserInfo; authToken: string; tokenExpiration: number } | { type: 'LOGOUT' };

type UserState = {
  user: UserInfo | null;
  token: string | null;
  tokenExpiration: number | null;
  isLogin: boolean;
};

const initialState: UserState = {
  user: JSON.parse(localStorage.getItem(CMS_USERINFO) || '{}'),
  token: localStorage.getItem(CMS_TOKEN),
  tokenExpiration: parseInt(localStorage.getItem(CMS_TOKEN_EXPIRATION) || '0'),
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
  login: (userInfo: UserInfo, authToken: string, tokenExpiration: number) => void;
  logout: () => void;
  state: UserState;
};

const UserContext = createContext<UserContextProps | undefined>(undefined);

type UserContextProviderProps = {
  children: ReactNode;
};

const UserContextProvider = ({ children }: UserContextProviderProps) => {
  const [state, dispatch] = useReducer(userReducer, initialState);

  const login = (userInfo: UserInfo, authToken: string, tokenExpiration: number) => {
    dispatch({ type: 'LOGIN', userInfo, authToken, tokenExpiration });
    localStorage.setItem(CMS_USERINFO, JSON.stringify(userInfo));
    localStorage.setItem(CMS_TOKEN, authToken);
    localStorage.setItem(CMS_TOKEN_EXPIRATION, tokenExpiration.toString());
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
    localStorage.removeItem(CMS_USERINFO);
    localStorage.removeItem(CMS_TOKEN);
    localStorage.removeItem(CMS_TOKEN_EXPIRATION);
  };

  useEffect(() => {
    const currentTime = new Date().getTime();
    if (state.token && state.tokenExpiration && currentTime > state.tokenExpiration) {
      logout(); // Token expired, log the user out
      window.location.href = '/login'; // Redirect to login page
    }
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
