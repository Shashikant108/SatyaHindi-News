// import { Table, Checkbox, Form, Spin } from "antd";
// import { useState, useEffect } from "react";
// import featuredFetch from "../../../utils/featured-fetch";

// // Define interfaces for better type safety
// interface Permission {
//   View: number;
//   Add: number;
//   Edit: number;
//   Delete: number;
// }

// interface Permissions {
//   [key: string]: Permission;
// }

// interface ModuleProps {
//   roleIds: number[];
//   setIsOpen?: (open: boolean) => void;
//   Userid: number;
// }

// interface Module {
//   moduleId: number;
//   moduleName: string;
//   aView?: number; // Assuming this might exist
//   aAdd: number;
//   aEdit: number;
//   aDelete: number;
//   children?: Module[];
//   priority?: number;
// }

// interface TransformedModule {
//   key: string;
//   name: string;
//   permissions: Permission;
//   children?: TransformedModule[];
//   priority?: number;
// }

// interface ModuleToSave {
//   moduleId: string | undefined;
//   aAdd: number;
//   aEdit: number;
//   aDelete: number;
//   aView: number;
//   priority: number;
// }

// const Module = ({ roleIds, setIsOpen = () => {}, Userid }: ModuleProps) => {
//   console.log("Userid", Userid);
//   const [selectedPermissions, setSelectedPermissions] = useState<Permissions>({});
//   const [modules, setModules] = useState<TransformedModule[]>([]);
//   const [loading, setLoading] = useState<boolean>(false);
//   console.log("roleIdfghj", roleIds);

//   useEffect(() => {
//     fetchModules(roleIds);
//   }, [roleIds]);

//   useEffect(() => {
//     // Load stored permissions if available
//     const storedPermissions = localStorage.getItem("modulePermissions");
//     if (storedPermissions) {
//       const parsedPermissions: Permissions = JSON.parse(storedPermissions);
//       setSelectedPermissions(parsedPermissions);
//     }
//   }, [modules]); // Runs after modules are set

//   const fetchModules = async (roleIdsInput: number[] | { roleids: number[] }) => {
//     try {
//       setLoading(true);
//       const roleIds = Array.isArray(roleIdsInput) ? roleIdsInput : roleIdsInput.roleids;

//       if (!Array.isArray(roleIds) || roleIds.length === 0) {
//         setLoading(false);
//         return;
//       }

//       const queryString = roleIds.map((id) => `roleIds[]=${id}`).join("&") + `&userId=${Userid}`;
//       console.log("queryString",queryString)
//       const response = await featuredFetch<{ status: number; payload: { modules: Module[] }[] }>({
//         input: `user/role/modules?${queryString}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       console.log("resp", response);

//       if (response && response.status === 1 && response.payload.length > 0) {
//         const modulesData = response.payload[0].modules; // Extract modules from payload

//         const transformedModules = modulesData.map((module: Module): TransformedModule => ({
//           key: module.moduleId.toString(),
//           name: module.moduleName.trim(), // Trim any extra spaces
//           permissions: {
//             View: module.aView ?? 0, // Ensure aView is mapped correctly
//             Add: module.aAdd,
//             Edit: module.aEdit,
//             Delete: module.aDelete,
//           },
//           children: module.children
//             ? module.children.map((child: Module): TransformedModule => ({
//                 key: child.moduleId.toString(),
//                 name: child.moduleName.trim(),
//                 permissions: {
//                   View: child.aView ?? 0,
//                   Add: child.aAdd,
//                   Edit: child.aEdit,
//                   Delete: child.aDelete,
//                 },
//               }))
//             : undefined,
//         }));

//         setModules(transformedModules);

//         // Initialize state with permissions if they don't exist
//         setSelectedPermissions((prevPermissions) => {
//           const initialPermissions = transformedModules.reduce<Permissions>((acc, module) => {
//             acc[module.key] = prevPermissions[module.key] || { ...module.permissions };
//             if (module.children) {
//               module.children.forEach((child) => {
//                 acc[child.key] = prevPermissions[child.key] || { ...child.permissions };
//               });
//             }
//             return acc;
//           }, {});
//           return initialPermissions;
//         });
//       }
//     } catch (error) {
//       console.error("Error fetching modules:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleCheckboxChange = (key: string, permission: keyof Permission) => {
//     setSelectedPermissions((prev) => ({
//       ...prev,
//       [key]: {
//         ...prev[key],
//         [permission]: prev[key]?.[permission] === 1 ? 0 : 1,
//       },
//     }));
//   };

//   const handleSubmit = () => {
//     const modulesToSave: ModuleToSave[] = Object.keys(selectedPermissions).map((key) => {
//       const modulePermissions = selectedPermissions[key];
//       const module = modules.find((m) => m.key === key);

//       return {
//         moduleId: module?.key,
//         aAdd: modulePermissions?.Add || 0,
//         aEdit: modulePermissions?.Edit || 0,
//         aDelete: modulePermissions?.Delete || 0,
//         aView: modulePermissions?.View || 0,
//         priority: module?.priority || 10,
//       };
//     });

//     localStorage.setItem("modulePermissions", JSON.stringify(modulesToSave));
//     setIsOpen(false);
//     console.log("Modules to save:", modulesToSave);
//   };

//   const columns = [
//     {
//       title: "Module Name",
//       dataIndex: "name",
//       key: "name",
//     },
//     {
//       title: "Permissions",
//       key: "permissions",
//       render: (_: unknown, record: TransformedModule) => (
//         <div style={{ display: "flex", flexWrap: "wrap", gap: "50px", marginLeft: "10px" }}>
//           {(["View", "Add", "Edit", "Delete"] as const).map((perm) => (
//             <Checkbox
//               key={perm}
//               onChange={() => handleCheckboxChange(record.key, perm)}
//               checked={selectedPermissions[record.key]?.[perm] === 1} // Ensures initial state
//             >
//               {perm}
//             </Checkbox>
//           ))}
//         </div>
//       ),
//     },
//   ];

//   return (
//     <div>
//       <h3 className="text-lg font-bold mb-4">Module Permissions</h3>
//       <Form name="module-permissions" layout="vertical" onFinish={handleSubmit}>
//         {loading ? (
//           <Spin />
//         ) : (
//           <Table columns={columns} dataSource={modules} pagination={false} bordered />
//         )}
//         <div className="flex justify-end gap-2 mt-4">
//           <button className="btn" type="submit">
//             Save
//           </button>
//         </div>
//       </Form>
//     </div>
//   );
// };

// export default Module;


import { Table, Checkbox, Form, Spin } from "antd";
import { useState, useEffect } from "react";
import featuredFetch from "../../../utils/featured-fetch";

// Define interfaces
interface Permission {
  View: number;
  Add: number;
  Edit: number;
  Delete: number;
}

interface Permissions {
  [key: string]: Permission;
}

interface ModuleProps {
  roleIds: number[];
  setIsOpen?: (open: boolean) => void;
  Userid: number;
}

interface Module {
  moduleId: number;
  moduleName: string;
  aView?: number;
  aAdd: number;
  aEdit: number;
  aDelete: number;
  children?: Module[];
  priority?: number;
}

interface TransformedModule {
  key: string;
  name: string;
  permissions: Permission;
  children?: TransformedModule[];
  priority?: number;
}

interface ModuleToSave {
  moduleId: string;
  aAdd: number;
  aEdit: number;
  aDelete: number;
  aView: number;
  priority: number;
}

const Module = ({ roleIds, setIsOpen = () => {}, Userid }: ModuleProps) => {
  const [selectedPermissions, setSelectedPermissions] = useState<Permissions>({});
  const [modules, setModules] = useState<TransformedModule[]>([]);
  const [selectedModules, setSelectedModules] = useState<{ [key: string]: boolean }>({});
  const [loading, setLoading] = useState<boolean>(false);
  console.log("roleIds",roleIds)
  console.log("Userid",Userid)

  useEffect(() => {
    fetchModules(roleIds);
  }, [roleIds]);

  // const fetchModules = async (roleIdsInput: number[]) => {
  //   try {
  //     setLoading(true);
  //     if (!Array.isArray(roleIdsInput) || roleIdsInput.length === 0) {
  //       setLoading(false);
  //       return;
  //     }
  //     const queryString = roleIdsInput.map((id) => `roleIds[]=${id}`).join("&") + `&userId=${Userid}`;
  //     console.log("queryString",queryString)
  //     const response = await featuredFetch<{ status: number; payload: { modules: Module[] }[] }>({
  //       input: `user/role/modules?${queryString}`,
  //       init: {
  //         method: "GET",
  //         headers: {
  //           source: "web-admin",
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
  //         },
  //       },
  //     });

  //     console.log("shashi",response)
      
  //     if (response && response.status === 1 && response.payload.length > 0) {
  //       const modulesData = response.payload[0].modules;
  //       const transformedModules = modulesData.map((module) => ({
  //         key: module.moduleId.toString(),
  //         name: module.moduleName.trim(),
  //         permissions: {
  //           View: module.aView ?? 0,
  //           Add: module.aAdd,
  //           Edit: module.aEdit,
  //           Delete: module.aDelete,
  //         },
  //       }));

  //       setModules(transformedModules);
  //     }
  //   } catch (error) {
  //     console.error("Error fetching modules:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const fetchModules = async (roleIdsInput: number[]) => {
    try {
      setLoading(true);
      if (!Array.isArray(roleIdsInput) || roleIdsInput.length === 0) {
        setLoading(false);
        return;
      }
      
      const queryString = roleIdsInput.map((id) => `roleIds[]=${id}`).join("&") + `&userId=${Userid}`;
      console.log("queryString", queryString);
  
      const response = await featuredFetch<{ status: number; payload: { modules: Module[] }[] }>({
        input: `user/role/modules?${queryString}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });
  
      console.log("shashi", response);
  
      if (response && response.status === 1 && response.payload.length > 0) {
        // Collect all modules from the payload
        const modulesData: Module[] = response.payload
          .flatMap((item) => item.modules) // Flatten all modules from different roleIds
          .filter((module, index, self) => 
            index === self.findIndex((m) => m.moduleId === module.moduleId) // Remove duplicates
          );
  
        // Transform fetched modules
        const transformedModules = modulesData.map((module) => ({
          key: module.moduleId.toString(),
          name: module.moduleName.trim(),
          permissions: {
            View: module.aView ?? 0,
            Add: module.aAdd,
            Edit: module.aEdit,
            Delete: module.aDelete,
          },
          priority: module.priority || 10,
        }));
  
        setModules(transformedModules);
      } else {
        setModules([]); // Reset modules if no data is found
      }
    } catch (error) {
      console.error("Error fetching modules:", error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleModuleCheckboxChange = (key: string) => {
    setSelectedModules((prev) => {
      const newSelectedModules = { ...prev, [key]: !prev[key] };
      if (!newSelectedModules[key]) {
        setSelectedPermissions((prevPermissions) => {
          const newPermissions = { ...prevPermissions };
          delete newPermissions[key];
          return newPermissions;
        });
      } else {
        setSelectedPermissions((prevPermissions) => ({
          ...prevPermissions,
          [key]: modules.find((m) => m.key === key)?.permissions || { View: 0, Add: 0, Edit: 0, Delete: 0 },
        }));
      }
      return newSelectedModules;
    });
  };

  const handleCheckboxChange = (key: string, permission: keyof Permission) => {
    if (!selectedModules[key]) return;
    setSelectedPermissions((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [permission]: prev[key]?.[permission] === 1 ? 0 : 1,
      },
    }));
  };
  const handleSubmit = () => {
    const modulesToSave: ModuleToSave[] = Object.keys(selectedPermissions).map((key) => ({
      moduleId: key,
      aView: selectedPermissions[key].View,  // Mapping View -> aView
      aAdd: selectedPermissions[key].Add,    // Mapping Add -> aAdd
      aEdit: selectedPermissions[key].Edit,  // Mapping Edit -> aEdit
      aDelete: selectedPermissions[key].Delete, // Mapping Delete -> aDelete
      priority: modules.find((m) => m.key === key)?.priority || 10,
    }));
  
    localStorage.setItem("modulePermissions", JSON.stringify(modulesToSave));
    setIsOpen(false);
    console.log("Modules to save:", modulesToSave);
  };
  
  // const handleSubmit = () => {
  //   const modulesToSave: ModuleToSave[] = Object.keys(selectedPermissions).map((key) => ({
  //     moduleId: key,
  //     ...selectedPermissions[key],
  //     priority: modules.find((m) => m.key === key)?.priority || 10,
  //   }));
    
  //   localStorage.setItem("modulePermissions", JSON.stringify(modulesToSave));
  //   setIsOpen(false);
  //   console.log("Modules to save:", modulesToSave);
  // };

  const columns = [
    {
      title: "Module Name",
      dataIndex: "name",
      key: "name",
      render: (text:any, record:any) => (
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Checkbox
            checked={!!selectedModules[record.key]}
            onChange={() => handleModuleCheckboxChange(record.key)}
          />
          {text}
        </div>
      ),
    },
    {
      title: "Permissions",
      key: "permissions",
      render: (_: unknown, record: TransformedModule) => (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "50px", marginLeft: "10px" }}>
          {(["View", "Add", "Edit", "Delete"] as const).map((perm) => (
            <Checkbox
              key={perm}
              onChange={() => handleCheckboxChange(record.key, perm)}
              checked={selectedPermissions[record.key]?.[perm] === 1}
              disabled={!selectedModules[record.key]}
            >
              {perm}
            </Checkbox>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div>
      <h3 className="text-lg font-bold mb-4">Module Permissions</h3>
      <Form name="module-permissions" layout="vertical" onFinish={handleSubmit}>
        {loading ? (
          <Spin />
        ) : (
          <Table columns={columns} dataSource={modules} pagination={false} bordered />
        )}
        <div className="flex justify-end gap-2 mt-4">
          <button className="btn" type="submit">
            Save
          </button>
        </div>
      </Form>
    </div>
  );
};

export default Module;
