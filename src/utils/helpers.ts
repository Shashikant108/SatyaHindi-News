import { message, UploadFile } from 'antd';

import { ApiResult, UploadType } from './api-common';
import { useEffect, useState } from 'react';
import featuredFetch from './featured-fetch';


// const getStoredPermissions = () => {
//   return JSON.parse(localStorage.getItem("Module") || "[]");
// };

// export const usePermissions = () => {
//   const [storedPermissions, setStoredPermissions] = useState<any[]>(getStoredPermissions());

//   useEffect(() => {
//     const handleStorageChange = () => {
//       setStoredPermissions(getStoredPermissions());
//     };

//     window.addEventListener("storage", handleStorageChange);
//     return () => window.removeEventListener("storage", handleStorageChange);
//   }, []);

//   const checkPermission = (
//     moduleId: number,
//     permissionType: "aAdd" | "aEdit" | "aDelete" | "aView"
//   ): boolean => {
//     const findModule = (modules: any[]): any | null => {
//       for (const mod of modules) {
//         if (mod.moduleId === moduleId) {
//           return mod;
//         }
//         if (mod.children && mod.children.length > 0) {
//           const foundInChildren = findModule(mod.children);
//           if (foundInChildren) {
//             return foundInChildren;
//           }
//         }
//       }
//       return null;
//     };

//     const module = findModule(storedPermissions);
//     return module ? module[permissionType] === 1 : false;
//   };

//   return { checkPermission, storedPermissions };
// };


const getStoredPermissions = () => {
  return JSON.parse(localStorage.getItem("Module") || "[]");
};


export const usePermissions = () => {
  const [storedPermissions, setStoredPermissions] = useState<any[]>(getStoredPermissions());

  useEffect(() => {
    const handleStorageChange = () => {
      setStoredPermissions(getStoredPermissions());
    };


    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const findModuleBySlug = (modules: any[], slug: string): any | null => {
    for (const mod of modules) {
      if (mod.slug === slug) {
        return mod;
      }
      if (mod.children && mod.children.length > 0) {
        const foundInChildren = findModuleBySlug(mod.children, slug);
        if (foundInChildren) {
          return foundInChildren;
        }
      }
    }
    return null;
  };



  const checkPermission = (
    slug: string,
    permissionType: "aAdd" | "aEdit" | "aDelete" | "aView"
  ): boolean => {
    const module = findModuleBySlug(storedPermissions, slug);
    return module ? module[permissionType] === 1 : false;
  };

  return { checkPermission, storedPermissions };
};


export const createQueryString = (obj: Record<string, string | number | boolean | null | undefined>): string => {
  return Object.keys(obj)
    .filter((key) => obj[key])
    .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(String(obj[key]))}`)
    .join('&');
};

export const normFile = (e: { fileList: UploadFile<ApiResult<UploadType>>[] }) => {
  if (Array.isArray(e)) {
    return e;
  }
  return e?.fileList;
};

export const getFileTypeFromUrl = (url: string): string => {
  const extension = url.split('.').pop()?.toLowerCase();
  switch (extension) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'pdf':
      return 'application/pdf';
    default:
      return '';
  }
};

export const changeLoginStatus = async (token: string) => {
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
    return response; // Return response if needed

  } catch (error: any) {
    // console.error(error );
    throw error; // Re-throw error for further handling
  }
};


export const slugify = (str: string | null) => {
  if (!str) return 'n-a';

  return str
    .normalize('NFKD') // Normalize accents
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .toLowerCase()
    .replace(/[.;:]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};