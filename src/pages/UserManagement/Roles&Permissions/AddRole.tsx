
import React, { useState, useEffect } from "react";
import { Form, Input, Table, Checkbox, message } from "antd";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";

interface ModuleData {
  moduleId: number;
  moduleName: string;
  children?: ModuleData[];
  parentId?: number;
  indeterminate?: boolean;
}

interface AddRoleProps {
  editingRole?: { name: string; modules: number[] };
  setOpen: (open: boolean) => void;
  fetchRoles: () => void;
  open: boolean;
}

const AddRole: React.FC<AddRoleProps> = ({
  editingRole,
  setOpen,
  fetchRoles,
  open,
}) => {
  const [selectedModules, setSelectedModules] = useState<number[]>([]);
  const [modulesData, setModulesData] = useState<ModuleData[]>([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [expandedRows, setExpandedRows] = useState<number[]>([]);
  const [moduleHierarchy, setModuleHierarchy] = useState<Record<number, number[]>>({});

  useEffect(() => {
    if (open) {
      form.resetFields();
      setSelectedModules([]);
    }
  }, [open, form]);

  useEffect(() => {
    fetchModules();
  }, []);

  // Load initial selected modules if editing an existing role
  useEffect(() => {
    if (editingRole?.modules?.length) {
      setSelectedModules(editingRole.modules);
    }
  }, [editingRole]);

  // Build a map of all parent IDs for each module
  const buildModuleHierarchy = (modules: ModuleData[], parentIds: number[] = []): Record<number, number[]> => {
    const hierarchy: Record<number, number[]> = {};
    
    modules.forEach(module => {
      // Current module's hierarchy is its parent IDs
      hierarchy[module.moduleId] = [...parentIds];
      
      if (module.children && module.children.length > 0) {
        // For children, add current module to parent IDs
        const childHierarchy = buildModuleHierarchy(module.children, [...parentIds, module.moduleId]);
        Object.assign(hierarchy, childHierarchy);
      }
    });
    
    return hierarchy;
  };

  const fetchModules = async () => {
    setLoading(true);
    try {
      const response = await featuredFetch<ApiResult<ModuleData[]> | null>({
        input: "modules/parentChild/list",
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });
      if (response?.status === 1) {
        const modules = response?.payload || [];
        
        // Build module hierarchy map
        const hierarchy = buildModuleHierarchy(modules);
        setModuleHierarchy(hierarchy);
        
        setModulesData(modules);
        
        // If editing, expand relevant rows
        if (editingRole?.modules?.length) {
          const modulesToExpand = findModulesToExpand(
            modules,
            editingRole.modules
          );
          setExpandedRows(modulesToExpand);
        }
      } else {
        message.error(response?.message);
      }
    } catch (error: any) {
      if (typeof error === "string") {
        error
          .split(",")
          .map((e: string) => e.trim())
          .forEach((err: string) => message.error(err));
      }
    } finally {
      setLoading(false);
    }
  };

  // Get all child module IDs recursively
  const getChildModuleIds = (modules: ModuleData[]): number[] => {
    let childIds: number[] = [];
    modules.forEach((module) => {
      childIds.push(module.moduleId);
      if (module.children && module.children.length > 0) {
        childIds = [...childIds, ...getChildModuleIds(module.children)];
      }
    });
    return childIds;
  };

  // Update module selection states
  const updateModulePermissions = (
    modules: ModuleData[],
    selected: number[]
  ): ModuleData[] => {
    return modules.map((module) => {
      const isSelected = selected.includes(module.moduleId);
      const childModules = module.children || [];

      // Check if any children are selected but not all
      let hasSelectedChildren = false;
      let allChildrenSelected = childModules.length > 0;

      const updatedChildren =
        childModules.length > 0
          ? updateModulePermissions(childModules, selected)
          : [];

      if (childModules.length > 0) {
        const childIds = getChildModuleIds(childModules);
        hasSelectedChildren = childIds.some((id) => selected.includes(id));
        allChildrenSelected = childIds.every((id) => selected.includes(id));
      }

      return {
        ...module,
        children: updatedChildren,
        indeterminate:
          !isSelected && hasSelectedChildren && !allChildrenSelected,
      };
    });
  };

  // Find rows that should be expanded based on selected modules
  const findModulesToExpand = (
    modules: ModuleData[],
    selectedIds: number[] = selectedModules
  ): number[] => {
    let expandedIds: number[] = [];

    // For each selected ID, find its parent chain using the hierarchy map
    selectedIds.forEach((id) => {
      const parentChain = moduleHierarchy[id] || [];
      expandedIds = [...expandedIds, ...parentChain];
    });
    console.log("modules")

    return [...new Set(expandedIds)];
  };

  // Handle expand/collapse of rows
  const handleExpand = (expanded: boolean, record: ModuleData) => {
    if (expanded) {
      setExpandedRows((prev) => [...prev, record.moduleId]);
    } else {
      setExpandedRows((prev) => prev.filter((id) => id !== record.moduleId));
    }
  };

  // Handle checkbox selection
  const handleCheckboxChange = (
    moduleId: number,
    isChecked: boolean,
    currentModule: ModuleData
  ) => {
    setSelectedModules((prevSelected) => {
      let updatedSelected = [...prevSelected];
      const childIds = currentModule.children
        ? getChildModuleIds(currentModule.children)
        : [];

      if (isChecked) {
        // Add the current module and all its children
        updatedSelected = [
          ...new Set([...updatedSelected, moduleId, ...childIds]),
        ];
      } else {
        // Remove the current module and all its children
        updatedSelected = updatedSelected.filter(
          (id) => id !== moduleId && !childIds.includes(id)
        );
      }

      // Update the modules data to reflect the changes in UI
      const updatedModules = updateModulePermissions(
        modulesData,
        updatedSelected
      );
      setModulesData(updatedModules);

      // Update expanded rows to show relevant sections
      const newExpandedRows = findModulesToExpand(
        updatedModules,
        updatedSelected
      );
      setExpandedRows(newExpandedRows);

      return updatedSelected;
    });
  };

  // Handle form submission
  const handleSubmit = async (values: { name: string }) => {
    // Include all parent modules for selected modules
    const allModulesToSave = new Set<number>(selectedModules);
    
    selectedModules.forEach(moduleId => {
      const parentIds = moduleHierarchy[moduleId] || [];
      parentIds.forEach(parentId => allModulesToSave.add(parentId));
    });

    const payload = {
      roleFullName: values.name,
      parent: 0,
      roleName: values.name,
      moduleId: Array.from(allModulesToSave),
    };

    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: editingRole ? "role/update" : "role/add",
        init: {
          method: editingRole ? "PUT" : "POST",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify({
            ...payload,
            ...(editingRole ? { roleId: editingRole.modules } : {}),
          }),
        },
      });

      if (response?.status === 1) {
        message.success(`Role ${editingRole ? 'updated' : 'added'} successfully.`);
        form.setFieldsValue({ name: "" });
        setSelectedModules([]);
        fetchRoles();
        setOpen(false);
      } else {
        message.error(response?.message || `Failed to ${editingRole ? 'update' : 'add'} role.`);
      }
    } catch (error: any) {
      if (typeof error === "string") {
        error
          .split(",")
          .map((e: string) => e.trim())
          .forEach((err: string) => message.error(err));
      }
    }
  };

  // Table columns configuration
  const columns = [
    {
      title: "Modules",
      dataIndex: "moduleName",
      key: "moduleId",
      render: (_: any, record: ModuleData) => (
        <div
          style={{ 
            display: "flex", 
            alignItems: "center", 
            gap: "10px",
            marginLeft: !record.children || record.children.length === 0 ? "62px" : "0px",
          }}
          className="font-semibold text-grey-500"
        >
          <Checkbox
            checked={selectedModules.includes(record.moduleId)}
            indeterminate={record.indeterminate}
            onChange={(e) =>
              handleCheckboxChange(record.moduleId, e.target.checked, record)
            }
          />
          <span>{record.moduleName}</span>
        </div>
      ),
    },
  ];

  return (
    <div>
      <Form
        form={form}
        onFinish={handleSubmit}
        initialValues={{
          name: editingRole?.name || "",
        }}
        layout="vertical"
      >
        <Form.Item
          name="name"
          label="Role Name"
          className="font-semibold text-grey-500"
          rules={[{ required: true, message: "Please input a role name!" }]}
        >
          <Input placeholder="Enter role name" className="font-normal" />
        </Form.Item>

        <Table
          columns={columns}
          dataSource={modulesData}
          pagination={false}
          bordered
          rowKey="moduleId"
          loading={loading}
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
                  className="cursor-pointer float-start mr-2"
                >
                  {expanded ? (
                    <button type="button"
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
                    <button type="button"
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

        <div className="flex justify-end gap-2 mt-4">
          <button
            type="submit"
            className="h-10 bg-red-700 text-white hover:bg-red-800 focus:bg-red-800 py-2 px-4 rounded-md font-semibold"
          >
            {editingRole ? "Update" : "Save"}
          </button>
        </div>
      </Form>
    </div>
  );
};

export default AddRole;


// import React, { useState, useEffect } from "react";
// import { Form, Input, Table, Checkbox, message } from "antd";
// import featuredFetch from "../../../utils/featured-fetch";
// import { ApiResult } from "../../../utils/api-common";
// import { MinusOutlined, PlusOutlined } from "@ant-design/icons";

// interface ModuleData {
//   moduleId: number;
//   moduleName: string;
//   children?: ModuleData[];
//   parentId?: number;
//   indeterminate?: boolean;
// }

// interface AddRoleProps {
//   editingRole?: { name: string; modules: number[] };
//   setOpen: (open: boolean) => void;
//   fetchRoles: () => void;
//   open: boolean;
// }

// const AddRole: React.FC<AddRoleProps> = ({
//   editingRole,
//   setOpen,
//   fetchRoles,
//   open,
// }) => {
//   const [selectedModules, setSelectedModules] = useState<number[]>([]);
//   const [modulesData, setModulesData] = useState<ModuleData[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [form] = Form.useForm();
//   const [expandedRows, setExpandedRows] = useState<number[]>([]);

//   useEffect(() => {
//     if (open) {
//       form.resetFields();
//       setSelectedModules([]);
//     }
//   }, [open, form]);

//   useEffect(() => {
//     fetchModules();
//   }, []);

//   // Load initial selected modules if editing an existing role
//   useEffect(() => {
//     if (editingRole?.modules?.length) {
//       setSelectedModules(editingRole.modules);
//     }
//   }, [editingRole]);

//   const fetchModules = async () => {
//     setLoading(true);
//     try {
//       const response = await featuredFetch<ApiResult<ModuleData[]> | null>({
//         input: "modules/parentChild/list",
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });
//       if (response?.status === 1) {
//         setModulesData(response?.payload || []);
//         // If editing, expand relevant rows
//         if (editingRole?.modules?.length) {
//           const modulesToExpand = findModulesToExpand(
//             response?.payload || [],
//             editingRole.modules
//           );
//           setExpandedRows(modulesToExpand);
//         }
//       } else {
//         message.error(response?.message);
//       }
//     } catch (error: any) {
//       if (typeof error === "string") {
//         error
//           .split(",")
//           .map((e: string) => e.trim())
//           .forEach((err: string) => message.error(err));
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Get all child module IDs recursively
//   const getChildModuleIds = (modules: ModuleData[]): number[] => {
//     let childIds: number[] = [];
//     modules.forEach((module) => {
//       childIds.push(module.moduleId);
//       if (module.children && module.children.length > 0) {
//         childIds = [...childIds, ...getChildModuleIds(module.children)];
//       }
//     });
//     return childIds;
//   };

//   // Find parent module IDs based on child selection
//   const findParentModuleIds = (
//     modules: ModuleData[],
//     childId: number,
//     parents: number[] = []
//   ): number[] => {
//     for (const module of modules) {
//       if (module.children && module.children.length > 0) {
//         // Check if the current module has the child directly
//         const hasDirectChild = module.children.some(
//           (child) => child.moduleId === childId
//         );

//         if (hasDirectChild) {
//           return [...parents, module.moduleId];
//         }

//         // Check if any of the children have the target child
//         for (const child of module.children) {
//           const result = findParentModuleIds([child], childId, [
//             ...parents,
//             module.moduleId,
//           ]);
//           if (result.length > 0) {
//             return result;
//           }
//         }
//       }
//     }
//     return [];
//   };

//   // Update module selection states
//   const updateModulePermissions = (
//     modules: ModuleData[],
//     selected: number[]
//   ): ModuleData[] => {
//     return modules.map((module) => {
//       const isSelected = selected.includes(module.moduleId);
//       const childModules = module.children || [];

//       // Check if any children are selected but not all
//       let hasSelectedChildren = false;
//       let allChildrenSelected = childModules.length > 0;

//       const updatedChildren =
//         childModules.length > 0
//           ? updateModulePermissions(childModules, selected)
//           : [];

//       if (childModules.length > 0) {
//         const childIds = getChildModuleIds(childModules);
//         hasSelectedChildren = childIds.some((id) => selected.includes(id));
//         allChildrenSelected = childIds.every((id) => selected.includes(id));
//       }

//       return {
//         ...module,
//         children: updatedChildren,
//         indeterminate:
//           !isSelected && hasSelectedChildren && !allChildrenSelected,
//       };
//     });
//   };

//   // Find rows that should be expanded based on selected modules
//   const findModulesToExpand = (
//     modules: ModuleData[],
//     selectedIds: number[] = selectedModules
//   ): number[] => {
//     let expandedIds: number[] = [];

//     // For each selected ID, find its parent chain
//     selectedIds.forEach((id) => {
//       const parentChain = findParentModuleIds(modules, id);
//       expandedIds = [...expandedIds, ...parentChain];
//     });

//     return [...new Set(expandedIds)];
//   };

//   // Handle expand/collapse of rows
//   const handleExpand = (expanded: boolean, record: ModuleData) => {
//     if (expanded) {
//       setExpandedRows((prev) => [...prev, record.moduleId]);
//     } else {
//       setExpandedRows((prev) => prev.filter((id) => id !== record.moduleId));
//     }
//   };

//   // Handle checkbox selection
//   const handleCheckboxChange = (
//     moduleId: number,
//     isChecked: boolean,
//     currentModule: ModuleData
//   ) => {
//     setSelectedModules((prevSelected) => {
//       let updatedSelected = [...prevSelected];
//       const childIds = currentModule.children
//         ? getChildModuleIds(currentModule.children)
//         : [];

//       if (isChecked) {
//         // Add the current module and all its children
//         updatedSelected = [
//           ...new Set([...updatedSelected, moduleId, ...childIds]),
//         ];
//       } else {
//         // Remove the current module and all its children
//         updatedSelected = updatedSelected.filter(
//           (id) => id !== moduleId && !childIds.includes(id)
//         );
//       }

//       // Update the modules data to reflect the changes in UI
//       const updatedModules = updateModulePermissions(
//         modulesData,
//         updatedSelected
//       );
//       setModulesData(updatedModules);

//       // Update expanded rows to show relevant sections
//       const newExpandedRows = findModulesToExpand(
//         updatedModules,
//         updatedSelected
//       );
//       setExpandedRows(newExpandedRows);

//       return updatedSelected;
//     });
//   };

//   // Handle form submission
//   const handleSubmit = async (values: { name: string }) => {
//     const payload = {
//       roleFullName: values.name,
//       parent: 0,
//       roleName: values.name,
//       moduleId: selectedModules,
//     };

//     try {
//       const response = await featuredFetch<ApiResult<any> | null>({
//         input: "role/add",
//         init: {
//           method: "POST",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//           body: JSON.stringify(payload),
//         },
//       });

//       if (response?.status === 1) {
//         message.success("Role added successfully.");
//         form.setFieldsValue({ name: "" });
//         setSelectedModules([]);
//         fetchRoles();
//         setOpen(false);
//       } else {
//         message.error(response?.message || "Failed to add role.");
//       }
//     }
//      catch (error: any) {
//       if (typeof error === "string") {
//         error
//           .split(",")
//           .map((e: string) => e.trim())
//           .forEach((err: string) => message.error(err));
//       }
//     }
//   };

//   // Table columns configuration
//   const columns = [
//     {
//       title: "Modules",
//       dataIndex: "moduleName",
//       key: "moduleId",
//       render: (_: any, record: ModuleData) => (
        
//         <div
//           style={{ 
//             display: "flex", 
//             alignItems: "center", 
//             gap: "10px",
//             marginLeft: !record.children || record.children.length === 0 ? "62px" : "0px",
//           }}
//           className="font-semibold text-grey-500"
//         >
//           <Checkbox
//             checked={selectedModules.includes(record.moduleId)}
//             indeterminate={record.indeterminate}
//             onChange={(e) =>
//               handleCheckboxChange(record.moduleId, e.target.checked, record)
//             }
//           />
//           <span>{record.moduleName}</span>
//         </div>
//       ),
//     },
//   ];

//   return (
//     <div>
//       <Form
//         form={form}
//         onFinish={handleSubmit}
//         initialValues={{
//           name: editingRole?.name || "",
//         }}
//         layout="vertical"
//       >
//         <Form.Item
//           name="name"
//           label="Role Name"
//           className="font-semibold text-grey-500"
//           rules={[{ required: true, message: "Please input a role name!" }]}
//         >
//           <Input placeholder="Enter role name" className="font-normal" />
//         </Form.Item>

//         <Table
//           columns={columns}
//           dataSource={modulesData}
//           pagination={false}
//           bordered
//           rowKey="moduleId"
//           loading={loading}
//           expandable={{
//             expandRowByClick: true,
//             rowExpandable: (record: any) =>
//               record.children && record.children.length > 0,
//             expandedRowKeys: expandedRows,
//             onExpand: handleExpand,
//             expandIcon: ({ expanded, onExpand, record }) =>
//               record.children && record.children.length > 0 ? (
//                 <span
//                   onClick={(e) => {
//                     e.stopPropagation();
//                     onExpand(record, e);
//                   }}
//                   className="cursor-pointer float-start mr-2"
//                 >
//                   {expanded ? (
//                     <button type="button"
//                       className="text-[10px] !size-4 border-none"
//                       style={{
//                         background: "transparent",
//                         boxShadow: "none",
//                         border: "none",
//                         outline: "none",
//                       }}
//                     >
//                       {" "}
//                       <MinusOutlined />
//                     </button>
//                   ) : (
//                     <button type="button"
//                       className="text-[10px] !size-4 border-none"
//                       style={{
//                         background: "transparent",
//                         boxShadow: "none",
//                         border: "none",
//                         outline: "none",
//                       }}
//                     >
//                       <PlusOutlined />
//                     </button>
//                   )}
//                 </span>
//               ) : null,
//           }}
//         />

//         <div className="flex justify-end gap-2 mt-4">
//           <button
//             type="submit"
//             className="h-10 bg-red-700 text-white hover:bg-red-800 focus:bg-red-800 py-2 px-4 rounded-md font-semibold"
//           >
//             Save
//           </button>
//         </div>
//       </Form>
//     </div>
//   );
// };

// export default AddRole;
