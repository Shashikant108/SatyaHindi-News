import React, { useState, useEffect } from 'react';
import { Form, Input, Table, Checkbox, message, Button } from 'antd';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { MinusOutlined, PlusOutlined } from '@ant-design/icons';

interface AddRoleProps {
  // onSubmit: (values: { name: string; modules: string[] }) => void;
  editingRole?: { name: string; modules: string[] };
  setOpen: (open: boolean) => void;
  fetchRoles: any
}

const AddRole: React.FC<AddRoleProps> = ({ editingRole, setOpen, fetchRoles}) => {
  const [selectedModules, setSelectedModules] = useState<{ [key: string]: boolean }>({});
  const [modulesData, setModulesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchModules();
  }, []);

  const fetchModules = async () => {
    setLoading(true);
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: 'modules/parentChild/list',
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
        setModulesData(response?.payload || []);
      } else {
        message.error(response?.message || "Failed to fetch modules.");
      }
    } catch (error:any) {
       error
              ?.split(",")
              .map((e: string) => e.trim())
              .forEach((err: string) => message.error(err));
              console.log(error)
    } finally {
      setLoading(false);
    }
  };

  // Recursive function to get all child module IDs
  const getAllChildrenIds = (moduleData: any[]): string[] => {
    let childrenIds: string[] = [];
    moduleData.forEach(module => {
      childrenIds.push(module.moduleId);
      if (module.children && module.children.length > 0) {
        childrenIds = [...childrenIds, ...getAllChildrenIds(module.children)];
      }
    });
    return childrenIds;
  };

  const handleCheckboxChange = (moduleId: string, checked: boolean, currentModule: any) => {
    setSelectedModules(prev => {
      const updatedModules = { ...prev };
      
      // Update the current module
      updatedModules[moduleId] = checked;

      // Recursively update all children
      if (currentModule.children && currentModule.children.length > 0) {
        const allChildrenIds = getAllChildrenIds(currentModule.children);
        allChildrenIds.forEach(childId => {
          updatedModules[childId] = checked;
        });
      }

      return updatedModules;
    });
  };

  const handleSubmit = async (values: { name: string }) => {
    const selectedModuleIds = Object.keys(selectedModules).filter((key) => selectedModules[key]);
    const payload = {
      roleFullName: values.name,
      parent: 0,
      roleName: values.name,
      moduleId: selectedModuleIds.map(Number),
    };

    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: 'role/add',
        init: {
          method: 'POST',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
          body: JSON.stringify(payload),
        },
      });
      
      if (response?.status === 1) {
        message.success("Role added successfully.");
        // form.resetFields(); 
        form.setFieldsValue({ name: '' });
        setSelectedModules({}); // Clear selected modules
        fetchRoles(); // Refresh roles list
        setOpen(false);
       
       
        // onSubmit({ name: values.name, modules: selectedModuleIds });
      } else {
        message.error(response?.message || "Failed to add role.");
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
      console.log(error);
    }
  };

  const columns = [
    {
      title: 'Module',
      dataIndex: 'moduleName',
      key: 'moduleId',
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} className='font-semibold text-grey-500'>
          <Checkbox
            checked={selectedModules[record.moduleId] || false}
            onChange={(e) => handleCheckboxChange(record.moduleId, e.target.checked, record)}
          />
          <span>{record.moduleName}</span>
        </div>
      ),
    },
  ];

  return (
    <div>
      <Form form={form} onFinish={handleSubmit}
        initialValues={{
          name: editingRole?.name || '',
          modules: editingRole?.modules || [],
        }}
        layout="vertical"
      >
        <Form.Item
          name="name"
          label="Role Name"
          className='font-semibold text-grey-500'
          rules={[{ required: true, message: 'Please input a role name!' }]}
        >
          <Input placeholder="Enter role name" className='font-normal'/>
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
            rowExpandable: (record) => record.children && record.children.length > 0,
            expandIcon: ({ expanded, onExpand, record }) =>
              record.children && record.children.length > 0 ? (
                <span   onClick={(e) => {
                  e.stopPropagation(); // Prevent row click from triggering expand
                  onExpand(record, e);
                }} className='cursor-pointer float-start mr-2'>
                  {expanded ?  <Button icon={<MinusOutlined />}  className='text-[10px] !size-4'/> : <Button icon={<PlusOutlined  />} className='text-[10px] !size-4' />}
                </span>
              ) : null, // Hide expand button if no children
          }}
        />

        <div className="flex justify-end gap-2 mt-4">
          <button
            type="submit"
            className="h-10 bg-red-700 text-white hover:bg-red-800 focus:bg-red-800 py-2 px-4 rounded-md font-semibold"
          >
            Save
          </button>
        </div>
      </Form>
    </div>
  );
};

export default AddRole;


// import React, { useState } from 'react';
// import { Form, Input, Button, Table, Checkbox } from 'antd';

// interface AddRoleProps {
//   onSubmit: (values: { name: string; modules: string[] }) => void;
//   editingRole?: { name: string; modules: string[] };
// }

// const AddRole: React.FC<AddRoleProps> = ({ onSubmit, editingRole }) => {
//   const [selectedModules, setSelectedModules] = useState<{ [key: string]: boolean }>({});

//   const handleCheckboxChange = (key: string, checked: boolean, childrenKeys?: string[]) => {
//     setSelectedModules((prev) => {
//       const updatedModules = { ...prev, [key]: checked };

//       // If the module has children, toggle their selection as well
//       if (childrenKeys && childrenKeys.length > 0) {
//         childrenKeys.forEach((childKey) => {
//           updatedModules[childKey] = checked;
//         });
//       }

//       return updatedModules;
//     });
//   };

//   const columns = [
//     {
//       title: 'Module',
//       dataIndex: 'name',
//       key: 'name',
//       render: (_: any, record: any) => (
//         <div style={{ display: 'flex', alignItems: 'center', gap: '10px'  }}  className='font-semibold text-grey-500'>
//           <Checkbox
//             checked={selectedModules[record.key] || false}
//             onChange={(e) =>
//               handleCheckboxChange(
//                 record.key,
//                 e.target.checked,
//                 record.children?.map((child: any) => child.key)
//               )
//             }
//           />
//           <span>{record.name}</span>
//         </div>
//       ),
//     },
//   ];

//   // Sample data for the table
//   const data = [
//     {
//       key: '1',
//       name: 'Website Content',
//       children: [
//         {
//           key: '1-1',
//           name: 'Dashboard',
//         },
//         {
//           key: '1-2',
//           name: 'Roles',
//         },
//         {
//           key: '1-3',
//           name: 'Pages',
//         },
//       ],
//     },
//     {
//       key: '2',
//       name: 'User Management',
//       children: [
//         {
//           key: '2-1',
//           name: 'Add User',
//         },
//         {
//           key: '2-2',
//           name: 'Manage Users',
//         },
//       ],
//     },
//   ];

//   return (
//     <div>
//       <Form
//         onFinish={() =>
//           onSubmit({
//             name: editingRole?.name || '',
//             modules: Object.keys(selectedModules).filter((key) => selectedModules[key]),
//           })
//         }
//         initialValues={{
//           name: editingRole?.name || '',
//           modules: editingRole?.modules || [],
//         }}
//         layout="vertical"
//       >
//         {/* Role Name Input */}
//         <Form.Item
//           name="name"
//           label="Role Name"
//           className='font-semibold text-grey-500'
//           rules={[{ required: true, message: 'Please input a role name!' }]}
//         >
//           <Input placeholder="Enter role name" className='font-normal'/>
//         </Form.Item>

//         {/* Permissions Table */}
//         <Table
//           columns={columns}
//           dataSource={data}
//           pagination={false}
//           bordered
//           rowKey="key"
//         />

//         {/* Submit and Cancel Buttons */}
//         <div className="flex justify-end gap-2 mt-4">
//           <button
//             type="submit"
//             className="h-10 bg-red-700 text-white hover:bg-red-800 focus:bg-red-800 py-2 px-4 rounded-md font-semibold"
//           >
//             Save
//           </button>
//           <Button className="h-10 font-semibold" onClick={() => console.log('Cancel')} >
//             Cancel
//           </Button>
//         </div>
//       </Form>
//     </div>
//   );
// };

// export default AddRole;
