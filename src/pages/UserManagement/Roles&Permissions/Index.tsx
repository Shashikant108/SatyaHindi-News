import React, { useEffect, useState } from 'react';
import { Table, Button, Drawer, Input, Space, Menu, Dropdown, Popconfirm, Tooltip } from 'antd';
import { ColumnsType } from 'antd/es/table';
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
  ReloadOutlined,
  EllipsisOutlined,
  FolderViewOutlined,
} from '@ant-design/icons';
import AddRole from './AddRole';
import EditRole from './EditRole';
import RoleName from './RoleName';
import featuredFetch from '../../../utils/featured-fetch';


interface Role {
  roleId: number;
  roleName: string;
  roleFullName: string;
  trashedOn: number;
}

interface ApiResult<T> {
  status: number;
  payload: T;
}


const Index: React.FC = () => {
  // const [roles] = useState<Role[]>([
  //   { id: '1', name: 'Admin', createdAt: '25 Sep 2023, 12:12 pm' },
  //   { id: '2', name: 'Company Owner', createdAt: '27 Sep 2023, 07:40 am' },
  //   { id: '3', name: 'Deal Owner', createdAt: '29 Sep 2023, 08:20 am' },
  //   { id: '4', name: 'Project Manager', createdAt: '25 Sep 2023, 12:12 pm' },
  //   { id: '5', name: 'Client', createdAt: '15 Oct 2023, 06:18 pm' },
  //   { id: '6', name: 'Lead', createdAt: '29 Oct 2023, 03:10 pm' },
  // ]);

  const [Roleslist, setRoleslist] = useState<Role[]>([])
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [drawerContent, setDrawerContent] = useState<'AddRole' | 'EditRole' | 'RoleName' | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  useEffect(() => {
    fetchRoles()
  },[])

  const fetchRoles = async () => {
    try {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySUQiOjEwMDAwMDAsImlhdCI6MTczODI0MzQ5OSwiZXhwIjoxNzQwODM1NDk5fQ.UIw_k_CoxNShKrUXIzdZH_EbcgqiK-Z1wmwqS2JtvjI';

      const response = await featuredFetch<ApiResult<Role[]> | null>({
        input: 'role/list',
        init: {
          method: 'GET',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
          },
        },
      });
      console.log(response)
      if (response && response.status === 1) {
        const ListRole: any = response.payload.map((role) => ({
          roleFullName: role.roleFullName,
          roleId: role.roleId,
          roleName: role.roleName,
          trashedOn: role.trashedOn,
        }));

        setRoleslist(ListRole);
      } else {
        console.error('Failed to fetch users or invalid status');
      }

    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleDelete = async (roleId: number) => {
    try {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySUQiOjEwMDAwMDAsImlhdCI6MTczODI0MzQ5OSwiZXhwIjoxNzQwODM1NDk5fQ.UIw_k_CoxNShKrUXIzdZH_EbcgqiK-Z1wmwqS2JtvjI';
      
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `role/delete/${roleId}`,
        init: {
          method: 'DELETE',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: token ? `Bearer ${token}` : '',
          },
        },
      });

      if (response?.status === 1) {
        
      } else {
        console.error('Failed to delete user:', response?.payload?.message);
      }
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const handleAddNewRole = () => {
    setDrawerContent('AddRole');
    setSelectedRole(null);
    setDrawerVisible(true);
  };

  const handleEditRole = (record: Role) => {
    setDrawerContent('EditRole');
    setSelectedRole(record);
    setDrawerVisible(true);
  };

  const handleViewRole = (record: Role) => {
    setDrawerContent('RoleName');
    setSelectedRole(record);
    setDrawerVisible(true);
  };

  // const handleDeleteRole = (id: string) => {
  //   setRoles((prevRoles) => prevRoles.filter((role) => role.id !== id));
  // };

  const columns: ColumnsType<Role> = [
    { title: <span className="font-semibold text-grey-500 ">Role Name</span>, dataIndex: 'roleFullName', key: 'roleFullName' },
    { title: <span className="font-semibold text-grey-500">Created</span>, dataIndex: 'createdAt', key: 'createdAt' },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      render: (_, record) => {
        const menu = (
          <Menu>
            <Menu.Item
              key="edit"
              icon={<EditOutlined />}
              onClick={() => handleEditRole(record)}
            >
              Edit
            </Menu.Item>
            {/* <Menu.Item
              key="delete"
              icon={<DeleteOutlined />}
              danger
              onClick={() => handleDeleteRole(record.id)}
            >
              Delete
            </Menu.Item> */}
            {/* <Tooltip title="Delete">
            <Popconfirm
              title="Are you sure you want to delete this blog?"
              onConfirm={() => handleDelete(record.id)}
              okText="Yes"
              cancelText="No"
            >
              <Button
                type="link"
                icon={<DeleteOutlined />}
                style={{ color: '#FF4D4F' }}
              />
            </Popconfirm>
          </Tooltip> */}

            <Tooltip title="Delete">
              <Popconfirm
                title="Are you sure you want to delete this role?"
                onConfirm={() => handleDelete(record.roleId)}
                okText="Yes"
                cancelText="No"
              >
                <Button
                  type="link"
                  icon={<DeleteOutlined />}
                  style={{ color: '#FF4D4F' }}
                >
                  Delete
                </Button>
              </Popconfirm>
            </Tooltip>

            <Menu.Item
              key="module"
              icon={<FolderViewOutlined />}
              onClick={() => handleViewRole(record)}
            >
              View
            </Menu.Item>
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={['click']} placement="bottomLeft">
            <Button
              type="text"
              icon={<EllipsisOutlined rotate={90} />}
              className="bg-gray-100 hover:bg-gray-200"
            />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-bold">
          Roles{' '}
          <span className="bg-purple-200 text-purple-600 px-2 py-1 rounded-full text-sm">{Roleslist.length}</span>
        </h1>
        <div className="flex items-center gap-2">
          <button className="p-2 bg-white rounded hover:bg-gray-200">
            <ReloadOutlined />
          </button>
        </div>
      </div>
      <div className="bg-white rounded-md">
        <div className="flex justify-between items-center p-5">
          {/* Search */}
          <Space>
            <Input
              placeholder="Search Role"
              prefix={<SearchOutlined />}
              className="w-[350px] h-10"
            />
          </Space>

          {/* Actions */}
          <Space>
            <button
              className="h-10 btn px-4 py-2 rounded-md bg-green-500 text-white font-semibold"
              onClick={handleAddNewRole}
            >
              <PlusOutlined /> Add New Role
            </button>
          </Space>
        </div>

        <Table columns={columns} dataSource={Roleslist} rowKey="id" className='px-4' />

        <Drawer
          // title={
          //   drawerContent === 'AddRole'
          //     ? 'Add Role'
          //     : drawerContent === 'EditRole'
          //       ? 'Edit Role'
          //       : 'View Role'
          // }
          visible={drawerVisible}
          onClose={() => setDrawerVisible(false)}
          width={720}
          bodyStyle={{ paddingBottom: 80 }}
          maskClosable={false}
        >
          {drawerContent === 'AddRole' && <AddRole onSubmit={() => { }} />}
          {drawerContent === 'EditRole' && <EditRole onSubmit={() => { }} />}
          {drawerContent === 'RoleName' && selectedRole && <RoleName />}
          {/* {drawerContent === 'RoleName' && selectedRole && <RoleName roleId={selectedRole.roleId} />} */}
        </Drawer>
      </div>
    </div>
  );
};

export default Index;
