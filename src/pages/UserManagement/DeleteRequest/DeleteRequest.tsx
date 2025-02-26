import React, { useState, useEffect } from 'react';
import { Table, message, Button } from 'antd';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { MinusOutlined, PlusOutlined} from '@ant-design/icons';

// interface AddRoleProps {
//   // onSubmit: (values: { name: string; modules: string[] }) => void;
//   editingRole?: { name: string; modules: string[] };
//   setOpen: (open: boolean) => void;
//   fetchRoles: any
// }

const DeleteRequest: React.FC<any> = () => {
  // const [selectedModules, setSelectedModules] = useState<{ [key: string]: boolean }>({});
  const [modulesData, setModulesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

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

  const columns = [
    {
      title: 'Module',
      dataIndex: 'moduleName',
      key: 'moduleId',
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} className='font-semibold text-grey-500'>
          <span>{record.moduleName}</span>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="bg-gray-100">
         
         <h1 className="text-lg font-bold mb-4">Modules </h1>
      
       <div className="bg-white p-5 rounded-md shadow-md">
       <div className="flex justify-between items-center mb-4 ">
              {/* Search */}
              {/* <Space>
                <Input
                  placeholder="Search Role"
                  prefix={<SearchOutlined />}
                  className="w-[290px] "
                  // onChange={(e) => setSearchTerm(e.target.value)}
                  allowClear
                />
              </Space> */}
            </div>

        {/* <Table
          columns={columns}
          dataSource={modulesData}
          pagination={false}
          bordered
          rowKey="moduleId"
          loading={loading}
          expandable={{
            expandRowByClick: true, // Click karne pe expand ho
            rowExpandable: (record) => record.children && record.children.length > 0, // Sirf child wale expandable honge
          }}
        /> */}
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

       </div>
       </div>
    </div>
  );
};

export default DeleteRequest;



// import React, { useState, useEffect } from "react";
// import { Table, Input, Space } from "antd";
// import { SearchOutlined } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// import featuredFetch from "../../../utils/featured-fetch";
// import { ApiResult } from "../../../utils/api-common";
// import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
// import { createQueryString } from "../../../utils/helpers";
// import Permissiondenied from "../../notFound/Permissiondenied";

// interface Module {
//   moduleId: number;
//   moduleName: string;
//   entryDate: number;
// }

// const DeleteRequest: React.FC = () => {
//   const [module, setModule] = useState<Module[]>([]);
//   const [pageSize, setPageSize] = useQueryState(
//     "pageSize",
//     parseAsInteger.withDefault(50)
//   );
//   const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
//   const [searchTerm, setSearchTerm] = useQueryState(
//     "search",
//     parseAsString.withDefault("")
//   );
//   const [totalRecords, setTotalRecords] = useState(0);

//   const [search, setSearch] = useState(""); 
//   const handleSearch = () => {
//     setSearchTerm(search); 
//   };
//   // const handleClear = () => {
//   //   setSearch(""); 
//   //     setSearchTerm(""); 
//   // };

//   useEffect(() => {
//     fetchModules();
//   }, [searchTerm, page, pageSize]);

//   // const handleClearSearch = () => {
//   //   setSearchTerm("");
//   //   setPage(1);
//   //   fetchModules();
//   // };

//   const storedPermissions = JSON.parse(localStorage.getItem("Module") || "[]");

//   const checkPermission = (
//     moduleId: number,
//     permissionType: "aAdd" | "aEdit" | "aDelete" | "aView"
//   ): boolean => {
//     const findModule = (modules: any[]): any | null => {
//       for (const mod of modules) {
//         if (mod.moduleId === moduleId) {
//           return mod; 
//         }
//         if (mod.children && mod.children.length > 0) {
//           const foundInChildren = findModule(mod.children);
//           if (foundInChildren) {
//             return foundInChildren;
//           }
//         }
//       }
//       return null; 
//     };

//     const module = findModule(storedPermissions);
//     return module ? module[permissionType] === 1 : false;
//   };

//   const fetchModules = async () => {
//     const query = createQueryString({
//       page: page,
//       recPerPage: pageSize,
//       searchKey: searchTerm,
//     });
//     try {
//       const response = await featuredFetch<ApiResult<{
//         paginationInfo: any;
//         data: Module[];
//       }> | null>({
//         // input: `modules/list?searchKey=${searchTerm}&page=${page}`,
//         input: `modules/list?${query}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       }); 
//       console.log("response", response);
//       if (response && response.status === 1) {
//         const Listmodule: any = response.payload.data.map((role:any) => ({
//           moduleName: role.moduleName,
//           moduleId: role.moduleId,
//           entryDate:
//             new Date(role.entryDate * 1000).toLocaleDateString() || "-",
//           // entryDate: role.entryDate,
//           // trashedOn: role.trashedOn,
//         }));

//         setModule(Listmodule);
//         setTotalRecords(response.payload.paginationInfo.total);
//       } else {
//         console.error("Failed to fetch users or invalid status");
//       }
//     } catch (error) {
//       console.error("Error fetching users:", error);
//     }
//   };

//   const columns: ColumnsType<Module> = [
//     {
//       title: "S.No.",
//       dataIndex: "key",
//       key: "key",
//       width: '7%',
//       render: (_: any, __: any, index: number) => index + 1,
//     },
//     {
//       title: <span className="font-semibold text-grey-500 ">Module Name</span>,
//       dataIndex: "moduleName",
//       key: "moduleName",
//     },
//     {
//       title: <span className="font-semibold text-grey-500">Created</span>,
//       dataIndex: "entryDate",
//       key: "entryDate",
//     },
//   ];

//   return (
//    <>
//       {checkPermission(1000104, "aView") ? (
//         <div className="bg-gray-100">
//             <h1 className="text-lg font-bold mb-4">Modules</h1>
//           <div className="bg-white p-5 rounded-md shadow-md">
//             <div className="flex justify-between items-center mb-4">
//               <Space>
//                 <Input
//                   placeholder="Search here"
//                   prefix={<SearchOutlined />}
//                   className="w-[290px]"
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value.toLowerCase())}
//                   onPressEnter={handleSearch}
//                   allowClear
//                 />
//               </Space>
//             </div>

//             <Table
//               columns={columns}
//               dataSource={module}
//               rowKey="moduleId"
//               className="border rounded-md "
//               pagination={{
//                 current: page,
//                 pageSize: pageSize,
//                 total: totalRecords,
//                 showSizeChanger: true,
//                 pageSizeOptions: ["10", "20", "50", "100"],
//                 showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
//                 onChange: (newPage, newSize) => {
//                   setPage(newPage);
//                   setPageSize(newSize);
//                 },
//               }}
//               rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
//             />
//           </div>
//         </div>
//       ) : (
//          <div className="h-full flex justify-center items-center">
//                 <Permissiondenied/>
//                 </div>
//       )}
//     </>
//   );
// };

// export default DeleteRequest;
