import React, { useState, useEffect } from 'react';
import { Table, Input, Space } from 'antd';
import { SearchOutlined} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { useQueryState } from 'nuqs';

interface Module {
  moduleId: number;
  moduleName: string;
  entryDate: number;
}

const DeleteRequest: React.FC = () => {
  const [module, setModule] = useState<Module[]>([])
      const [totalRecords, setTotalRecords] = useState(0);
      //  const [queryParams, setQueryParams] = useState('');
      const [searchTerm, setSearchTerm] = useQueryState("search", { history: "push", defaultValue: "" });
      const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
      const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });


  useEffect(() => {
    fetchModules()
  },[searchTerm, page])

  // useEffect(() => {
  //   fetchModules(searchTerm)
  // },[])

  const fetchModules = async () => {
    try {
      const response = await featuredFetch<ApiResult<{
        paginationInfo: any;data:Module[]
}> | null>({
        input: `modules/list?searchKey=${searchTerm}&page=${page}`,
        init: {
          method: 'GET',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
        },
      });
      console.log("response",response)
      if (response && response.status === 1) {
        const Listmodule: any = response.payload.data.map((role) => ({
          moduleName: role.moduleName,
          moduleId: role.moduleId,
          entryDate: new Date(role.entryDate * 1000).toLocaleDateString() || '-',
          // entryDate: role.entryDate,
          // trashedOn: role.trashedOn,
        }));

        setModule(Listmodule);
        setTotalRecords(response.payload.paginationInfo.total);
      } else {
        console.error('Failed to fetch users or invalid status');
      }

    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };


  const columns: ColumnsType<Module> = [
    {
      title: 'S.No.',
      dataIndex: 'key',
      key: 'key',
      width: 70,
      render: (_: any, __: any, index: number) => index + 1,
    },
    { title: <span className="font-semibold text-grey-500 ">Module Name</span>, dataIndex: 'moduleName', key: 'moduleName' },
    { title: <span className="font-semibold text-grey-500">Created</span>, dataIndex: 'entryDate', key: 'entryDate' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-lg font-bold">
          Module{' '}
          {/* <span className="bg-purple-200 text-purple-600 px-2 py-1 rounded-full text-sm">{module.length}</span> */}
        </h1>
      </div>
      <div className="bg-white rounded-md">
        <div className="flex justify-between items-center p-5">
          {/* Search */}
          <Space>
            <Input
              placeholder="Search here"
              prefix={<SearchOutlined />}
              className="w-[300px]"
              onChange={(e) => setSearchTerm(e.target.value)}
              // onBlur={}
            />
          </Space>

          {/* Actions */}
         
        </div>

        <Table columns={columns} dataSource={module} rowKey="id" className="px-4" 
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
      </div>
    </div>
  );
};

export default DeleteRequest;
