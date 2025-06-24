

// components/StrictPermissionGuard.tsx
// import { useLocation } from 'react-router-dom';
// import { usePermissions } from '../utils/helpers';
// import Permissiondenied from '../pages/notFound/Permissiondenied';

// export default function PermissionGuard({ 
//   children,
//   requiredPermission = "aView",
// }: {
//   children: React.ReactNode;
//   requiredPermission?: "aAdd" | "aEdit" | "aDelete" | "aView";
// }) {
//   const location = useLocation();
//   const { checkCurrentPermission } = usePermissions();

//   // Skip permission check for root route
//   if (location.pathname === "/") {
//     return <>{children}</>;
//   }

//   const hasPermission = checkCurrentPermission(requiredPermission);
//   return hasPermission ? <>{children}</> : <Permissiondenied />;
// }