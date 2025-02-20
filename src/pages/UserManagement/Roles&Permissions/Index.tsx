import React, { useEffect, useState } from 'react';
import { Table, Button, Drawer, Input, Space, Menu, Dropdown, Popconfirm, Tooltip } from 'antd';
import { ColumnsType } from 'antd/es/table';
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
  EllipsisOutlined,
  FolderViewOutlined,
} from '@ant-design/icons';
import AddRole from './AddRole';
import EditRole from './EditRole';
import RoleName from './RoleName';
import featuredFetch from '../../../utils/featured-fetch';
import { parseAsInteger, parseAsString, useQueryState } from 'nuqs';
import { createQueryString } from '../../../utils/helpers';
import Permissiondenied from '../../notFound/Permissiondenied';


interface Role {
  roleId: number; 
  roleFullName: string;
  modules: string[];
  createdOn: number;
  // trashedOn: number;
}

interface ApiResult<T> {
  status: number;
  payload: T;
}


const Index: React.FC = () => {
  const [Roleslist, setRoleslist] = useState<Role[]>([])
  const [drawerVisible, setDrawerVisible] = useState(false);
  console.log(drawerVisible)
  const [drawerContent, setDrawerContent] = useState<'AddRole' | 'EditRole' | 'RoleName' | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [open, setOpen] = useState(false)
  const [pageSize, setPageSize] = useQueryState('pageSize', parseAsInteger.withDefault(50));
  const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));
  const [searchTerm, setSearchTerm] = useQueryState('search', parseAsString.withDefault(''));
   const [totalRecords, setTotalRecords] = useState(0);

   const storedPermissions = JSON.parse(localStorage.getItem("Module") || "[]");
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

  useEffect(() => {
    fetchRoles()
  }, [searchTerm, page, pageSize])


  const fetchRoles = async () => {
     const query = createQueryString({
          page: page,
          recPerPage: pageSize,
          searchKey: searchTerm,
        });
    try {
      const response = await featuredFetch<ApiResult<{
        paginationInfo: any;data:Role[]
}> | null>({
        input: `role/list?${query}`,
        // input: searchTerm ? `role/list?searchKey=${searchTerm}` : `role/list`,
        init: {
          method: 'GET',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
        },
      });
      if (response && response.status === 1) {
        const ListRole: any = response.payload.data.map((role:any) => ({
          roleFullName: role.roleFullName,
          roleId: role.roleId,
          createdOn: new Date(role.createdOn * 1000).toLocaleDateString() || '-',
        
        }));

        setRoleslist(ListRole);
        setTotalRecords(response.payload.paginationInfo.total);
      } else {
        console.error('Failed to fetch users or invalid status');
      }

    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleDelete = async (roleId: number) => {
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `role/delete/${roleId}`,
        init: {
          method: 'DELETE',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
        },
      });

      if (response?.status === 1) {
        fetchRoles();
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
    setOpen(true)
  };

  const handleEditRole = (record: Role) => {
    setDrawerContent('EditRole');
    setSelectedRole(record);
    setDrawerVisible(true);
    setOpen(true)
  };

  const handleViewRole = (record: Role) => {
    setDrawerContent('RoleName');
    setSelectedRole(record);
    setOpen(true); 
  };

 
  const columns: ColumnsType<Role> = [
    {
      title: 'S.No.',
      dataIndex: 'key',
      key: 'key',
      width: 60,
      render: (_: any, __: Role, index: number) => {
        return (page - 1) * pageSize + index + 1; 
    }},

    // { title: <span className="font-semibold text-grey-500 ">Role Name</span>, dataIndex: 'roleFullName', key: 'roleFullName' },
    {
      title: "Role Name",
      dataIndex: "roleFullName",
      key: "roleFullName",
      // width: 200,
      render: (_, record) => (
        <div>
          <div className="text-gray-600 font-semibold">{record.roleFullName}</div>
          {/* <div className="font-semibold">{record.name}</div> English Name */}
        </div>
      ),
    },
    { title: <span className="font-semibold text-grey-500">Created</span>, dataIndex: 'createdOn', key: 'createdOn' },
    {
      title: 'Action',
      key: 'action',
      width: 100,
      render: (_, record) => {
        const canEdit = checkPermission(1000103, "aEdit"); 
        const canDelete = checkPermission(1000103, "aDelete");
        const menu = (
          <Menu>
            {canEdit &&(
            <Menu.Item
              key="edit"
              icon={<EditOutlined />}
              onClick={() => handleEditRole(record)}
            >
              Edit
            </Menu.Item>
            )}
             {canDelete &&(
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
             )}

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
    <>
       {checkPermission(1000103, "aView") ? (
      <>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-lg font-bold ">
          Roles{' '}
          {/* <span className="bg-purple-200 text-purple-600 px-2 py-1 rounded-full text-sm">{Roleslist.length}</span> */}
        </h1>
        <div className="flex items-center gap-2">
        </div>
      </div>
      <div className="bg-white rounded-md">
        <div className="flex justify-between items-center p-5">
          {/* Search */}
          <Space>
            <Input
              placeholder="Search Role"
              prefix={<SearchOutlined />}
              className="w-[300px] "
              onChange={(e) => setSearchTerm(e.target.value)}
              allowClear
            />
          </Space>

          {/* Actions */}
          <Space>
            {/* <button
              className=" btn px-4 py-2 rounded-md bg-green-500 text-white font-semibold"
              onClick={handleAddNewRole}
              disabled={!checkPermission(1000103, "aAdd")}
            >
              <PlusOutlined /> Add New Role
            </button> */}
               {checkPermission(1000102, "aAdd") &&(
                           <button
                           className="btn"
                           onClick={handleAddNewRole}
                          //  disabled={!checkPermission(1000102, "aAdd")}
                         >
                           <PlusOutlined /> Add User
                         </button> 
                        )
                        }
          </Space>
        </div>

        <Table columns={columns} dataSource={Roleslist} rowKey="id" className='px-4'
                  pagination={{
                    current: page,
                    pageSize: pageSize,
                    total: totalRecords,
                    showSizeChanger: true,
                    pageSizeOptions: ["10", "20", "50", "100"],
                    showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
        
                    onChange: (newPage, newSize) => {
                      setPage(newPage);
                      setPageSize(newSize);
                    },
                  }}
         rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
         />

        <Drawer
          width={720}
          onClose={() => setOpen(false)}
          open={open}
          bodyStyle={{ paddingBottom: 80 }}
          maskClosable={false}
        >
          {drawerContent === 'AddRole' ? (
            <AddRole onSubmit={() => { }} setOpen={setOpen} fetchRoles={fetchRoles} />
          ) : drawerContent === 'EditRole' ? (
            <EditRole onSubmit={() => { }} editData={selectedRole} setOpen={setOpen} fetchRoles={fetchRoles} />
          ) : drawerContent === 'RoleName' && selectedRole ? (
            <RoleName roleid={selectedRole.roleId} rolename={selectedRole.roleFullName} />
          ) : null}
        </Drawer>
      </div>
      </>
       ) :  (
              // <p>You do not have permission to view this page.</p>
              <div className="h-full flex justify-center items-center">
              <Permissiondenied/>
              </div>
            )}
    </>
  );
};

export default Index;
