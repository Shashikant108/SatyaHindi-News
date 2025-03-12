import { useState, useEffect } from "react";
import { Table, Button, Input, Dropdown, Menu, Popconfirm, Drawer, Spin } from "antd";
import {
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EllipsisOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import AddBoard from "./AddBoard";
import EditBoard from "./EditBoard";
import { createQueryString } from "../../../utils/helpers";
import featuredFetch from "../../../utils/featured-fetch";
import React from "react";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { ApiResult } from "../../../utils/api-common";


interface BoardMember {
  key: string;
  id: number;
  name: string;
  nameLng: string;
  designation: string;
  shortExperience: string;
  media: string;
  slug: string;
  body: string;
  createdOn: string;
  createdBy: string;
}

const Board = () => {
  const [drawerContent, setDrawerContent] = useState<"AddNews" | "EditNews" | "">("");
  const [editTagData, setEditTagData] = useState<BoardMember | null>(null);
  const [data, setData] = useState<BoardMember[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [pageSize, setPageSize] = useQueryState("pageSize",parseAsInteger.withDefault(50));
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [searchText, setSearchText] = useQueryState("search", parseAsString.withDefault("") );
  const [inputSearchText, setInputSearchText] = useState("");

  useEffect(() => {
    setInputSearchText(searchText);
  }, [searchText]);

  const handleSearch = () => {
    setSearchText(inputSearchText);
    setPage(1);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchText, page, pageSize]);

  const fetchData = async () => {
    const query = createQueryString({
      page: page,
      recPerPage: pageSize,
      q: searchText,
    });
    try {
      const response = await featuredFetch({
        input: `static/bod/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response.status === 1) {
        const boardMembers = response.payload.data.map((item: any) => ({
          key: item.ID.toString(),
          id: item.ID,
          name: item.name,
          nameLng: item.nameLng,
          designation: item.designation,
          shortExperience: item.shortExperience,
          media: item.media,
          slug: item.slug,
          body: item.body,
          createdOn: item.createdOn,
          createdBy: item.createdBy,
        }));

        setData(boardMembers);
        setTotalRecords(response.payload.paginationInfo.total);
      }
    } catch (error) {
      console.error("Error fetching board members:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);


  const handleDrawerOpen = (type: "AddNews" | "EditNews", record: BoardMember | null = null) => {
    setDrawerContent(type);
    setEditTagData(record);
    setOpen(true);
  };

  const handleDelete = async (Id: number) => {
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `static/bod/delete/${Id}`,
        init: {
          method: "DELETE",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response?.status === 1) {
        fetchData();
      } else {
        console.error("Failed to delete user:", response?.payload?.message);
      }
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const columns: ColumnsType<BoardMember> = [
    {
      title: "S. No",
      dataIndex: "serial",
      key: "serial",
      width: "8%",
      render: (_: any, __: BoardMember, index: number) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: "60%",
      render: (_text: string, record: BoardMember) => (
        <div className="flex items-center gap-4">
          <img
            src={record.media || "https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png"}
            alt="Board Member"
            className="w-9 h-9 rounded-md object-cover"
          />
          <div>
            <div className="text-gray-500 font-semibold">{record.nameLng}</div>
            <div className="text-gray-500 text-sm">{record.name}</div>
          </div>
        </div>
      ),
    },
    {
      title: "Action",
      key: "action",
      width: 100,
      render: (_, record) => {
        const menu = (
          <Menu>
            <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleDrawerOpen("EditNews", record)}>
              Edit
            </Menu.Item>
            <Menu.Item key="delete">
              <Popconfirm
                title="Are you sure you want to delete this board member?"
                onConfirm={() => handleDelete(record.id)}
                okText="YES"
                okButtonProps={{ danger: true }}
                cancelText="No"
              >
                <div className="flex items-center text-red-500">
                  <DeleteOutlined className="mr-2" />
                  Delete
                </div>
              </Popconfirm>
            </Menu.Item>
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
            <Button type="text" icon={<EllipsisOutlined rotate={90} />} className="bg-gray-100 hover:bg-gray-200" />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div>
      <h1 className="text-lg font-bold mb-4">Board of Directors</h1>

      <div className="bg-gray-100 p-5 rounded-md shadow-md">
        <div className="flex justify-between items-center mb-6">
          <Input
            placeholder="Search here"
            prefix={<SearchOutlined />}
            className="w-[302px]"
            value={inputSearchText}
            onChange={(e) => {
              setInputSearchText(e.target.value);
              if (!e.target.value) {
                setSearchText("");
                setPage(1);
              }
            }}
            onKeyPress={handleKeyPress}
            allowClear
          />

          <button type="button" className="btn" onClick={() => handleDrawerOpen("AddNews")}>
            <PlusOutlined /> Add
          </button>
        </div>

        {loading ? (
          <Spin className="flex justify-center w-full" />
        ) : (
          <Table
            columns={columns}
            dataSource={data}
            pagination={{
              current: page,
              pageSize: pageSize,
              total: totalRecords,
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50", "100"],
              showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
              onChange: (newPage, newSize) => {
                setPage(newPage);
                setPageSize(newSize!);
              },
            }}
            rowClassName={(_, index) => (index % 2 === 0 ? "bg-gray-50" : "bg-white")}
            className="border rounded-md"
          />
        )}
      </div>

      {/* Drawer Component */}
      <Drawer placement="right" width={780} onClose={() => setOpen(false)} open={open}>
        {drawerContent === "AddNews" && <AddBoard setOpen={setOpen} open={open} fetchData={fetchData}/>}
        {drawerContent === "EditNews" && editTagData && <EditBoard setOpen={setOpen} fetchData={fetchData} editTagData={editTagData}/>}
      </Drawer>
    </div>
  );
};

export default Board;




// import { useState } from "react";
// import { Table, Button, Input, Dropdown, Menu, Popconfirm, Drawer } from "antd";
// import {
//   SearchOutlined,
//   EditOutlined,
//   DeleteOutlined,
//   EllipsisOutlined,
//   PlusOutlined,
// } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// import AddBoard from "./AddBoard";
// import EditBoard from "./EditBoard";
// import React from "react";

// interface Newsletter {
//   key: string;
//   id: number;
//   name: string;
//   title: string;
//   scheduledFor: string;
//   sentOn: string;
// }

// const Board = () => {
//   const [drawerContent, setDrawerContent] = useState<"AddNews" | "EditNews" | "">("");
//   const [editTagData, setEditTagData] = useState<Newsletter | null>(null);
//   const [data, setData] = useState<Newsletter[]>([
//     {
//       key: "1",
//       id: 1,
//       name: "पेज टाइटल 1",
//       title: "Page Title",
//       scheduledFor: "01/01/2023",
//       sentOn: "01/01/2023",
//     },
//     {
//       key: "2",
//       id: 2,
//       name: "शीर्षक 2",
//       title: "Title 2",
//       scheduledFor: "02/01/2023",
//       sentOn: "02/01/2023",
//     },
//   ]);
//   const [open, setOpen] = useState(false);
//   const [pageSize, setPageSize] = useState(50);
//   const [page, setPage] = useState(1);
//   const [searchText, setSearchText] = useState("");
//   console.log(searchText)
//   const [inputSearchText, setInputSearchText] = useState("");
//   const [totalRecords, setTotalRecords] = useState(data.length);

//   const handleSearch = () => {
//     setSearchText(inputSearchText);
//     setPage(1);
//   };

//   const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
//     if (e.key === "Enter") handleSearch();
//   };

//   const handleDrawerOpen = (type: "AddNews" | "EditNews", record: Newsletter | null = null) => {
//     setDrawerContent(type);
//     setEditTagData(record);
//     setOpen(true);
//   };

//   const handleDelete = (NewsId: number) => {
//     setData(data.filter((item) => item.id !== NewsId));
//     setTotalRecords(totalRecords - 1);
//   };


//   const columns: ColumnsType<Newsletter> = [
//     {
//       title: "S. No",
//       dataIndex: "serial",
//       key: "serial",
//       width: "10%",
//       render: (_: any, __: Newsletter, index: number) => (page - 1) * pageSize + index + 1,
//     },
//     {
//       title: "Title",
//       dataIndex: "name",
//       key: "name",
//       width: "60%",
//       render: (text: string, record: Newsletter) => (
//         <div className="flex items-center gap-4">
//           <div>
//           <img
//             src={
//               // record.userImage ||
//               "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg"
//             }
//             alt="User Avatar"
//             className="w-9 h-9 rounded-md"
//             // crossOrigin="anonymous"
//           />
//           </div>
//           <div>
//           <div className="font-medium">{text}</div>
//           <div className="text-gray-500 text-sm">{record.title}</div>
//           </div>
//         </div>
//       ),
//     },
//     {
//       title: "Action",
//       key: "action",
//       width: 100,
//       render: (_, record) => {
//         const menu = (
//           <Menu>
//             {/* {canEdit && ( */}
//               <Menu.Item key="edit" icon={<EditOutlined />} onClick={() => handleDrawerOpen("EditNews", record)}>
//                 Edit
//               </Menu.Item>
//             {/* )} */}
//             {/* {canDelete && ( */}
//               <Menu.Item key="delete">
//                 <Popconfirm
//                   title="Are you sure you want to delete this newsletter?"
//                   onConfirm={() => handleDelete(record.id)}
//                   okText="YES"
//                   okButtonProps={{ danger: true }}
//                   cancelText="No"
//                 >
//                   <div className="flex items-center text-red-500">
//                     <DeleteOutlined className="mr-2" />
//                     Delete
//                   </div>
//                 </Popconfirm>
//               </Menu.Item>
//             {/* )} */}
//           </Menu>
//         );

//         return (
//           <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
//             <Button type="text" icon={<EllipsisOutlined rotate={90} />} className="bg-gray-100 hover:bg-gray-200" />
//           </Dropdown>
//         );
//       },
//     },
//   ];

//   return (
//     <div>
//       {/* {canView ? ( */}
//         <>
//           <h1 className="text-lg font-bold mb-4">Board of Directors</h1>

//           <div className="bg-gray-100 p-5 rounded-md shadow-md">
//             <div className="flex justify-between items-center mb-6">
//               <Input
//                 placeholder="Search here"
//                 prefix={<SearchOutlined />}
//                 className="w-[302px]"
//                 value={inputSearchText}
//                 onChange={(e) => {
//                   setInputSearchText(e.target.value);
//                   if (!e.target.value) {
//                     setSearchText("");
//                     setPage(1);
//                   }
//                 }}
//                 onKeyPress={handleKeyPress}
//                 allowClear
//               />

//               <button type="button" className="btn" onClick={() => handleDrawerOpen("AddNews")} >
//               <PlusOutlined /> Add
//               </button>
//             </div>

//             <Table
//               columns={columns}
//               dataSource={data}
//               pagination={{
//                 current: page,
//                 pageSize: pageSize,
//                 total: totalRecords,
//                 showSizeChanger: true,
//                 pageSizeOptions: ["10", "20", "50", "100"],
//                 showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
//                 onChange: (newPage, newSize) => {
//                   setPage(newPage);
//                   setPageSize(newSize!);
//                 },
//               }}
//               rowClassName={(_, index) => (index % 2 === 0 ? "bg-gray-50" : "bg-white")}
//               className="border rounded-md"
//             />
//           </div>

//           {/* Drawer Component */}
//           <Drawer placement="right" width={780} onClose={() => setOpen(false)} open={open}>
//             {drawerContent === "AddNews" && <AddBoard/>}
//             {drawerContent === "EditNews" && editTagData && <EditBoard/>}
//           </Drawer>
//         </>
//       {/* ) : (
//         <Permissiondenied />
//       )} */}
//     </div>
//   );
// };

// export default Board;