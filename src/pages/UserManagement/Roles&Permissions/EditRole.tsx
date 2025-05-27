
import React, { useState, useEffect } from 'react';
import { Form, Input, Table, Checkbox, message } from 'antd';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { MinusOutlined, PlusOutlined } from '@ant-design/icons';

interface ModuleData {
  moduleId: number;
  moduleName: string;
  isSystem: number;
  parentId?: number;
  children?: ModuleData[];
  permission?: boolean;
  indeterminate?: boolean;
}

interface AddRoleProps {
  onSubmit: (values: { name: string; modules: string[] }) => void;
  editData?: {
    roleId: number;
    roleFullName: string;
    modules: string[];
  } | null;
  setOpen: (open: boolean) => void;
  fetchRoles: any;
}

const EditRole: React.FC<AddRoleProps> = ({ onSubmit, editData, setOpen, fetchRoles }) => {
  const [form] = Form.useForm();
  const [selectedModules, setSelectedModules] = useState<number[]>([]);
  const [modulesData, setModulesData] = useState<ModuleData[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedRows, setExpandedRows] = useState<number[]>([]);
  const [moduleHierarchy, setModuleHierarchy] = useState<Record<number, number[]>>({});

  useEffect(() => {
    if (editData?.roleId) {
      fetchModules();
    }
  }, [editData?.roleId]);

  useEffect(() => {
    if (editData?.roleId) {
      fetchDetails();
    }
  }, [editData?.roleId]);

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

  const fetchDetails = async () => {
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `role/details-list?roleId=${editData?.roleId}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1 && Array.isArray(response.payload) && response.payload.length > 0) {
        const data = response.payload[0]; 
        form.setFieldsValue({
          name: data.roleFullName,
        });
      } else {
        message.error("Failed to fetch Roles details or invalid status",2);
      }
    }
    catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
  };

  const findModulesToExpand = (modules: ModuleData[]): number[] => {
    let expandIds: number[] = [];
    
    modules.forEach(module => {
      if (module.children && module.children.length > 0) {
        const anyChildSelected = module.children.some(child => 
          child.permission === true || 
          (child.children && child.children.some(grandchild => grandchild.permission === true))
        );
        
        if (anyChildSelected) {
          expandIds.push(module.moduleId);
        }
        
        expandIds = [...expandIds, ...findModulesToExpand(module.children)];
      }
    });
    
    return expandIds;
  };

  const fetchModules = async () => {
    setLoading(true);
    try {
      const response = await featuredFetch<ApiResult<ModuleData[]> | null>({
        input: `modules/parentChild/list?roleIds[]=${editData?.roleId}`,
        init: {
          method: 'GET',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
        },
      });

      if (response?.status === 1) {
        const modules = response.payload || [];
        const selectedIds: number[] = [];
        
        // Build module hierarchy map first
        const hierarchy = buildModuleHierarchy(modules);
        setModuleHierarchy(hierarchy);
        
        const processedModules = processModulePermissions(modules, selectedIds);
        setSelectedModules(selectedIds);
        
        const updatedModules = updateModulePermissions(processedModules, selectedIds);
        setModulesData(updatedModules);
        
        const modulesToExpand = findModulesToExpand(updatedModules);
        setExpandedRows(modulesToExpand);
      } else {
        message.error(response?.message);
      }
    } 
    catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
    finally {
      setLoading(false);
    }
  };

  const processModulePermissions = (modules: ModuleData[], selectedIds: number[]): ModuleData[] => {
    return modules.map(module => {
      const hasPermission = module.permission === true || module.isSystem === 1;
      
      if (hasPermission) {
        selectedIds.push(module.moduleId);
      }
      
      return {
        ...module,
        permission: hasPermission,
        children: module.children ? processModulePermissions(module.children, selectedIds) : [],
      };
    });
  };

  const handleSubmit = async (values: { name: string }) => {
    try {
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

      const response = await featuredFetch<ApiResult<any> | null>({
        input: `role/update?roleId=${editData?.roleId}`,
        init: {
          method: 'PUT',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
          body: JSON.stringify(payload),
        },
      });

      if (response?.status === 1) {
        message.success('Role updated successfully.');
        setOpen(false);
        onSubmit({ name: values.name, modules: Array.from(allModulesToSave).map(String) });
        fetchRoles();
      } else {
        message.error(response?.message || 'Failed to update role',2);
      }
    } catch (error: any) {
      if (Array.isArray(error)) {
        error
          .map((e: string) => e.trim())
          .forEach((err: string) => message.error(err));
      } else {
        message.error('An error occurred while updating the role',2);
      }
    }
  };

  const handleCheckboxChange = (moduleId: number, isChecked: boolean, childModules?: ModuleData[]) => {
    setSelectedModules(prevSelected => {
      const childIds = getChildModuleIds(childModules || []);
      let updatedSelected;
  
      if (isChecked) {
        updatedSelected = [...new Set([...prevSelected, moduleId, ...childIds])];
      } else {
        updatedSelected = prevSelected.filter(id => id !== moduleId && !childIds.includes(id));
      }
  
      const updatedModules = updateModulePermissions(modulesData, updatedSelected);
      setModulesData(updatedModules);
      
      const newExpandedRows = findModulesToExpand(updatedModules);
      setExpandedRows(newExpandedRows);
      
      return updatedSelected;
    });
  };
  
  // ... rest of the component code remains the same ...
  const updateModulePermissions = (modules: ModuleData[], selectedIds: number[]): ModuleData[] => {
    return modules.map(module => {
      const isSelected = selectedIds.includes(module.moduleId);
      
      let childrenModules: ModuleData[] = [];
      if (module.children && module.children.length > 0) {
        childrenModules = updateModulePermissions(module.children, selectedIds);
      }
      
      // Check if any direct children are selected
      const childSelectedIds = childrenModules.map(child => child.moduleId);
      const isAnyChildSelected = childrenModules.length > 0 && childrenModules.some(child => 
        selectedIds.includes(child.moduleId) || child.indeterminate
      );
      const areAllChildrenSelected = childrenModules.length > 0 && childSelectedIds.every(id => 
        selectedIds.includes(id)
      );
  
      return {
        ...module,
        permission: isSelected,
        indeterminate: childrenModules.length > 0 && isAnyChildSelected && !areAllChildrenSelected,
        children: childrenModules,
      };
    });
  };
  
  const getChildModuleIds = (modules: ModuleData[]): number[] => {
    return modules.reduce((acc: number[], module) => {
      acc.push(module.moduleId);
      if (module.children && module.children.length > 0) {
        acc.push(...getChildModuleIds(module.children));
      }
      return acc;
    }, []);
  };

  const columns = [
    {
      title: 'Modules',
      dataIndex: 'moduleName',
      key: 'moduleId',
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
            checked={record.permission === true}
            indeterminate={record.indeterminate} 
            onChange={(e) => handleCheckboxChange(record.moduleId, e.target.checked, record.children)}
            className=''
          />
          <span>{record.moduleName}</span>
        </div>
      ),
    },
  ];

  // Handle expand/collapse toggle
  const handleExpand = (expanded: boolean, record: ModuleData) => {
    setExpandedRows(prev => 
      expanded 
        ? [...prev, record.moduleId]
        : prev.filter(id => id !== record.moduleId)
    );
  };

  return (
    <div>
      <Form form={form} onFinish={handleSubmit} layout="vertical">
        <Form.Item
          name="name"
          label="Role Name"
          className="font-semibold text-grey-500"
          rules={[{ required: true, message: 'Please input a role name!' }]}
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

        <div className="flex justify-start gap-2 mt-4">
          <button
            type="submit"
            className="h-10 bg-red-700 text-white hover:bg-red-800 focus:bg-red-800 py-2 px-4 rounded-md font-semibold"
          >
            Update
          </button>
        </div>
      </Form>
    </div>
  );
};


export default EditRole;

// import React, { useState, useEffect } from 'react';
// import { Form, Input, Table, Checkbox, message } from 'antd';
// import featuredFetch from '../../../utils/featured-fetch';
// import { ApiResult } from '../../../utils/api-common';
// import { MinusOutlined, PlusOutlined } from '@ant-design/icons';

// interface ModuleData {
//   moduleId: number;
//   moduleName: string;
//   isSystem: number;
//   children?: ModuleData[];
//   permission?: boolean;
//   indeterminate?: boolean;
// }

// interface AddRoleProps {
//   onSubmit: (values: { name: string; modules: string[] }) => void;
//   editData?: {
//     roleId: number;
//     roleFullName: string;
//     modules: string[];
//   } | null;
//   setOpen: (open: boolean) => void;
//   fetchRoles: any;
// }

// const EditRole: React.FC<AddRoleProps> = ({ onSubmit, editData, setOpen, fetchRoles }) => {
//   const [form] = Form.useForm();
//   const [selectedModules, setSelectedModules] = useState<number[]>([]);
//   const [modulesData, setModulesData] = useState<ModuleData[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [expandedRows, setExpandedRows] = useState<number[]>([]);

//   useEffect(() => {
//     if (editData?.roleId) {
//       fetchModules();
//     }
//   }, [editData?.roleId]);

//   useEffect(() => {
//     if (editData?.roleId) {
//       fetchDetails();
//     }
//   }, [editData?.roleId]);

//   const fetchDetails = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<any> | null>({
//         input: `role/details-list?roleId=${editData?.roleId}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       if (response && response.status === 1 && Array.isArray(response.payload) && response.payload.length > 0) {
//         const data = response.payload[0]; 
//         form.setFieldsValue({
//           name: data.roleFullName,
//         });
//       } else {
//         message.error("Failed to fetch Roles details or invalid status",2);
//       }
//     }
//       catch (error: any) {
//         error
//           ?.split(",")
//           .map((e: string) => e.trim())
//           .forEach((err: string) => message.error(err, 2));
//       }
//   };

//   // Find all modules that should be expanded (have selected children)
//   const findModulesToExpand = (modules: ModuleData[]): number[] => {
//     let expandIds: number[] = [];
    
//     modules.forEach(module => {
//       if (module.children && module.children.length > 0) {
//         // Check if any child is selected or has permission
//         const anyChildSelected = module.children.some(child => 
//           child.permission === true || 
//           (child.children && child.children.some(grandchild => grandchild.permission === true))
//         );
        
//         if (anyChildSelected) {
//           expandIds.push(module.moduleId);
//         }
        
//         // Recursively check for children to expand
//         expandIds = [...expandIds, ...findModulesToExpand(module.children)];
//       }
//     });
    
//     return expandIds;
//   };

//   const fetchModules = async () => {
//     setLoading(true);
//     try {
//       const response = await featuredFetch<ApiResult<ModuleData[]> | null>({
//         input: `modules/parentChild/list?roleIds[]=${editData?.roleId}`,
//         init: {
//           method: 'GET',
//           headers: {
//             source: 'web-admin',
//             'Content-Type': 'application/json',
//             Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
//           },
//         },
//       });

//       if (response?.status === 1) {
//         const modules = response.payload || [];
//         const selectedIds: number[] = [];
        
//         const processedModules = processModulePermissions(modules, selectedIds);
        
//         // Set the selected modules
//         setSelectedModules(selectedIds);
        
//         // Update the modules data with proper indeterminate states
//         const updatedModules = updateModulePermissions(processedModules, selectedIds);
//         setModulesData(updatedModules);
        
//         // Set expanded rows
//         const modulesToExpand = findModulesToExpand(updatedModules);
//         setExpandedRows(modulesToExpand);
//       } else {
//         message.error(response?.message);
//       }
//     } 
//     catch (error: any) {
//       error
//         ?.split(",")
//         .map((e: string) => e.trim())
//         .forEach((err: string) => message.error(err, 2));
//     }
//     finally {
//       setLoading(false);
//     }
//   };

//   // Process initial permission states and collect selected module IDs
//   const processModulePermissions = (modules: ModuleData[], selectedIds: number[]): ModuleData[] => {
//     return modules.map(module => {
//       const hasPermission = module.permission === true || module.isSystem === 1;
      
//       if (hasPermission) {
//         selectedIds.push(module.moduleId);
//       }
      
//       return {
//         ...module,
//         permission: hasPermission,
//         children: module.children ? processModulePermissions(module.children, selectedIds) : [],
//       };
//     });
//   };

//   const handleSubmit = async (values: { name: string }) => {
//     try {
//       const payload = {
//         roleFullName: values.name,
//         parent: 0,
//         roleName: values.name,
//         moduleId: selectedModules,
//       };

//       const response = await featuredFetch<ApiResult<any> | null>({
//         input: `role/update?roleId=${editData?.roleId}`,
//         init: {
//           method: 'PUT',
//           headers: {
//             source: 'web-admin',
//             'Content-Type': 'application/json',
//             Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
//           },
//           body: JSON.stringify(payload),
//         },
//       });

//       if (response?.status === 1) {
//         message.success('Role updated successfully.');
//         setOpen(false);
//         onSubmit({ name: values.name, modules: selectedModules.map(String) });
//         fetchRoles();
//       } else {
//         message.error(response?.message || 'Failed to update role',2);
//       }
//     } catch (error: any) {
//       if (Array.isArray(error)) {
//         error
//           .map((e: string) => e.trim())
//           .forEach((err: string) => message.error(err));
//       } else {
//         message.error('An error occurred while updating the role',2);
//       }
//     }
//   };

//   const handleCheckboxChange = (moduleId: number, isChecked: boolean, childModules?: ModuleData[]) => {
//     setSelectedModules(prevSelected => {
//       const childIds = getChildModuleIds(childModules || []);
//       let updatedSelected;
  
//       if (isChecked) {
//         updatedSelected = [...new Set([...prevSelected, moduleId, ...childIds])];
//       } else {
//         updatedSelected = prevSelected.filter(id => id !== moduleId && !childIds.includes(id));
//       }
  
//       const updatedModules = updateModulePermissions(modulesData, updatedSelected);
//       setModulesData(updatedModules);
      
//       // Update expanded rows after selection changes
//       const newExpandedRows = findModulesToExpand(updatedModules);
//       setExpandedRows(newExpandedRows);
      
//       return updatedSelected;
//     });
//   };
  
//   const updateModulePermissions = (modules: ModuleData[], selectedIds: number[]): ModuleData[] => {
//     return modules.map(module => {
//       const isSelected = selectedIds.includes(module.moduleId);
      
//       let childrenModules: ModuleData[] = [];
//       if (module.children && module.children.length > 0) {
//         childrenModules = updateModulePermissions(module.children, selectedIds);
//       }
      
//       // Check if any direct children are selected
//       const childSelectedIds = childrenModules.map(child => child.moduleId);
//       const isAnyChildSelected = childrenModules.length > 0 && childrenModules.some(child => 
//         selectedIds.includes(child.moduleId) || child.indeterminate
//       );
//       const areAllChildrenSelected = childrenModules.length > 0 && childSelectedIds.every(id => 
//         selectedIds.includes(id)
//       );
  
//       return {
//         ...module,
//         permission: isSelected,
//         indeterminate: childrenModules.length > 0 && isAnyChildSelected && !areAllChildrenSelected,
//         children: childrenModules,
//       };
//     });
//   };
  
//   const getChildModuleIds = (modules: ModuleData[]): number[] => {
//     return modules.reduce((acc: number[], module) => {
//       acc.push(module.moduleId);
//       if (module.children && module.children.length > 0) {
//         acc.push(...getChildModuleIds(module.children));
//       }
//       return acc;
//     }, []);
//   };

//   const columns = [
//     {
//       title: 'Modules',
//       dataIndex: 'moduleName',
//       key: 'moduleId',
//       render: (_: any, record: ModuleData) => (
//         <div
//         style={{ 
//           display: "flex", 
//           alignItems: "center", 
//           gap: "10px",
//           marginLeft: !record.children || record.children.length === 0 ? "62px" : "0px",
//         }}
//         className="font-semibold text-grey-500"
//       >
//           <Checkbox
//             checked={record.permission === true}
//             indeterminate={record.indeterminate} 
//             onChange={(e) => handleCheckboxChange(record.moduleId, e.target.checked, record.children)}
//             className=''
//           />
//           <span>{record.moduleName}</span>
//         </div>
//       ),
//     },
//   ];

//   // Handle expand/collapse toggle
//   const handleExpand = (expanded: boolean, record: ModuleData) => {
//     setExpandedRows(prev => 
//       expanded 
//         ? [...prev, record.moduleId]
//         : prev.filter(id => id !== record.moduleId)
//     );
//   };

//   return (
//     <div>
//       <Form form={form} onFinish={handleSubmit} layout="vertical">
//         <Form.Item
//           name="name"
//           label="Role Name"
//           className="font-semibold text-grey-500"
//           rules={[{ required: true, message: 'Please input a role name!' }]}
//         >
//           <Input placeholder="Enter role name" className="font-normal" />
//         </Form.Item>
//            <Table
//                   columns={columns}
//                   dataSource={modulesData}
//                   pagination={false}
//                   bordered
//                   rowKey="moduleId"
//                   loading={loading}
//                   expandable={{
//                     expandRowByClick: true,
//                     rowExpandable: (record: any) =>
//                       record.children && record.children.length > 0,
//                     expandedRowKeys: expandedRows,
//                     onExpand: handleExpand,
//                     expandIcon: ({ expanded, onExpand, record }) =>
//                       record.children && record.children.length > 0 ? (
//                         <span
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             onExpand(record, e);
//                           }}
//                           className="cursor-pointer float-start mr-2"
//                         >
//                           {expanded ? (
//                             <button type="button"
//                               className="text-[10px] !size-4 border-none"
//                               style={{
//                                 background: "transparent",
//                                 boxShadow: "none",
//                                 border: "none",
//                                 outline: "none",
//                               }}
//                             >
                            
//                               <MinusOutlined />
//                             </button>
//                           ) : (
//                             <button type="button"
//                               className="text-[10px] !size-4 border-none"
//                               style={{
//                                 background: "transparent",
//                                 boxShadow: "none",
//                                 border: "none",
//                                 outline: "none",
//                               }}
//                             >
//                               <PlusOutlined />
//                             </button>
//                           )}
//                         </span>
//                       ) : null,
//                   }}
//                 />

//         <div className="flex justify-end gap-2 mt-4">
//           <button
//             type="submit"
//             className="h-10 bg-red-700 text-white hover:bg-red-800 focus:bg-red-800 py-2 px-4 rounded-md font-semibold"
//           >
//             Update
//           </button>
//         </div>
//       </Form>
//     </div>
//   );
// };

// export default EditRole;

