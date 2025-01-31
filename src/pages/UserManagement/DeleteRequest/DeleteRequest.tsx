import React, { useState } from 'react';
import { Table, Input, Space } from 'antd';
import { SearchOutlined,  } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

interface Role {
  id: string;
  name: string;
  createdAt: string;
}

const DeleteRequest: React.FC = () => {
  const [roles, setRoles] = useState<Role[]>([
    { id: '1', name: 'Admin', createdAt: '25 Sep 2023, 12:12 pm' },
    { id: '2', name: 'Company Owner', createdAt: '27 Sep 2023, 07:40 am' },
    { id: '3', name: 'Deal Owner', createdAt: '29 Sep 2023, 08:20 am' },
    { id: '4', name: 'Project Manager', createdAt: '25 Sep 2023, 12:12 pm' },
    { id: '5', name: 'Client', createdAt: '15 Oct 2023, 06:18 pm' },
    { id: '6', name: 'Lead', createdAt: '29 Oct 2023, 03:10 pm' },
  ]);

  // Function to handle adding a new role
  const handleAddNewRole = () => {
    const newRole: Role = {
      id: (roles.length + 1).toString(),
      name: `New Role ${roles.length + 1}`,
      createdAt: new Date().toLocaleString(),
    };
    setRoles([...roles, newRole]);
  };

console.log(handleAddNewRole)

  const columns: ColumnsType<Role> = [
    { title: <span className="font-semibold text-grey-500 ">Module Name</span>, dataIndex: 'name', key: 'name' },
    { title: <span className="font-semibold text-grey-500">Created</span>, dataIndex: 'createdAt', key: 'createdAt' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-bold">
          Module{' '}
          <span className="bg-purple-200 text-purple-600 px-2 py-1 rounded-full text-sm">{roles.length}</span>
        </h1>
      </div>
      <div className="bg-white rounded-md">
        <div className="flex justify-between items-center p-5">
          {/* Search */}
          <Space>
            <Input
              placeholder="Search here"
              prefix={<SearchOutlined />}
              className="w-[350px] h-10"
            />
          </Space>

          {/* Actions */}
         
        </div>

        <Table columns={columns} dataSource={roles} rowKey="id" className="px-4" />
      </div>
    </div>
  );
};

export default DeleteRequest;
