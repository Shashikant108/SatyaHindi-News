
// import React, { useEffect, useState } from "react";
// import { Table, Input, Space, DatePicker, Select, message, Spin, Button, Menu, Popconfirm, Dropdown, } from "antd";
// import { SearchOutlined, LoadingOutlined, EllipsisOutlined, } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// import { parseAsString, useQueryState } from "nuqs";
// import { GiNewspaper } from "react-icons/gi";
// import dayjs from "dayjs"; 
// import { createQueryString, usePermissions } from "../../utils/helpers";
// import featuredFetch from "../../utils/featured-fetch";
// import { ApiResult } from "../../utils/api-common";
// import Permissiondenied from "../notFound/Permissiondenied";
// import { FcAndroidOs } from "react-icons/fc";
// import { FaApple } from "react-icons/fa";
// import { CiGlobe } from "react-icons/ci";
// interface Article {
//   ID: number;
//   title: string;
//   titleLng: string;
//   category: string;
//   author: string;
//   status: string;
//   lastModifiedOn: string;
//   categoryName: string;
//   categoryNameLng: string;
//   writerName: string;
//   storyType: string
//   publishedDate: string
//   draftedDate: string
//   scheduleDate: string
//   picture: string
//    notifications: Notification[];
// }
// interface Notification {
//   sentOn: number;
//   source: string;
// }

// export default function Index() {

//   const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
//   const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
//   const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
//   const [author, setAuthor] = useQueryState("author", { history: "push", defaultValue: "" });
//   const [category, setCategory] = useQueryState("category", { history: "push", defaultValue: "" });
//   const [storyTypeFilter, setStoryTypeFilter] = useQueryState("storyTypeFilter", {
//     history: "push",
//     defaultValue: "", 
//   });
//   const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; storyTypeNameHindi: string; }[]>([]);
//   const { checkPermission } = usePermissions();
//   const [data, setData] = useState<Article[]>([]);
//   const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
//   const [categories, setCategories] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
//   const [writers, setWriters] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
//   const [totalRecords, setTotalRecords] = useState<number>(0);
//   const [startDate, setStartDate] = useQueryState(
//     "startDate",
//     parseAsString.withDefault("")
//   );
//   const [endDate, setEndDate] = useQueryState(
//     "endDate",
//     parseAsString.withDefault("")
//   );
//   const [query, setQuery] = useState("");
//   const [loading, setLoading] = useState<boolean>(false);
//   console.log(loading)
//   // const [buttonhide, setButtonhide] = useState(false)
//   const handleSearch = () => {
//     setSearch(query);
//     setPage(1)

//   };
//   const handleClear = () => {
//     setQuery("");
//     setSearch("");
//   };

//   const handleDateChange = (dates: any) => {
//     if (dates) {
//       setStartDate(dayjs(dates[0]).format("DD-MM-YYYY"));
//       setEndDate(dayjs(dates[1]).format("DD-MM-YYYY"));
//     } else {
//       setStartDate(null);
//       setEndDate(null);
//     }
//     setPage(1); // 👈 Reset to first page on date filter change

//   };

//   useEffect(() => {
//     if (search) {
//       setQuery(search || ""); 
//     }
//     fetchArticles();
//     fetchCategoryDropdown()
//     fetchWriterDropdown()
//     fetchStoryType()
//   }, [page, pageSize, search, author, category, startDate, endDate, storyTypeFilter]);

//   const fetchArticles = async () => {
//     try {
//       setLoading(true);
//       setData([]);
//       const query = createQueryString({
//         page,
//         recPerPage: pageSize,
//         q: search,
//         // orderBy,
//         author,
//         status: "publish",
//         categoryId: category,
//         startDate,
//         endDate,
//         storyType: storyTypeFilter

//       });

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/list/published?${query}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });


//       if (response && response.status === 1 && response.payload) {
//         const fetchedData: Article[] = response.payload.data.map((Article: any) => ({
//           ID: Article.ID,
//           title: Article.title,
//           titleLng: Article.titleLng,
//           lastModifiedOn: Article.timestamps.lastModifiedOn,
//           categoryNameLng: Article.category.nameLng,
//           categoryName: Article.category.name,
//           writerName: Article.author.writerNames,
//           storyType: Article.storyType,
//           status: Article.status,
//           publishedDate: Article.timestamps.publishedOn,
//           draftedDate: Article.timestamps.lastModifiedOn,
//           scheduleDate: Article.timestamps.publishedOn,
//           picture: Article.postImg,
//           notifications: Article.notifications.map((data: any) => ({
//             sentOn: data.sentOn,
//             source: data.source
//           }))
//         }));
//         setData(fetchedData);
//         setTotalRecords(response.payload.paginationInfo?.total || 0);

//       } else {
//         message.error(response?.message)
//       }
//     } catch (error: any) {
//       message.error(error)
//     } finally {
//       setLoading(false);
//     }

//   };

//   const fetchStoryType = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `master-data/list/story-type`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//       if (response && response.status === 1 && response.payload) {
//         const StoryTypeData = response.payload.data.map((storyType: any) => {
//           const parsed = JSON.parse(storyType.description);
//           return {
//             storyTypeID: Number(parsed.code), // ✅ send this in filter
//             storyTypeName: storyType.name,
//             storyTypeNameHindi: storyType.nameLng,
//           };
//         });

//         setStoryType(StoryTypeData);
//       }
//     } catch (error: any) {
//       // message.error(error);
//     }
//   };

//   const fetchCategoryDropdown = async () => {
//     try {
//       setLoading(true);
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `category/list/basic`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });


//       if (response && response.status === 1 && response.payload) {
//         const fetchedParentData = response.payload.map((category: any) => ({
//           ID: String(category.ID),
//           name: category.name,
//           nameLng: category.nameLng ? category.nameLng : category.name
//         }));


//         setCategories(fetchedParentData)
//       } else {
//         console.error("Failed to fetch parentcategories.");
//       }
//     } catch (error) {
//       console.error("Error fetching parentcategories:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchWriterDropdown = async () => {
//     try {
//       setLoading(true);
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `writer/list/basic`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });


//       if (response && response.status === 1 && response.payload) {
//         const fetchedwriterData = response.payload.map((writer: any) => ({
//           ID: String(writer.ID),
//           name: writer.firstName + " " + writer.lastName,
//           nameLng: writer.firstNameLng + " " + writer.lastNameLng ? writer.firstNameLng + " " + writer.lastNameLng : writer.firstName + " " + writer.lastName
//         }));


//         setWriters(fetchedwriterData)
//       } else {
//         console.error("Failed to fetch parentcategories.");
//       }
//     } catch (error) {
//       console.error("Error fetching parentcategories:", error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const NotificationStatus = async (userId: number, newStatus: number) => {
//     try {
//       const response = await featuredFetch<ApiResult<{ message: string }>>({
//         input: `notification/send`,
//         init: {
//           method: 'POST',
//           headers: {
//             source: 'web',
//             'Content-Type': 'application/json',
//             Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
//           },
//           body: JSON.stringify({ sourceId: newStatus, storyId: userId }),
//         },
//       });

//       if (response?.status === 1) {
//         // message.success('Send notification successfully.');
//         message.success(response.message)
//         fetchArticles();
//       //  setButtonhide(true)
//       } else {
//         message.error(response?.message || 'Failed to Send notification');
//       }
//     } catch (error: any) {
//       message.error('Error updating status');
//     }
//   };

//   const columns: ColumnsType<Article> = [
//     {
//       title: "S. No",
//       dataIndex: "ID", key: "ID", width: "7%",
//       render: (_: any, __: Article, index: number) => {
//         return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
//       },
//     },

//     {
//       title: "Title",
//       dataIndex: "title",
//       key: "title",
//       width: "60%",
//       render: (_, record) => {
//         // ✅ Sirf available values ko filter karke join karein
//         const details = [
//           record.ID,
//           record.lastModifiedOn,
//           record.categoryNameLng,
//           record.categoryName,
//           record.storyType,
//           record.writerName,
//         ]
//           .filter(Boolean) // ❌ Null, undefined, empty string hata dega
//           .join(" | "); // ✅ Sirf available values ke beech "|" lagayega

//         return (
//           <div className="flex items-center gap-3">
//             <img
//               src={record.picture}
//               alt="News image"
//               className="w-44  rounded-md object-cover"
//               loading="lazy"
//               onError={(e) => {
//                 e.currentTarget.src = "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png";
//               }}
//             />
//             <div>
//               <div className="font-semibold text-gray-600">{record.titleLng}</div>
//               <div className="text-gray-600">{record.title}</div>
//               {/* ✅ Sirf agar `details` me kuch value ho tab dikhayega */}

//               {details && <div className="text-gray-900 mt-2">{details}</div>}
//             </div>
//           </div>
//         );
//       },
//     },

//     {
//       title: "Status",
//       dataIndex: "notifications",
//       key: "notifications",
//       width: "20%",
//       render: (_, record: any) => {
//         const notifications = record.notifications || [];

//         // Helper to get date from source
//         const getDateBySource = (source: string) => {
//           const entry = notifications.find((n: any) => n.source === source);
//           if (!entry || !entry.sentOn) return "Not sent yet";

//           const date = new Date(entry.sentOn * 1000);
//           return date.toLocaleString("en-IN", {
//             day: "2-digit",
//             month: "short",
//             year: "numeric",
//             hour: "2-digit",
//             minute: "2-digit",
//             hour12: true,
//           });
//         };

//         return (
//           <div className="p-2 text-xs text-left border rounded font-semibold space-y-1 bg-[#FCE9E6] border-red-400">
//             <div className="flex justify-between">
//               <span className="w-20">Web:</span>
//               <div className="w-full text-left"><span className="text-gray-600">{getDateBySource("Web")}</span></div>
//             </div>
//             <div className="flex justify-between">
//               <span className="w-20">Android:</span>
//               <div className="w-full text-left "><span className="text-gray-600 ">{getDateBySource("Android")}</span></div>
//             </div>
//             <div className="flex justify-between">
//               <span className="w-20">iOS:</span>
//               <div className="w-full text-left"><span className="text-gray-600">{getDateBySource("iOS")}</span></div>

//             </div>
//           </div>
//         );
//       },
//     },

// {
//   title: 'Action',
//   key: 'action',
//   width: '28',
//   align: 'center',
//   render: (_, record) => {
//     // Check which notifications have already been sent for this article
//     const sentSources = record.notifications?.map(n => n.source) || [];
    
//     const menu = (
//       <Menu>
//         <Menu.Item 
//           key="web"
//           disabled={sentSources.includes("Web")}
//         >
//           <Popconfirm
//             title="Are you want to send notification for web ?"
//             onConfirm={() => NotificationStatus(record.ID, 1)}
//             okText="Yes"
//             cancelText="No"
//             okButtonProps={{ danger: true }}
//             disabled={sentSources.includes("Web")}
//           >
//             <div className="flex items-center">  
//               <CiGlobe className="mt-1 mr-2 fill-blue-600" /> 
//               Web
//               {/* {sentSources.includes("Web")} */}
//             </div>
//           </Popconfirm>
//         </Menu.Item>
//         <Menu.Item 
//           key="android"
//           disabled={sentSources.includes("Android")}
//         >
//           <Popconfirm
//             title="Are you want to send notification for Android ?"
//             onConfirm={() => NotificationStatus(record.ID, 2)}
//             okText="Yes"
//             cancelText="No"
//             okButtonProps={{ danger: true }}
//             disabled={sentSources.includes("Android")}
//           >
//             <div className="flex items-center">
//               <FcAndroidOs className="mt-1 mr-2" /> 
//               Android
//               {/* {sentSources.includes("Android")} */}
//             </div>
//           </Popconfirm>
//         </Menu.Item>
//         <Menu.Item 
//           key="iOS"
//           disabled={sentSources.includes("iOS")}
//         >
//           <Popconfirm
//             title="Are you want to send notification for iOS ?"
//             onConfirm={() => NotificationStatus(record.ID, 3)}
//             okText="Yes"
//             cancelText="No"
//             okButtonProps={{ danger: true }}
//             disabled={sentSources.includes("iOS")}
//           >
//             <div className="flex items-center">
//               <FaApple className="mt-1 mr-2" /> 
//               iOS
//               {/* {sentSources.includes("iOS")} */}
//             </div>
//           </Popconfirm>
//         </Menu.Item>
//       </Menu>
//     );
    
//     return (
//       <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
//         <Button
//           type="text"
//           icon={<EllipsisOutlined rotate={90} />}
//           className="bg-gray-100 hover:bg-gray-200"
//         />
//       </Dropdown>
//     );
//   },
// }
//    ];

//   return (
//     <>
//       {checkPermission("users", "aView") ? (
//         <div className="bg-gray-100 ">
//           <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><GiNewspaper /> News & Articles</h1>
//           <div className="bg-white p-5 rounded-md shadow-md">
//             {/* Search and Add Button */}
//             <div className="flex items-center mb-4">
//               <Input
//                 placeholder="Search here"
//                 className="w-full lg:w-[36.7%] rounded-md"
//                 prefix={<SearchOutlined />}
//                 value={query}
//                 onChange={(e) => setQuery(e.target.value)}
//                 onPressEnter={handleSearch}
//                 onClear={handleClear}
//                 allowClear
//               />
//             </div>

//             {/* Filters */}

//             <div className="flex justify-between items-center  mb-4">
//               <Space>
//                 <Select
//                   placeholder="Choose Category"
//                   allowClear
//                   className="w-44"
//                   value={category || undefined} 

//                   onChange={(newCategory) => {
//                     setCategory(newCategory || "", { shallow: true });
//                     setPage(1); 

//                   }}
//                   showSearch
//                   optionFilterProp="children"
//                   filterOption={(input: string, option: any) =>
//                     option?.children?.toString().toLowerCase().includes(input.toLowerCase())
//                   }
//                 >
//                   {categories.map((category) => (
//                     <Select.Option key={category.ID} value={category.ID}>
//                       {category.name}
//                     </Select.Option>
//                   ))}
//                 </Select>

//                 <Select
//                   placeholder="Choose Author"
//                   allowClear
//                   className="w-44"
//                   value={writers.find((w: any) => w.ID === author)?.ID || undefined} 
//                   onChange={(newAuthor: any) => {
//                     setAuthor(newAuthor || "", { shallow: true });
//                     setPage(1); 
//                   }}

//                   showSearch
//                   optionFilterProp="children"
//                   filterOption={(input: string, option: any) =>
//                     option?.children?.toString().toLowerCase().includes(input.toLowerCase())
//                   }
//                 >
//                   {writers.map((writer) => (
//                     <Select.Option key={writer.ID} value={writer.ID}>
//                       {writer.name}
//                       {/* {writer.nameLng} */}
//                     </Select.Option>
//                   ))}
//                 </Select>

//                 <Select
//                   placeholder="Choose Story Type"
//                   allowClear
//                   className="w-44"
//                   showSearch
//                   value={storyTypeFilter === "" ? undefined : storyTypeFilter}
//                   onChange={(newStoryType) => {
//                     setStoryTypeFilter(newStoryType ?? "");
//                     setPage(1);
//                   }}
//                   filterOption={(input, option: any) => {
//                     const children = option.children;
//                     const text = React.Children.toArray(children)
//                       .map(child => {
//                         if (typeof child === "string" || typeof child === "number") return child.toString();
//                         if (React.isValidElement(child) && child.props.children) return child.props.children.toString();
//                         return "";
//                       })
//                       .join(" ")
//                       .toLowerCase();

//                     return text.includes(input.toLowerCase());
//                   }}
//                 >
//                   {storyType?.map((strtype) => (
//                     <Select.Option key={strtype.storyTypeID} value={strtype.storyTypeID}>
//                       {/* <span className="text-sm">{strtype.storyTypeNameHindi}</span> */}
//                       <span className="">{strtype.storyTypeName}</span>
//                     </Select.Option>
//                   ))}
//                 </Select>
//               </Space>

//               <Space className="ml-2">
//                 <DatePicker.RangePicker
//                   format="DD-MM-YYYY"
//                   onChange={handleDateChange}
//                   value={
//                     startDate && endDate
//                       ? [dayjs(startDate, "DD-MM-YYYY"), dayjs(endDate, "DD-MM-YYYY")]
//                       : null
//                   }
//                   allowClear
//                 />
//               </Space>
//             </div>

//             <Table
//               className="border rounded-md"
//               columns={columns}
//               dataSource={data}
//               loading={{
//                 spinning: loading,
//                 indicator: <Spin indicator={redLoaderIcon} />,
//               }}
//               rowKey="ID"
//               pagination={{
//                 current: page,
//                 pageSize: pageSize,
//                 total: totalRecords,
//                 showSizeChanger: true,
//                 pageSizeOptions: ["10", "20", "50", "100"],
//                 showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
//                 onChange: (newPage, newSize) => {
//                   setData([]);
//                   setPage(newPage);
//                   setPageSize(newSize);
//                 },
//               }}
//               rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
//               bordered={false}
//             />
//           </div>

//         </div>
//       ) : (
//         <div className="h-full flex justify-center items-center">
//           <Permissiondenied />
//         </div>
//       )}
//     </>
//   );
// }



import React, { useEffect, useState } from "react";
import { Table, Input, Space, DatePicker, Select, message, Spin, Button, Menu, Popconfirm, Dropdown, } from "antd";
import { SearchOutlined, LoadingOutlined, EllipsisOutlined, } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { parseAsString, useQueryState } from "nuqs";
import { GiNewspaper } from "react-icons/gi";
import dayjs from "dayjs"; 
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import Permissiondenied from "../notFound/Permissiondenied";
import { FcAndroidOs } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { CiGlobe } from "react-icons/ci";
import { MdNotificationsActive } from "react-icons/md";

interface AnimatedNotificationProps {
  visible: boolean;
  startPosition: { x: number; y: number };
  onComplete: () => void;
  icon: React.ReactNode;
}

const AnimatedNotification: React.FC<AnimatedNotificationProps> = ({ 
  visible, 
  startPosition, 
  onComplete,
  icon 
}) => {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        onComplete();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [visible, onComplete]);

  if (!visible) return null;

  return (
    <div 
      className="fixed z-50"
      style={{
        // left: `${startPosition.x}px`,
        top: `${startPosition.y}px`,
        right: `50px`,
      }}
    >
      <div className="animate-send-notification">
        {icon}
      </div>
    </div>
  );
};

interface Notification {
  sentOn: number;
  source: string;
}

interface Article {
  ID: number;
  title: string;
  titleLng: string;
  category: string;
  author: string;
  status: string;
  lastModifiedOn: string;
  categoryName: string;
  categoryNameLng: string;
  writerName: string;
  storyType: string
  publishedDate: string
  draftedDate: string
  scheduleDate: string
  picture: string
    notifications: Notification[];
}

export default function Index() {
  const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
  const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
  const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });
  const [author, setAuthor] = useQueryState("author", { history: "push", defaultValue: "" });
  const [category, setCategory] = useQueryState("category", { history: "push", defaultValue: "" });
  const [storyTypeFilter, setStoryTypeFilter] = useQueryState("storyTypeFilter", {
    history: "push",
    defaultValue: "", // default empty string like category
  });
  const [storyType, setStoryType] = useState<{ storyTypeID: number; storyTypeName: string; storyTypeNameHindi: string; }[]>([]);
  const { checkPermission } = usePermissions();
  const [data, setData] = useState<Article[]>([]);
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
  const [categories, setCategories] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
  const [writers, setWriters] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [startDate, setStartDate] = useQueryState(
    "startDate",
    parseAsString.withDefault("")
  );
  const [endDate, setEndDate] = useQueryState(
    "endDate",
    parseAsString.withDefault("")
  );
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState<boolean>(false);
  console.log(loading)

  const [animatingNotification, setAnimatingNotification] = useState(false);
const [animationPosition, setAnimationPosition] = useState({ x: 0, y: 0 });
const [currentNotificationType, setCurrentNotificationType] = useState<'web' | 'android' | 'ios'>('web');

// Add this useEffect for the animation styles
useEffect(() => {
  const style = document.createElement('style');
  style.innerHTML = `
    @keyframes send-notification {
      0% {
        transform: scale(1) translateY(0);
        opacity: 1;
      }
      50% {
        transform: scale(1.5) translateY(-20px);
        opacity: 0.8;
      }
      100% {
        transform: scale(1) translateY(-100px) translateX(100px);
        opacity: 0;
      }
    }
    .animate-send-notification {
      animation: send-notification 1.5s forwards;
    }
  `;
  document.head.appendChild(style);
  return () => {
    document.head.removeChild(style);
  };
}, []);

// Modify the NotificationStatus function to trigger animation
const NotificationStatus = async (userId: number, newStatus: number, event: React.MouseEvent) => {
  // Set notification type based on status
  const notificationType = newStatus === 1 ? 'web' : newStatus === 2 ? 'android' : 'ios';
  setCurrentNotificationType(notificationType);
  
  // Get button position for animation
  const buttonRect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  setAnimationPosition({
    x: buttonRect.left,
    y: buttonRect.top,
  });

  try {
    const response = await featuredFetch<ApiResult<{ message: string }>>({
      input: `notification/send`,
      init: {
        method: 'POST',
        headers: {
          source: 'web',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
        },
        body: JSON.stringify({ sourceId: newStatus, storyId: userId }),
      },
    });

    if (response?.status === 1) {
      // Start animation
      setAnimatingNotification(true);
      
      // Wait for animation to complete then show success message
      setTimeout(() => {
        message.success(response.message);
        fetchArticles();
      }, 1000);
    } else {
      message.error(response?.message || 'Failed to Send notification');
    }
  } catch (error: any) {
    message.error('Error updating status');
  }
};

  const handleSearch = () => {
    setSearch(query);
    setPage(1)

  };
  const handleClear = () => {
    setQuery("");
    setSearch("");
  };

  const handleDateChange = (dates: any) => {
    if (dates) {
      setStartDate(dayjs(dates[0]).format("DD-MM-YYYY"));
      setEndDate(dayjs(dates[1]).format("DD-MM-YYYY"));
    } else {
      setStartDate(null);
      setEndDate(null);
    }
    setPage(1); // 👈 Reset to first page on date filter change

  };

  useEffect(() => {
    if (search) {
      setQuery(search || ""); 
    }
    fetchArticles();
    fetchCategoryDropdown()
    fetchWriterDropdown()
    fetchStoryType()
  }, [page, pageSize, search, author, category, startDate, endDate, storyTypeFilter]);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setData([]);
      const query = createQueryString({
        page,
        recPerPage: pageSize,
        q: search,
        // orderBy,
        author,
        status: "publish",
        categoryId: category,
        startDate,
        endDate,
        storyType: storyTypeFilter

      });

      const response = await featuredFetch<ApiResult<any>>({
        input: `article/list/published?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });


      if (response && response.status === 1 && response.payload) {
        const fetchedData: Article[] = response.payload.data.map((Article: any) => ({
          ID: Article.ID,
          title: Article.title,
          titleLng: Article.titleLng,
          lastModifiedOn: Article.timestamps.lastModifiedOn,
          categoryNameLng: Article.category.nameLng,
          categoryName: Article.category.name,
          writerName: Article.author.writerNames,
          storyType: Article.storyType,
          status: Article.status,
          publishedDate: Article.timestamps.publishedOn,
          draftedDate: Article.timestamps.lastModifiedOn,
          scheduleDate: Article.timestamps.publishedOn,
          picture: Article.postImg,
          notifications: Article.notifications.map((data: any) => ({
            sentOn: data.sentOn,
            source: data.source
          }))
        }));
        setData(fetchedData);
        setTotalRecords(response.payload.paginationInfo?.total || 0);

      } else {
        message.error(response?.message)
      }
    } catch (error: any) {
      message.error(error)
    } finally {
      setLoading(false);
    }

  };

  const fetchStoryType = async () => {
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `master-data/list/story-type`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response && response.status === 1 && response.payload) {
        const StoryTypeData = response.payload.data.map((storyType: any) => {
          const parsed = JSON.parse(storyType.description);
          return {
            storyTypeID: Number(parsed.code), // ✅ send this in filter
            storyTypeName: storyType.name,
            storyTypeNameHindi: storyType.nameLng,
          };
        });

        setStoryType(StoryTypeData);
      }
    } catch (error: any) {
      // message.error(error);
    }
  };

  const fetchCategoryDropdown = async () => {
    try {
      setLoading(true);
      const response = await featuredFetch<ApiResult<any>>({
        input: `category/list/basic`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });


      if (response && response.status === 1 && response.payload) {
        const fetchedParentData = response.payload.map((category: any) => ({
          ID: String(category.ID),
          name: category.name,
          nameLng: category.nameLng ? category.nameLng : category.name
        }));


        setCategories(fetchedParentData)
      } else {
        console.error("Failed to fetch parentcategories.");
      }
    } catch (error) {
      console.error("Error fetching parentcategories:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWriterDropdown = async () => {
    try {
      setLoading(true);
      const response = await featuredFetch<ApiResult<any>>({
        input: `writer/list/basic`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });


      if (response && response.status === 1 && response.payload) {
        const fetchedwriterData = response.payload.map((writer: any) => ({
          ID: String(writer.ID),
          name: writer.firstName + " " + writer.lastName,
          nameLng: writer.firstNameLng + " " + writer.lastNameLng ? writer.firstNameLng + " " + writer.lastNameLng : writer.firstName + " " + writer.lastName
        }));


        setWriters(fetchedwriterData)
      } else {
        console.error("Failed to fetch parentcategories.");
      }
    } catch (error) {
      console.error("Error fetching parentcategories:", error);
    } finally {
      setLoading(false);
    }
  };


  const columns: ColumnsType<Article> = [
    {
      title: "S. No",
      dataIndex: "ID", key: "ID", width: "7%",
      render: (_: any, __: Article, index: number) => {
        return (page - 1) * pageSize + index + 1; // Adjust serial number based on current page and page size
      },
    },

    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: "60%",
      render: (_, record) => {
        // ✅ Sirf available values ko filter karke join karein
        const details = [
          record.ID,
          record.lastModifiedOn,
          record.categoryNameLng,
          record.categoryName,
          record.storyType,
          record.writerName,
        ]
          .filter(Boolean) // ❌ Null, undefined, empty string hata dega
          .join(" | "); // ✅ Sirf available values ke beech "|" lagayega

        return (
          <div className="flex items-center gap-3">
            <img
              src={record.picture}
              alt="News image"
              className="w-44  rounded-md object-cover"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png";
              }}
            />
            <div>
              <div className="font-semibold text-gray-600">{record.titleLng}</div>
              <div className="text-gray-600">{record.title}</div>
              {/* ✅ Sirf agar `details` me kuch value ho tab dikhayega */}

              {details && <div className="text-gray-900 mt-2">{details}</div>}
            </div>
          </div>
        );
      },
    },

    {
      title: "Status",
      dataIndex: "notifications",
      key: "notifications",
      width: "20%",
      render: (_, record: any) => {
        const notifications = record.notifications || [];

        // Helper to get date from source
        const getDateBySource = (source: string) => {
          const entry = notifications.find((n: any) => n.source === source);
          if (!entry || !entry.sentOn) return "Not sent yet";

          const date = new Date(entry.sentOn * 1000);
          return date.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          });
        };

        return (
          <div className="p-2 text-xs text-left border rounded font-semibold space-y-1 bg-[#FCE9E6] border-red-400">
            <div className="flex justify-between">
              <span className="w-20">Web:</span>
              <div className="w-full text-left"><span className="text-gray-600">{getDateBySource("Web")}</span></div>
            </div>
            <div className="flex justify-between">
              <span className="w-20">Android:</span>
              <div className="w-full text-left "><span className="text-gray-600 ">{getDateBySource("Android")}</span></div>
            </div>
            <div className="flex justify-between">
              <span className="w-20">iOS:</span>
              <div className="w-full text-left"><span className="text-gray-600">{getDateBySource("iOS")}</span></div>

            </div>
          </div>
        );
      },
    },

   {
    title: 'Action',
    key: 'action',
    width: '28',
    align: 'center',
    render: (_, record) => {
      const sentSources = record.notifications?.map(n => n.source) || [];
      const menu = (
        <Menu>
          <Menu.Item key="web" disabled={sentSources.includes("Web")}>
            <Popconfirm
              title="Are you want to send notification for web ?"
              onConfirm={(e) => NotificationStatus(record.ID, 1, e as React.MouseEvent)}
              okText="Yes"
              cancelText="No"
              okButtonProps={{ danger: true }}
              disabled={sentSources.includes("Web")}
            >
              <div className="flex">  
                <CiGlobe className="mt-1 mr-2 fill-blue-600" /> Web
              </div>
            </Popconfirm>
          </Menu.Item>
          <Menu.Item key="android"  disabled={sentSources.includes("Android")}>
            <Popconfirm
              title="Are you want to send notification for Android ?"
              onConfirm={(e) => NotificationStatus(record.ID, 2, e as React.MouseEvent)}
              okText="Yes"
              cancelText="No"
              okButtonProps={{ danger: true }}
               disabled={sentSources.includes("Android")}
            >
              <div className="flex">  
                <FcAndroidOs className="mt-1 mr-2" /> Android
              </div>
            </Popconfirm>
          </Menu.Item>
          <Menu.Item key="iOS" disabled={sentSources.includes("iOS")}>
            <Popconfirm
              title="Are you want to send notification for iOS ?"
              onConfirm={(e) => NotificationStatus(record.ID, 3, e as React.MouseEvent)}
              okText="Yes"
              cancelText="No"
              okButtonProps={{ danger: true }}
              disabled={sentSources.includes("iOS")}
            >
              <div className="flex">  
                <FaApple className="mt-1 mr-2" /> iOS
              </div>
            </Popconfirm>
          </Menu.Item>
        </Menu>
      );
      return (
        <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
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
      {checkPermission("news-and-article-notification", "aView") ? (
        <div className="bg-gray-100 ">
          <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><GiNewspaper /> News & Articles</h1>
          <div className="bg-white p-5 rounded-md shadow-md">
            {/* Search and Add Button */}
            <div className="flex items-center mb-4">
              <Input
                placeholder="Search here"
                className="w-full lg:w-[36.7%] rounded-md"
                prefix={<SearchOutlined />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onPressEnter={handleSearch}
                onClear={handleClear}
                allowClear
              />
            </div>
            {/* Filters */}
            <div className="flex justify-between items-center  mb-4">
              <Space>
                <Select
                  placeholder="Choose Category"
                  allowClear
                  className="w-44"
                  value={category || undefined} 

                  onChange={(newCategory) => {
                    setCategory(newCategory || "", { shallow: true });
                    setPage(1); 

                  }}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input: string, option: any) =>
                    option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {categories.map((category) => (
                    <Select.Option key={category.ID} value={category.ID}>
                      {category.name}
                    </Select.Option>
                  ))}
                </Select>

                <Select
                  placeholder="Choose Author"
                  allowClear
                  className="w-44"
                  value={writers.find((w: any) => w.ID === author)?.ID || undefined} 
                  onChange={(newAuthor: any) => {
                    setAuthor(newAuthor || "", { shallow: true });
                    setPage(1); 
                  }}

                  showSearch
                  optionFilterProp="children"
                  filterOption={(input: string, option: any) =>
                    option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {writers.map((writer) => (
                    <Select.Option key={writer.ID} value={writer.ID}>
                      {writer.name}
                      {/* {writer.nameLng} */}
                    </Select.Option>
                  ))}
                </Select>

                <Select
                  placeholder="Choose Story Type"
                  allowClear
                  className="w-44"
                  showSearch
                  value={storyTypeFilter === "" ? undefined : storyTypeFilter}
                  onChange={(newStoryType) => {
                    setStoryTypeFilter(newStoryType ?? "");
                    setPage(1);
                  }}
                  filterOption={(input, option: any) => {
                    const children = option.children;
                    const text = React.Children.toArray(children)
                      .map(child => {
                        if (typeof child === "string" || typeof child === "number") return child.toString();
                        if (React.isValidElement(child) && child.props.children) return child.props.children.toString();
                        return "";
                      })
                      .join(" ")
                      .toLowerCase();

                    return text.includes(input.toLowerCase());
                  }}
                >
                  {storyType?.map((strtype) => (
                    <Select.Option key={strtype.storyTypeID} value={strtype.storyTypeID}>
                      {/* <span className="text-sm">{strtype.storyTypeNameHindi}</span> */}
                      <span className="">{strtype.storyTypeName}</span>
                    </Select.Option>
                  ))}
                </Select>
              </Space>

              <Space className="ml-2">
                <DatePicker.RangePicker
                  format="DD-MM-YYYY"
                  onChange={handleDateChange}
                  value={
                    startDate && endDate
                      ? [dayjs(startDate, "DD-MM-YYYY"), dayjs(endDate, "DD-MM-YYYY")]
                      : null
                  }
                  allowClear
                />
              </Space>
            </div>

            <Table
              className="border rounded-md"
              columns={columns}
              dataSource={data}
              loading={{
                spinning: loading,
                indicator: <Spin indicator={redLoaderIcon} />,
              }}
              rowKey="ID"
              pagination={{
                current: page,
                pageSize: pageSize,
                total: totalRecords,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
                onChange: (newPage, newSize) => {
                  setData([]);
                  setPage(newPage);
                  setPageSize(newSize);
                },
              }}
              rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
              bordered={false}
            />
            
          </div>
        </div>
      ) : (
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )}
          {/* Animated notification component */}
    <AnimatedNotification 
      visible={animatingNotification} 
      startPosition={animationPosition}
      onComplete={() => setAnimatingNotification(false)}
      icon={
        currentNotificationType === 'web' ? 
          <MdNotificationsActive className="text-2xl text-green-600" /> :
        currentNotificationType === 'android' ? 
          <MdNotificationsActive  className="text-2xl text-green-600" /> : 
          <MdNotificationsActive className="text-2xl text-green-600 " />
      }
    />
    </>
  );
}
