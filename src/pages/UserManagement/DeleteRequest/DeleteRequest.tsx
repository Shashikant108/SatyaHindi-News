import React, { useState, useEffect } from 'react';
import { Table, Input, Space } from 'antd';
import { SearchOutlined} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';

interface Module {
  moduleId: number;
  moduleName: string;
  entryDate: number;
}

const DeleteRequest: React.FC = () => {
  const [module, setModule] = useState<Module[]>([])
  // const [roles] = useState<Role[]>([
  //   { id: '1', name: 'Admin', createdAt: '25 Sep 2023, 12:12 pm' },
  //   { id: '2', name: 'Company Owner', createdAt: '27 Sep 2023, 07:40 am' },
  //   { id: '3', name: 'Deal Owner', createdAt: '29 Sep 2023, 08:20 am' },
  //   { id: '4', name: 'Project Manager', createdAt: '25 Sep 2023, 12:12 pm' },
  //   { id: '5', name: 'Client', createdAt: '15 Oct 2023, 06:18 pm' },
  //   { id: '6', name: 'Lead', createdAt: '29 Oct 2023, 03:10 pm' },
  // ]);


  useEffect(() => {
    fetchModules()
  },[])

  const fetchModules = async () => {
    try {
      const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySUQiOjEwMDAwMDAsImlhdCI6MTczODI0MzQ5OSwiZXhwIjoxNzQwODM1NDk5fQ.UIw_k_CoxNShKrUXIzdZH_EbcgqiK-Z1wmwqS2JtvjI';

      const response = await featuredFetch<ApiResult<Module[]> | null>({
        input: 'modules/list',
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
        const Listmodule: any = response.payload.map((role) => ({
          moduleName: role.moduleName,
          moduleId: role.moduleId,
          entryDate: new Date(role.entryDate * 1000).toLocaleDateString() || '-',
          // entryDate: role.entryDate,
          // trashedOn: role.trashedOn,
        }));

        setModule(Listmodule);
      } else {
        console.error('Failed to fetch users or invalid status');
      }

    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };


  const columns: ColumnsType<Module> = [
    { title: <span className="font-semibold text-grey-500 ">Module Name</span>, dataIndex: 'moduleName', key: 'moduleName' },
    { title: <span className="font-semibold text-grey-500">Created</span>, dataIndex: 'entryDate', key: 'entryDate' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-bold">
          Module{' '}
          <span className="bg-purple-200 text-purple-600 px-2 py-1 rounded-full text-sm">{module.length}</span>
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

        <Table columns={columns} dataSource={module} rowKey="id" className="px-4" />
      </div>
    </div>
  );
};

export default DeleteRequest;
