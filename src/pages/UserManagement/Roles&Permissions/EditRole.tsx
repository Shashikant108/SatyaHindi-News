import React, { useState, useEffect } from 'react';
import { Form, Input, Table, Checkbox, message } from 'antd';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';

interface ModuleData {
  moduleId: number;
  moduleName: string;
  isSystem: number;
  children?: ModuleData[];
  permission?: boolean;
}

interface AddRoleProps {
  onSubmit: (values: { name: string; modules: string[] }) => void;
  editData?: {
    roleId: number;
    roleFullName: string;
    modules: string[];
  } | null;
  setOpen: (open: boolean) => void;
  // fetchRoles: () => void;
  fetchRoles: any;
}

const EditRole: React.FC<AddRoleProps> = ({ onSubmit, editData, setOpen, fetchRoles }) => {
  const [form] = Form.useForm();
  const [selectedModules, setSelectedModules] = useState<number[]>([]);
  const [modulesData, setModulesData] = useState<ModuleData[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchModules();
  }, [editData?.roleId]);

  useEffect(()=>{
    fetchDetails()
  }, [editData?.roleId])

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
        console.error("Failed to fetch Roles details or invalid status");
      }
    } catch (error) {
      console.error("Error fetching Roles details:", error);
    }}

  const processModulePermissions = (modules: ModuleData[]): ModuleData[] => {
    return modules.map(module => {
      const hasPermission = module.permission === true || module.isSystem === 1;
      if (hasPermission) {
        setSelectedModules(prev => [...new Set([...prev, module.moduleId])]);
      }
      return {
        ...module,
        permission: hasPermission,
        children: module.children ? processModulePermissions(module.children) : [],
      };
    });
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
        const processedModules = processModulePermissions(modules);
        setModulesData(processedModules);
      } else {
        message.error(response?.message || 'Failed to fetch modules.');
      }
    } catch (error) {
      message.error('Failed to fetch modules. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: { name: string }) => {
    try {
      const payload = {
        roleFullName: values.name,
        parent: 0,
        roleName: values.name,
        moduleId: selectedModules,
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
        onSubmit({ name: values.name, modules: selectedModules.map(String) });
        fetchRoles();
      } else {
        message.error(response?.message || 'Failed to update role.');
      }
    }catch (error: any) {
              error
                .map((e: string) => e.trim())
                .forEach((err: string) => message.error(err));
                console.log(error)
                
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
      setModulesData(prevModules => updateModulePermissions(prevModules, updatedSelected));
      return updatedSelected;
    });
  };

  const updateModulePermissions = (modules: ModuleData[], selectedIds: number[]): ModuleData[] => {
    return modules.map(module => ({
      ...module,
      permission: selectedIds.includes(module.moduleId),
      children: module.children ? updateModulePermissions(module.children, selectedIds) : [],
    }));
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
      title: 'Module',
      dataIndex: 'moduleName',
      key: 'moduleId',
      render: (_: any, record: ModuleData) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} className="font-semibold text-grey-500">
          <Checkbox
            checked={record.permission === true}
            onChange={(e) => handleCheckboxChange(record.moduleId, e.target.checked, record.children)}
          />
          <span>{record.moduleName}</span>
        </div>
      ),
    },
  ];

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
        />

        <div className="flex justify-end gap-2 mt-4">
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

// interface ModuleData {
//   moduleId: string;
//   moduleName: string;
//   children?: ModuleData[];
// }

// interface AddRoleProps {
//   onSubmit: (values: { name: string; modules: string[] }) => void;
//   editData?: {
//     roleId: number; // Added roleId for updating the role
//     roleFullName: string;
//     modules: string[];
//   } | null;
// }

// const EditRole: React.FC<AddRoleProps> = ({ onSubmit, editData }) => {
//   const [form] = Form.useForm();
//   // const [selectedModules, setSelectedModules] = useState<{ [key: string]: boolean }>({});
//   const [selectedModules, setSelectedModules] = useState<number[]>([]);
//   const [modulesData, setModulesData] = useState<ModuleData[]>([]);
//   const [loading, setLoading] = useState(false);

//   // Fetch modules on mount
//   useEffect(() => {
//     fetchModules();
//   }, []);

//   // Set form values and selected modules when editData is available
//   useEffect(() => {
//     if (editData) {
//       form.setFieldsValue({
//         name: editData.roleFullName,
//       });
//     }
//   }, [editData, form]);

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
  
//         // Auto-check modules with at least one permission set to true
//         const initialSelectedModules = modules.reduce((acc, module) => {
//           if (module.isAdd || module.isDelete || module.isEdit || module.isView || module.isSystem) {
//             acc[module.moduleId] = true; // Mark the checkbox as checked
//           }
//           return acc;
//         }, {} as { [key: string]: boolean });
  
//         setModulesData(modules);
//         setSelectedModules(initialSelectedModules);
//       } else {
//         message.error(response?.message || 'Failed to fetch modules.');
//       }
//     } catch (error) {
//       message.error('Failed to fetch modules. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };
  
//   const handleSubmit = async (values: { name: string }) => {
//     const selectedModuleIds = Object.keys(selectedModules).filter((key) => selectedModules[key]);
//     const payload = {
//       roleFullName: values.name,
//       parent: 0,
//       roleName: values.name,
//       moduleId: selectedModuleIds.map(Number),
//     };

//     try {
//       const response = await featuredFetch<ApiResult<any> | null>({
//         input: `role/update?roleId=${editData?.roleId}`, // Added '/' to ensure correct endpoint formatting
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
//         onSubmit({ name: values.name, modules: selectedModuleIds });
//       } else {
//         message.error(response?.message || 'Failed to update role.');
//       }
//     } catch (error) {
//       message.error('Failed to update role. Please try again.');
//     }
//   };



// const handleCheckboxChange = (moduleId: number, isChecked: boolean, childModules?: number[]) => {
//   setSelectedModules((prevSelected) => {
//     if (isChecked) {
//       return [...new Set([...prevSelected, moduleId, ...(childModules || [])])]; 
//     } else {
//       return prevSelected.filter((id) => id !== moduleId && (!childModules || !childModules.includes(id))); 
//     }
//   });
// };



//   const columns = [
//     {
//       title: 'Module',
//       dataIndex: 'moduleName',
//       key: 'moduleId',
//       render: (_: any, record: ModuleData) => {
//         console.log(record.permission, 'fghjk');
  
//         return (
//           <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} className="font-semibold text-grey-500">
//             <Checkbox
//               checked={record.permission === true } // Ensure correct checked state
//               onChange={(e) => handleCheckboxChange(record.moduleId, e.target.checked, record.children?.map((child) => child.moduleId))}
//             />
//             <span>{record.moduleName}</span>
//           </div>
//         );
//       },
//     },
//   ];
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

//         <Table columns={columns} dataSource={modulesData} pagination={false} bordered rowKey="moduleId" loading={loading} />

//         <div className="flex justify-end gap-2 mt-4">
//           <button
//             type="submit"
//             className="h-10 bg-red-700 text-white hover:bg-red-800 focus:bg-red-800 py-2 px-4 rounded-md font-semibold"
//           >
//             Update
//           </button>
//           {/* <Button className="h-10 font-semibold" onClick={() => console.log('Cancel')}>
//             Cancel
//           </Button> */}
//         </div>
//       </Form>
//     </div>
//   );
// };

// export default EditRole;

