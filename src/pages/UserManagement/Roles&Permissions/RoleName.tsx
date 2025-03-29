
import React, { useEffect, useState } from "react";
import { Table, message } from "antd";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";

const RoleName: React.FC<{ roleid: number; rolename: string }> = ({ roleid, rolename }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, [roleid]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `role/roleId/modules?roleIds[]=${roleid}`,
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
      if (response?.status === 1) {
        const modules = response?.payload[0]?.modules.map((mod: any, index: number) => ({
          key: index + 1,
          module: mod.moduleName,
        })) || [];
        setData(modules);

      } else {
        message.error(response?.message || "Failed to fetch data.");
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

  const columns = [
    {
      title: "#",
      dataIndex: "key",
      key: "key",
      width: "7%",
    },
    {
      title: "Modules",
      dataIndex: "module",
      key: "module",
      render: (text: string) => <span className="font-medium">{text}</span>,
    },
  ];

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">
          Role Name: <span className="text-red-500">{rolename}</span>
        </h2>
      </div>
      <Table dataSource={data} columns={columns} pagination={false} loading={loading}  className="border rounded-md " 
      rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
      />
    </div>
  );
};

export default RoleName;


// import React, { useState, useEffect } from "react";
// import { Table, Checkbox, Spin, Alert } from "antd";
// import featuredFetch from "../../../utils/featured-fetch";

// interface Module {
//   key: string;
//   module: string;
//   subModule: string;
// }

// interface ApiResult<T> {
//   status: number;
//   payload: T;
// }

// interface RoleNameProps {
//   roleId: number;
// }

// const RoleName: React.FC<RoleNameProps> = ({ roleId }) => {
//   const [allowAllModules, setAllowAllModules] = useState(false);
//   const [modules, setModules] = useState<Module[]>([]);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     fetchModules();
//   }, [roleId]);

//   const fetchModules = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySUQiOjEwMDAwMDAsImlhdCI6MTczODI0MzQ5OSwiZXhwIjoxNzQwODM1NDk5fQ.UIw_k_CoxNShKrUXIzdZH_EbcgqiK-Z1wmwqS2JtvjI';
//       const response = await featuredFetch<ApiResult<Module[]> | null>({
//         // input: `modules/list?roleId=${roleId}`,
//         input: `modules/list`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: token ? `Bearer ${token}` : '',
//           },
//         },
//       });

//       if (response && response.status === 1) {
//         setModules(response.payload);
//       } else {
//         setError("Failed to fetch modules");
//       }
//     } catch (error) {
//       setError("Error fetching modules");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const columns = [
//     {
//       title: <Checkbox />,
//       dataIndex: "select",
//       render: () => <Checkbox />,
//       width: 50,
//     },
//     {
//       title: "Modules",
//       dataIndex: "module",
//       key: "module",
//       render: (text: string) => <span className="font-medium">{text}</span>,
//     },
//     {
//       title: "Sub Modules",
//       dataIndex: "subModule",
//       key: "subModule",
//       render: (text: string) => <span className="text-gray-500">{text}</span>,
//     },
//     {
//       title: "Create",
//       dataIndex: "create",
//       key: "create",
//       render: () => <Checkbox />,
//       width: 100,
//     },
//     {
//       title: "Edit",
//       dataIndex: "edit",
//       key: "edit",
//       render: () => <Checkbox />,
//       width: 100,
//     },
//     {
//       title: "View",
//       dataIndex: "view",
//       key: "view",
//       render: () => <Checkbox />,
//       width: 100,
//     },
//     {
//       title: "Delete",
//       dataIndex: "delete",
//       key: "delete",
//       render: () => <Checkbox />,
//       width: 100,
//     },
//     {
//       title: "Allow All",
//       dataIndex: "allowAll",
//       key: "allowAll",
//       render: () => <Checkbox />,
//       width: 100,
//     },
//   ];

//   return (
//     <div className="p-6 bg-white rounded-lg shadow">
//       <div className="flex items-center justify-between mb-4">
//         <h2 className="text-lg font-bold">
//           Role ID: <span className="text-red-500">{roleId}</span>
//         </h2>
//         <Checkbox
//           checked={allowAllModules}
//           onChange={(e) => setAllowAllModules(e.target.checked)}
//         >
//           Allow All Modules
//         </Checkbox>
//       </div>
      
//       {loading ? (
//         <Spin size="large" />
//       ) : error ? (
//         <Alert message={error} type="error" />
//       ) : (
//         <Table
//           dataSource={modules}
//           columns={columns}
//           pagination={false}
//           className="ant-table-custom"
//           rowKey="key"
//         />
//       )}
//     </div>
//   );
// };

// export default RoleName;


// import React, { useState } from "react";
// import { Table } from "antd";

// const RoleName: React.FC = () => {
//   // console.log("roleId",roleId)
//   // const [allowAllModules, setAllowAllModules] = useState(false);

//   const data = [
//     { key: "1", module: "Dashboard", subModule: "Dashboard" },
//     { key: "2", module: "Contacts", subModule: "Contacts" },
//     { key: "3", module: "Companies", subModule: "Companies" },
//     { key: "4", module: "Leads", subModule: "Leads" },
//     { key: "5", module: "Deals", subModule: "Deals" },
//     { key: "6", module: "Pipelines", subModule: "Pipelines" },
//     { key: "7", module: "Campaign", subModule: "Campaign" },
//     { key: "8", module: "Projects", subModule: "Projects" },
//     { key: "9", module: "Tasks", subModule: "Tasks" },
//   ];

//   const columns = [
//     // {
//     //   title: <Checkbox />,
//     //   dataIndex: "select",
//     //   render: () => <Checkbox />,
//     //   width: 50,
//     // },
//     {
//       title: '#',
//       dataIndex: 'key',
//       key: 'key',
//       render: (_: any, __: any, index: number) => index + 1,
//     },
//     {
//       title: "Modules",
//       dataIndex: "module",
//       key: "module",
//       render: (text: string) => <span className="font-medium">{text}</span>,
//     },
//     // {
//     //   title: "Sub Modules",
//     //   dataIndex: "subModule",
//     //   key: "subModule",
//     //   render: (text: string) => <span className="text-gray-500">{text}</span>,
 
//   ];

//   return (
//     <div className="p-6 bg-white rounded-lg shadow">
//       <div className="flex items-center justify-between mb-4">
//         <h2 className="text-lg font-bold">
//           Role Name: <span className="text-red-500">Admin</span>
//         </h2>
//         {/* <Checkbox
//           checked={allowAllModules}
//           onChange={(e) => setAllowAllModules(e.target.checked)}
//         >
//           Allow All Modules
//         </Checkbox> */}
//       </div>
//       <Table
//         dataSource={data}
//         columns={columns}
//         pagination={false}
//         className="ant-table-custom"
//       />
//     </div>
//   );
// };

// export default RoleName;
