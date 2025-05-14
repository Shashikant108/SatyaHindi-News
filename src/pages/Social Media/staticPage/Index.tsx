import React, { useState } from 'react';
import BoardOfDirectors from './Board-of-Directors/Board';
import EditorialBoard from './Editorial/Index';
import StaticPage from './Staticpage/Index'
import { ProfileOutlined,  ReadOutlined,  TeamOutlined } from '@ant-design/icons';
import { usePermissions } from '../../../utils/helpers';
import Permissiondenied from '../../notFound/Permissiondenied';


// TypeScript Interfaces for Static Pages
interface StaticPage {
  id: number;
  title: string;
  category: string;
  lastUpdated: string;
  status: 'Draft' | 'Published' | 'Archived';
}

const StaticPagesBoard: React.FC = () => {
  const { checkPermission } = usePermissions();
  const [activeTab, setActiveTab] = useState<'staticPages' | 'boardOfDirectors' | 'editorialBoard'>('staticPages');
  // const [searchTerm, setSearchTerm] = useState<string>('');

  const renderContent = () => {
    switch(activeTab) {
      case 'staticPages':
        return <StaticPage />;
      case 'boardOfDirectors':
        return <BoardOfDirectors />;
      case 'editorialBoard':
        return <EditorialBoard />;
      default:
        return <StaticPage />;
    }
  };


  return (
    <>
      {checkPermission("static-page-social-media", "aView") ? (
<div className="flex h-screen bg-white">
  {/* Sidebar */}
  <div className="border-r flex flex-col items-start py-6 space-y-2 px-2 whitespace-nowrap" style={{ width: "18%" }}>
  <div 
    className={`text-left px-5 py-2 rounded-sm transition-all duration-300 cursor-pointer w-full ${
      activeTab === 'staticPages' 
        ? "bg-[#FCE9E6] !text-red-500 font-semibold" 
        : "text-gray-600 font-semibold hover:bg-[#FCE9E6] hover:text-red-500 w-full"
    }`}
    onClick={() => setActiveTab('staticPages')}
  >
   <ProfileOutlined/> Static Pages
  </div>
  <div className="w-full h-[1px]  bg-gradient-to-r from-white via-indigo-200 to-white m-0 p-0" style={{ marginTop: "3px", marginBottom: "3px"}}></div>
  <div 
  style={{ marginTop: "1px"}}
    className={`text-left px-5 py-2 rounded-sm transition-all duration-300 cursor-pointer w-full ${
      activeTab === 'boardOfDirectors' 
        ? "bg-[#FCE9E6] !text-red-500 font-semibold" 
        : "text-gray-600 hover:bg-[#FCE9E6] hover:text-red-500 font-semibold"
    }`}
    onClick={() => setActiveTab('boardOfDirectors')}>
   <TeamOutlined/> Board of Directors
  </div>
  
  <div className="w-full h-[0.25px]  bg-gradient-to-r from-white via-indigo-200 to-white m-0" style={{ marginTop: "3px", marginBottom: "3px"}}></div>
  <div 
 style={{ marginTop: "1px"}}
    className={`text-left px-5 py-2 rounded-sm transition-all duration-300 cursor-pointer w-full ${
      activeTab === 'editorialBoard' 
        ? "bg-[#FCE9E6] !text-red-500 font-semibold" 
        : "text-gray-600 hover:bg-[#FCE9E6] hover:text-red-500 font-semibold"
    }`}
    onClick={() => setActiveTab('editorialBoard')}
  >
  <ReadOutlined/>  Editorial Board
  </div>
</div>

  <div className="flex-grow overflow-auto p-6" style={{ width: "82%" }}>
    {renderContent()}
  </div>
</div> 
      ) : (
        // <p>You do not have permission to view this page.</p>
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )}
    </>
  );
};

export default StaticPagesBoard;


// import { useState, useEffect } from "react";
// import { Table, Button, Input, Dropdown, Menu, Popconfirm, Drawer } from "antd";
// import {
//   SearchOutlined,
//   EditOutlined,
//   DeleteOutlined,
//   EllipsisOutlined,
//   PlusOutlined,
// } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// import React from "react";
// import featuredFetch from "../../../utils/featured-fetch";
// import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
// import { createQueryString, usePermissions } from "../../../utils/helpers";
// import { ApiResult } from "../../../utils/api-common";
// import { RiPagesLine } from "react-icons/ri";
// import Permissiondenied from "../../notFound/Permissiondenied";
// import { SiNginxproxymanager } from "react-icons/si";
// import ManageSeo from "./ManageSeo";

// // Define the interface for static page data
// interface StaticPage {
//   key: string;
//   id: number;
//   name: string;
//   title: string;
//   scheduledFor?: string;
//   sentOn?: string;
// }

// const StaticPagesBoard = () => {
//   const [drawerContent, setDrawerContent] = useState<"AddPage" | "EditPage" | "">("");
//   const [editPageData, setEditPageData] = useState<StaticPage | null>(null);
//   const [data, setData] = useState<StaticPage[]>([]);
//   const [open, setOpen] = useState(false);
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [pageSize, setPageSize] = useQueryState("pageSize",parseAsInteger.withDefault(50));
//   const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
//   const [searchText, setSearchText] = useQueryState("search", parseAsString.withDefault("") );
//   const [inputSearchText, setInputSearchText] = useState("");
//   const { checkPermission } = usePermissions();
//     const [editdata, setEditData] = useState<any>(null);

//   // Initialize inputSearchText with searchText value
//   useEffect(() => {
//     setInputSearchText(searchText);
//   }, [searchText]);

//   // Handle search
//   const handleSearch = () => {
//     setSearchText(inputSearchText);
//     setPage(1);
//   };

//   // Handle Enter key press for search
//   const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === "Enter") {
//       handleSearch();
//     }
//   };

//   useEffect(() => {
//     fetchStatic();
//   }, [searchText, page, pageSize]);

//   // Fetch static pages from API
//   const fetchStatic = async () => {
//     const query = createQueryString({
//       page: page,
//       recPerPage: pageSize,
//       q: searchText,
//     });
//     try {
//       const response = await featuredFetch({
//         input: `static/pages/list?${query}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });
//       if (response?.status === 1) {
//         const fetchedData: StaticPage[] = response.payload.data.map(
//           (item: any) => ({
//             key: String(item.ID),
//             id: item.ID,
//             name: item.titleLng || item.title,
//             title: item.title,
//             scheduledFor: item.scheduledFor ?? "",
//             sentOn: item.sentOn ?? "",
//           })
//         );

//         setData(fetchedData);
//         setTotalRecords(
//           response.payload.paginationInfo?.total || fetchedData.length
//         );
//       } else {
//         console.error("Failed to fetch static pages");
//       }
//     } catch (error) {
//       console.error("Error fetching static pages:", error);
//     }
//   };

//   // Open drawer for Add or Edit
//   const handleDrawerOpen = (content: "ManageSeo", record?: any) => {
//     console.log(content, record);
//     // setDrawerContent(content);
//     setEditData(record || null);
//     setOpen(true);
//   };

//   // };

//   const columns: ColumnsType<StaticPage> = [
//     {
//       title: "S. No",
//       dataIndex: "serial",
//       key: "serial",
//       width: "8%",
//       render: (_: any, __: StaticPage, index: number) =>
//         (page - 1) * pageSize + index + 1,
//     },
//     {
//       title: "Title",
//       dataIndex: "name",
//       key: "name",
//       width: "60%",
//       render: (text: string, record: StaticPage) => (
//         <div>
//            <div  className="text-gray-500 font-semibold">{record.title}</div>
//           <div className="text-gray-500 text-sm">{text}</div>
         
//         </div>
//       ),
//     },
//     // {
//     //   title: "Action",
//     //   key: "action",
//     //   width: 100,
//     //   render: (_, record) => {
//     //     const menu = (
//     //       <Menu>
//     //         <Menu.Item
//     //           key="edit"
//     //           icon={<EditOutlined />}
//     //           onClick={() => handleDrawerOpen("EditPage", record)}
//     //         >
//     //           Edit
//     //         </Menu.Item>
//     //         <Menu.Item key="delete">
//     //           <Popconfirm
//     //             title="Are you sure you want to delete this static page?"
//     //             onConfirm={() => handleDelete(record.id)}
//     //             okText="YES"
//     //             okButtonProps={{ danger: true }}
//     //             cancelText="No"
//     //           >
//     //             <div className="flex items-center text-red-500">
//     //               <DeleteOutlined className="mr-2" />
//     //               Delete
//     //             </div>
//     //           </Popconfirm>
//     //         </Menu.Item>
//     //       </Menu>
//     //     );

//     //     return (
//     //       <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
//     //         <Button
//     //           type="text"
//     //           icon={<EllipsisOutlined rotate={90} />}
//     //           className="bg-gray-100 hover:bg-gray-200"
//     //         />
//     //       </Dropdown>
//     //     );
//     //   },
//     // },
//     {
//       title: "Action",
//       key: "action",
//       width: "10%",
//       align: "center",
//       render: (_, record) => (
//         <div className="flex justify-center">
//           <SiNginxproxymanager
//             size={20}
//             className="text-gray-600 hover:text-red-500 cursor-pointer"
//             onClick={() => handleDrawerOpen("ManageSeo", record)}
//           />
//         </div>
//       ),
//     },
//   ];

//   return (
//     <>
//     {checkPermission("static-page-meta-tag", "aView") ? (
//     <div className="bg-gray-100">
//       <h1 className="text-lg font-bold mb-4 flex"><RiPagesLine className="mr-1 mt-[5px] text-[17px]" />Static Page Meta</h1>

//       <div className="bg-white p-5 rounded-md shadow-md">
//         <div className="flex justify-between items-center mb-6">
//           <Input
//             placeholder="Search here"
//             prefix={<SearchOutlined />}
//             className="w-[302px]"
//             value={inputSearchText}
//             onChange={(e) => {
//               setInputSearchText(e.target.value);
//               if (!e.target.value) {
//                 setSearchText("");
//                 setPage(1);
//               }
//             }}
//             onKeyPress={handleKeyPress}
//             allowClear
//           />

//         </div>

//         <Table
//           columns={columns}
//           dataSource={data}
//           className="border rounded-md "
//           // className="px-4"
//           pagination={{
//             current: page,
//             pageSize: pageSize,
//             total: totalRecords,
//             showSizeChanger: true,
//             pageSizeOptions: ["10", "20", "50", "100"],
//             showTotal: (total, range) =>
//               `Showing ${range[0]}-${range[1]} of ${total} records`,

//             onChange: (newPage, newSize) => {
//               setPage(newPage);
//               setPageSize(newSize);
//             },
//           }}
//           rowClassName={(_, index) =>
//             index % 2 !== 0 ? "bg-gray-100" : "bg-white"
//           }
//           bordered={false}
//         />
//       </div>
//                 <Drawer width="52%" onClose={() => setOpen(false)} open={open}>
//             <ManageSeo
//               editdata={editdata}
//               setOpen={setOpen}
//               open={open}
//               fetchPages={fetchStatic}
//             />
//           </Drawer>
//     </div>
//         ) : (
//             <div className="h-full flex justify-center items-center">
//               <Permissiondenied />
//             </div>
//           )}
//           </>
//   );
// };

// export default StaticPagesBoard;
