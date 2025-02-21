import { UploadFile } from 'antd';

import { ApiResult, UploadType } from './api-common';
import { useEffect, useState } from 'react';


// const storedPermissions = JSON.parse(localStorage.getItem("Module") || "[]");
// export const checkPermission = (
//   moduleId: number,
//   permissionType: "aAdd" | "aEdit" | "aDelete" | "aView"
// ): boolean => {
//   const findModule = (modules: any[]): any | null => {
//     for (const mod of modules) {
//       if (mod.moduleId === moduleId) {
//         return mod;
//       }
//       if (mod.children && mod.children.length > 0) {
//         const foundInChildren = findModule(mod.children);
//         if (foundInChildren) {
//           return foundInChildren;
//         }
//       }
//     }
//     return null;
//   };
  
//   const module = findModule(storedPermissions);
//   return module ? module[permissionType] === 1 : false;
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

  const checkPermission = (
    moduleId: number,
    permissionType: "aAdd" | "aEdit" | "aDelete" | "aView"
  ): boolean => {
    const findModule = (modules: any[]): any | null => {
      for (const mod of modules) {
        if (mod.moduleId === moduleId) {
          return mod;
        }
        if (mod.children && mod.children.length > 0) {
          const foundInChildren = findModule(mod.children);
          if (foundInChildren) {
            return foundInChildren;
          }
        }
      }
      return null;
    };

    const module = findModule(storedPermissions);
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


