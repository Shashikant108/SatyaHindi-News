

// export default Module;
import { Table, Checkbox, Form, Spin, message } from "antd";
import { useState, useEffect } from "react";
import featuredFetch from "../../../utils/featured-fetch";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";
// import React from "react";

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
  parentId?: number | null;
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
  const [selectedPermissions, setSelectedPermissions] = useState<Permissions>(
    {}
  );
  const [modules, setModules] = useState<TransformedModule[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [expandedRows, setExpandedRows] = useState<string[]>([]); // Changed to string[] to match key type

  useEffect(() => {
    fetchModules(roleIds);
  }, [roleIds]);

  const buildTree = (modules: Module[]): TransformedModule[] => {
    const moduleMap: Record<string, TransformedModule> = {};
    const rootModules: TransformedModule[] = [];

    modules.forEach((module) => {
      moduleMap[module.moduleId] = {
        key: module.moduleId.toString(),
        name: (module.moduleName || "").trim(),
        permissions: {
          View: module.aView ?? 0,
          Add: module.aAdd,
          Edit: module.aEdit,
          Delete: module.aDelete,
        },
        priority: module.priority || 10,
        children: [],
      };
    });

    modules.forEach((module) => {
      const transformedModule = moduleMap[module.moduleId];
      if (module.parentId && moduleMap[module.parentId]) {
        moduleMap[module.parentId].children?.push(transformedModule);
      } else {
        rootModules.push(transformedModule);
      }
    });

    return rootModules;
  };

  const fetchModules = async (roleIdsInput: number[]) => {
    try {
      setLoading(true);
      if (!Array.isArray(roleIdsInput) || roleIdsInput.length === 0) {
        setLoading(false);
        return;
      }

      const queryString =
        roleIdsInput.map((id) => `roleIds[]=${id}`).join("&") +
        `&userId=${Userid}`;

      const response = await featuredFetch<{
        status: number;
        payload: { modules: Module[] }[];
      }>({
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

      if (response && response.status === 1 && response.payload.length > 0) {
        const modulesData: Module[] = response.payload
          .flatMap((item: any) => item.modules)
          .filter(
            (module: any, index: any, self: any) =>
              index ===
              self.findIndex((m: any) => m.moduleId === module.moduleId)
          );

        const transformedModules = buildTree(modulesData);
        setModules(transformedModules);

        const preSelectedPermissions: Permissions = {};
        const processModules = (mods: TransformedModule[]) => {
          mods.forEach((module) => {
            const hasPermission = Object.values(module.permissions).some(
              (value) => value === 1
            );
            if (hasPermission) {
              preSelectedPermissions[module.key] = module.permissions;
            }
            if (module.children) {
              processModules(module.children);
            }
          });
        };
        processModules(transformedModules);

        setSelectedPermissions(preSelectedPermissions);
      } else {
        setModules([]);
      }
    } catch (error: any) {
      console.log("error", error);
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    } finally {
      setLoading(false);
    }
  };

  // const handleModuleCheckboxChange = (key: string, isLeaf: boolean) => {
  //   setSelectedPermissions((prev) => {
  //     const newPermissions = { ...prev };

  //     if (newPermissions[key]) {
  //       delete newPermissions[key];
  //     } else {
  //       newPermissions[key] = isLeaf
  //         ? { View: 1, Add: 0, Edit: 0, Delete: 0 }
  //         : { View: 0, Add: 0, Edit: 0, Delete: 0 };
  //     }

  //     return newPermissions;
  //   });
  // };

  const handleModuleCheckboxChange = (key: string, isLeaf: boolean) => {
    setSelectedPermissions((prev) => {
      const newPermissions = { ...prev };
      const targetModule = findModuleByKey(modules, key);

      // Function to recursively update all children
      const updateChildren = (
        children?: TransformedModule[],
        checked = true
      ) => {
        if (!children) return;
        children.forEach((child) => {
          if (checked) {
            newPermissions[child.key] = isLeaf
              ? { View: 1, Add: 0, Edit: 0, Delete: 0 }
              : { View: 1, Add: 0, Edit: 0, Delete: 0 };
          } else {
            delete newPermissions[child.key];
          }
          updateChildren(child.children, checked);
        });
      };

      if (
        newPermissions[key] &&
        (isLeaf || Object.keys(newPermissions[key] || {}).length > 0)
      ) {
        // Uncheck the module and its children
        delete newPermissions[key];
        updateChildren(targetModule?.children, false);
      } else {
        // Check the module and its children
        newPermissions[key] = isLeaf
          ? { View: 1, Add: 0, Edit: 0, Delete: 0 }
          : { View: 1, Add: 0, Edit: 0, Delete: 0 };
        updateChildren(targetModule?.children, true);
      }

      return newPermissions;
    });
  };

  const handleCheckboxChange = (key: string, permission: keyof Permission) => {
    setSelectedPermissions((prev) => {
      const updatedPermissions = { ...prev };

      // Update the current permission
      updatedPermissions[key] = {
        ...updatedPermissions[key],
        [permission]: updatedPermissions[key]?.[permission] === 1 ? 0 : 1,
      };

      // Ensure View is checked if any other permission is checked
      if (permission !== "View" && updatedPermissions[key]) {
        updatedPermissions[key].View = 1;
      }

      // If View is unchecked, remove the entire entry
      if (permission === "View" && updatedPermissions[key]?.View === 0) {
        delete updatedPermissions[key];
      }

      // Update all parent states
      const updateParentStates = (currentKey: string) => {
        const parent = findParent(modules, currentKey);
        if (!parent) return;

        const allChildKeys = parent.children?.flatMap(getAllChildKeys) || [];
        const hasSelected = allChildKeys.some((k) => updatedPermissions[k]);
        const allSelected = allChildKeys.every((k) => updatedPermissions[k]);

        if (allSelected) {
          updatedPermissions[parent.key] = {
            View: 1,
            Add: 0,
            Edit: 0,
            Delete: 0,
          };
        } else if (hasSelected) {
          updatedPermissions[parent.key] = {
            View: 0,
            Add: 0,
            Edit: 0,
            Delete: 0,
          };
        } else {
          delete updatedPermissions[parent.key];
        }

        // Recursively update all parents
        updateParentStates(parent.key);
      };

      updateParentStates(key);

      return updatedPermissions;
    });
  };

  // Helper function to find parent of a node
  const findParent = (
    mods: TransformedModule[],
    childKey: string
  ): TransformedModule | null => {
    for (const mod of mods) {
      if (mod.children?.some((child) => child.key === childKey)) {
        return mod;
      }
      if (mod.children) {
        const found = findParent(mod.children, childKey);
        if (found) return found;
      }
    }
    return null;
  };

  // Helper function to get all child keys including nested children
  const getAllChildKeys = (module: TransformedModule): string[] => {
    if (!module.children) return [module.key];
    return [module.key, ...module.children.flatMap(getAllChildKeys)];
  };

  const handleSubmit = () => {
    const modulesToSave: ModuleToSave[] = [];

    const collectModules = (mods: TransformedModule[]) => {
      mods.forEach((module) => {
        if (selectedPermissions[module.key]) {
          modulesToSave.push({
            moduleId: module.key,
            aView: selectedPermissions[module.key].View,
            aAdd: selectedPermissions[module.key].Add,
            aEdit: selectedPermissions[module.key].Edit,
            aDelete: selectedPermissions[module.key].Delete,
            priority: module.priority || 10,
          });
        }
        if (module.children) {
          collectModules(module.children);
        }
      });
    };

    collectModules(modules);

    localStorage.setItem("modulePermissions", JSON.stringify(modulesToSave));
    setIsOpen(false);
  };

  const columns = [
    {
      title: "Module Name",
      dataIndex: "name",
      key: "name",
      render: (text: any, record: any) => {
        const isLeaf = !record.children || record.children.length === 0;
        const indentStyle = {
          paddingLeft:
            record.children.length === 0
              ? `${(record.level || 0) * 10}px`
              : `${(record.level || 0) * 0}px`,
        };
        // Get all child keys (including nested children)
        const getAllChildKeys = (module: any): string[] => {
          if (!module.children) return [module.key];
          return [module.key, ...module.children.flatMap(getAllChildKeys)];
        };

        // Check if any children are selected (including nested children)
        const childKeys = record.children
          ? record.children.flatMap(getAllChildKeys)
          : [];
        const hasSelectedChildren = childKeys.some(
          (key: string) => selectedPermissions[key]
        );
        const allChildrenSelected = childKeys.every(
          (key: string) => selectedPermissions[key]
        );

        return (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginLeft: isLeaf ? "40px" : "0px",
              ...indentStyle,
            }}
            className=" font-semibold text-grey-500"
          >
            <Checkbox
              checked={
                isLeaf ? !!selectedPermissions[record.key] : allChildrenSelected
              }
              indeterminate={hasSelectedChildren && !allChildrenSelected}
              onChange={() => handleModuleCheckboxChange(record.key, isLeaf)}
            />
            {text}
          </div>
        );
      },
    },
    {
      title: "Permissions",
      key: "permissions",
      render: (_: unknown, record: TransformedModule) => {
        const isLeaf = !record.children || record.children.length === 0;

        if (!isLeaf) {
          return null;
        }

        if (!selectedPermissions[record.key]) {
          return null;
        }

        return (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "40px",
              marginLeft: "10px",
            }}
          >
            {(["View", "Add", "Edit", "Delete"] as const).map((perm) => (
              <Checkbox
                key={perm}
                onChange={() => handleCheckboxChange(record.key, perm)}
                checked={selectedPermissions[record.key]?.[perm] === 1}
              >
                {perm}
              </Checkbox>
            ))}
          </div>
        );
      },
    },
  ];

  const addLevelToModules = (mods: TransformedModule[], level = 0): any[] => {
    return mods.map((module) => ({
      ...module,
      level,
      children: module.children
        ? addLevelToModules(module.children, level + 1)
        : undefined,
    }));
  };

  const handleExpand = (expanded: boolean, record: TransformedModule) => {
    setExpandedRows((prev) =>
      expanded ? [...prev, record.key] : prev.filter((id) => id !== record.key)
    );
  };

  const findModuleByKey = (
    mods: TransformedModule[],
    targetKey: string
  ): TransformedModule | undefined => {
    for (const mod of mods) {
      if (mod.key === targetKey) return mod;
      if (mod.children) {
        const found = findModuleByKey(mod.children, targetKey);
        if (found) return found;
      }
    }
    return undefined;
  };

  const findParentModules = (
    mods: TransformedModule[],
    targetKey: string,
    parents: TransformedModule[] = []
  ): TransformedModule[] => {
    for (const mod of mods) {
      if (mod.key === targetKey) return parents;
      if (mod.children) {
        const found = findParentModules(mod.children, targetKey, [
          ...parents,
          mod,
        ]);
        if (found.length) return found;
      }
    }
    return [];
  };
  return (
    <div>
      <h3 className="text-lg font-bold mb-4">Modules Permissions</h3>
      <Form name="module-permissions" layout="vertical" onFinish={handleSubmit}>
        {loading ? (
          <Spin />
        ) : (
          <Table
            columns={columns}
            dataSource={addLevelToModules(modules)}
            pagination={false}
            bordered
            className="border rounded-md"
            expandable={{
              expandRowByClick: true,
              rowExpandable: (record: any) =>
                record.children && record.children.length > 0,
              expandedRowKeys: expandedRows,
              onExpand: handleExpand,
              expandIcon: ({ expanded, onExpand, record }) =>
                record.children && record.children.length > 0 ? (
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      onExpand(record, e);
                    }}
                    className="cursor-pointer float-start !mr-2"
                  >
                    {expanded ? (
                      <button
                        type="button"
                        className="text-[10px] !size-4 border-none"
                        style={{
                          background: "transparent",
                          boxShadow: "none",
                          border: "none",
                          outline: "none",
                        }}
                      >
                        <MinusOutlined />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="text-[10px] !size-4 border-none"
                        style={{
                          background: "transparent",
                          boxShadow: "none",
                          border: "none",
                          outline: "none",
                        }}
                      >
                        <PlusOutlined />
                      </button>
                    )}
                  </span>
                ) : null,
            }}
          />
        )}
        <div className="flex justify-start gap-2 mt-4">
          <button className="btn" type="submit">
            Save
          </button>
        </div>
      </Form>
    </div>
  );
};

export default Module;


// -------------previous Code UI -----------------

// import { Table, Checkbox, Form, Spin, message } from "antd";
// import { useState, useEffect } from "react";
// import featuredFetch from "../../../utils/featured-fetch";
// // import React from "react";

// // Define interfaces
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
//   aView?: number;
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
//   moduleId: string;
//   aAdd: number;
//   aEdit: number;
//   aDelete: number;
//   aView: number;
//   priority: number;
// }

// const Module = ({ roleIds, setIsOpen = () => {}, Userid }: ModuleProps) => {
//   console.log("roleIds",roleIds)
//   const [selectedPermissions, setSelectedPermissions] = useState<Permissions>({});
//   const [modules, setModules] = useState<TransformedModule[]>([]);
//   const [loading, setLoading] = useState<boolean>(false);

//   useEffect(() => {
//     fetchModules(roleIds);
//   }, [roleIds]);

//   const fetchModules = async (roleIdsInput: number[]) => {
//     try {
//       setLoading(true);
//       if (!Array.isArray(roleIdsInput) || roleIdsInput.length === 0) {
//         setLoading(false);
//         return;
//       }

//       const queryString = roleIdsInput.map((id) => `roleIds[]=${id}`).join("&") + `&userId=${Userid}`;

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

//       console.log("shashi",response)

//       if (response && response.status === 1 && response.payload.length > 0) {
//         const modulesData: Module[] = response.payload
//           .flatMap((item:any) => item.modules)
//           .filter((module:any, index:any, self:any) => index === self.findIndex((m:any) => m.moduleId === module.moduleId));

//         const transformedModules = modulesData.map((module) => ({

//           key: module.moduleId.toString(),
//           // name: module.moduleName.trim(),
//           name: (module.moduleName || "").trim(),
//           permissions: {
//             View: module.aView ?? 0,
//             Add: module.aAdd,
//             Edit: module.aEdit,
//             Delete: module.aDelete,
//           },
//           priority: module.priority || 10,
//         }));

//         setModules(transformedModules);

//         // Auto-select modules where at least one permission is set
//         const preSelectedPermissions: Permissions = {};
//         transformedModules.forEach((module) => {
//           const hasPermission = Object.values(module.permissions).some((value) => value === 1);
//           if (hasPermission) {
//             preSelectedPermissions[module.key] = module.permissions;
//           }
//         });

//         setSelectedPermissions(preSelectedPermissions);
//       } else {
//         setModules([]);
//       }
//     }
//     //  catch (error:any) {
//     //   message.error("Error fetching modules", 2);
//     // }

//         catch (error: any) {

//           console.log("error",error)
//           error
//             ?.split(",")
//             .map((e: string) => e.trim())
//             .forEach((err: string) => message.error(err, 2));
//         }
//     finally {
//       setLoading(false);
//     }
//   };

//   // const handleCheckboxChange = (key: string, permission: keyof Permission) => {
//   //   setSelectedPermissions((prev) => {
//   //     const updatedPermissions = {
//   //       ...prev,
//   //       [key]: {
//   //         ...prev[key],
//   //         [permission]: prev[key]?.[permission] === 1 ? 0 : 1,
//   //       },
//   //     };

//   //     // Check if any permission is enabled, and auto-check module
//   //     const hasAnyPermission = Object.values(updatedPermissions[key]).some((val) => val === 1);
//   //     if (!hasAnyPermission) {
//   //       delete updatedPermissions[key];
//   //     }

//   //     return updatedPermissions;
//   //   });
//   // };

//   const handleModuleCheckboxChange = (key: string) => {
//     setSelectedPermissions((prev) => {
//       const newPermissions = { ...prev };

//       if (newPermissions[key]) {
//         delete newPermissions[key]; // Uncheck module and remove all permissions
//       } else {
//         newPermissions[key] = { View: 1, Add: 0, Edit: 0, Delete: 0 }; // Select module with View checked
//       }

//       return newPermissions;
//     });
//   };

//   const handleCheckboxChange = (key: string, permission: keyof Permission) => {
//     setSelectedPermissions((prev) => {
//       const updatedPermissions = {
//         ...prev,
//         [key]: {
//           ...prev[key],
//           [permission]: prev[key]?.[permission] === 1 ? 0 : 1,
//         },
//       };

//       // **Agar "View" ko uncheck karein, toh module bhi uncheck ho jaye aur sabhi permissions bhi**
//       if (permission === "View" && updatedPermissions[key].View === 0) {
//         delete updatedPermissions[key]; // Poora module remove kar diya
//       }

//       // **Agar koi bhi (Add, Edit, Delete) select ho, to "View" aur module bhi check ho**
//       if (permission !== "View") {
//         updatedPermissions[key].View = 1;
//       }

//       return updatedPermissions;
//     });
//   };

//   const handleSubmit = () => {
//     const modulesToSave: ModuleToSave[] = Object.keys(selectedPermissions).map((key) => ({
//       moduleId: key,
//       aView: selectedPermissions[key].View,
//       aAdd: selectedPermissions[key].Add,
//       aEdit: selectedPermissions[key].Edit,
//       aDelete: selectedPermissions[key].Delete,
//       priority: modules.find((m) => m.key === key)?.priority || 10,
//     }));

//     localStorage.setItem("modulePermissions", JSON.stringify(modulesToSave));
//     setIsOpen(false);
//   };

//   const columns = [
//     {
//       title: "Module Name",
//       dataIndex: "name",
//       key: "name",
//       render: (text: any, record: any) => (
//         <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
//           <Checkbox
//             checked={!!selectedPermissions[record.key]}
//             onChange={() => handleModuleCheckboxChange(record.key)}
//           />
//           {text}
//         </div>
//       ),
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
//               checked={selectedPermissions[record.key]?.[perm] === 1}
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
//       <h3 className="text-lg font-bold mb-4">Modules Permissions</h3>
//       <Form name="module-permissions" layout="vertical" onFinish={handleSubmit}>
//         {loading ? (
//           <Spin />
//         ) : (
//           <Table columns={columns} dataSource={modules} pagination={false} bordered
//            className="border rounded-md "
//           rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
//           />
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
