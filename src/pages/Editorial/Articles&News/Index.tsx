// import { useEffect, useRef, useState } from "react";
// import { Table, Button, Input, Space, DatePicker, Select, Dropdown, Menu, message, Spin, Popconfirm, } from "antd";
// import { SearchOutlined, PlusOutlined, EllipsisOutlined, EditOutlined, DeleteOutlined, LoadingOutlined, } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// import { Link, useNavigate, } from "react-router-dom";

// import { useQueryState, parseAsString } from "nuqs";
// import { createQueryString, usePermissions } from "../../../utils/helpers";
// import featuredFetch from "../../../utils/featured-fetch";
// import { ApiResult } from "../../../utils/api-common";
// import Permissiondenied from "../../notFound/Permissiondenied";
// import { GiNewspaper } from "react-icons/gi";
// import { SiNginxproxymanager } from "react-icons/si";
// import dayjs from "dayjs"; // ✅ Ensure you have `dayjs` installed for date formatting


// interface Article {
//   ID: string;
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
//   picture?: string;
//   // currentAccessName: string
//   // currentAccessID: Number



// }

// export default function ArticlesAndNews() {

//   const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
//   const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
//   const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

//   const [author, setAuthor] = useQueryState("author", { history: "push", defaultValue: "" });
//   const [category, setCategory] = useQueryState("category", { history: "push", defaultValue: "" });
//   const [statusList, setStatusList] = useQueryState("statusList", { history: "push" });

//   const [data, setData] = useState<Article[]>([]);

//   const [loading, setLoading] = useState<boolean>(false);
//   const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
//   const [categories, setCategories] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
//   const [writers, setWriters] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
//   const [status, setStatus] = useState<{ value: string; label: string; }[]>([]);
//   const { checkPermission } = usePermissions();
//   const [accessedArticles, setAccessedArticles] = useState<Record<number, string>>({});

//   const [totalRecords, setTotalRecords] = useState<number>(0);
//   const [userID, setUserID] = useState<number>(0);
//   const [canAccess, setCanAccess] = useState(false);
//   const [selectedArticle, setSelectedArticle] = useState<any>(null);
//   const navigate = useNavigate();
//   const tableTopRef = useRef<HTMLDivElement | null>(null);

//   useEffect(() => {
//     const userInfo = localStorage.getItem("CMS_USERINFO")
//     const userData = JSON.parse(userInfo || "")
//     setUserID(userData.ID)
//   }, [])



//   const [query, setQuery] = useState("");
//   const handleSearch = () => {
//     setSearch(query);
  
//   };
//   const handleClear = () => {
//     setQuery("");
//     setSearch("");
//   };


//   const [startDate, setStartDate] = useQueryState(
//     "startDate",
//     parseAsString.withDefault("")
//   );

//   const [endDate, setEndDate] = useQueryState(
//     "endDate",
//     parseAsString.withDefault("")
//   );



//   const fetchArticles = async () => {
//     try {
//       setLoading(true);
//       setData([]);
//       setPage(1)

//       const query = createQueryString({
//         page,
//         recPerPage: pageSize,
//         q: search,
//         author,
//         status: statusList,
//         categoryId: category,
//         startDate,
//         endDate
//       });

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/list?${query}`,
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
//           // currentAccessName: Article.access.accessorName,
//           // currentAccessID: Article.access.currAccessedBy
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






//   useEffect(() => {
//     if (search) {
//       setQuery(search || "");
//     }
//     fetchArticles();
//     fetchCategoryDropdown()
//     fetchWriterDropdown()
//     fetchStatusDropdown()


//   }, [page, pageSize, search, author, category, statusList, startDate, endDate]);


//   const fetchCurrentlyAccessed = async () => {
//     try {
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/accessed`,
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
//         const accessedMap: Record<number, string> = {};

//         if (Array.isArray(response.payload) && response.payload.length > 0) {
//           response.payload.forEach((article: any) => {
//             accessedMap[article.storyId] = article.accessorName;
//           });
//         }

//         setAccessedArticles(accessedMap); // Ensure state updates
//       } else {
//         setAccessedArticles({}); // Reset state if no data
//       }
//     } catch (error) {
//       // console.error("Error fetching accessed articles:", error);
//       setAccessedArticles({}); // Ensure state is empty on error
//     }
//   };



//   // ✅ Fetch accessed articles every 10 seconds
//   useEffect(() => {
//     fetchCurrentlyAccessed(); // Initial fetch
//     const interval = setInterval(fetchCurrentlyAccessed, 5000);
//     return () => clearInterval(interval); // Cleanup on unmount
//   }, []);


//   const handleDateChange = (dates: any) => {
//     if (dates) {
//       setStartDate(dayjs(dates[0]).format("DD-MM-YYYY"));
//       setEndDate(dayjs(dates[1]).format("DD-MM-YYYY"));
//     } else {
//       setStartDate(null);
//       setEndDate(null);
//     }
//   };

//   const handleDelete = async (articleId: any) => {

//     try {
//       const token = localStorage.getItem("CMS_TOKEN");

//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/${articleId.ID}/delete`, // API URL
//         init: {
//           method: "DELETE",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//         },
//       });

//       if (response && response.status === 1) {
//         setData((prevData) => prevData.filter((item) => item.ID !== articleId.ID));
//         message.success(response.message || "Category deleted successfully.");
//       }
//     } catch (error: any) {
//       message.error(error);
//     }
//     fetchArticles();
//   }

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
//           // ID: category.ID,
//           ID: String(category.ID),
//           name: category.name,
//           nameLng: category.nameLng ? category.nameLng : category.name
//         }));


//         setCategories(fetchedParentData)
//       }
//     } catch (error: any) {
//       console.error(error);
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
//           // ID: writer.ID,
//           ID: String(writer.ID),
//           name: writer.firstName + " " + writer.lastName,
//           nameLng: writer.firstNameLng + " " + writer.lastNameLng ? writer.firstNameLng + " " + writer.lastNameLng : writer.firstName + " " + writer.lastName
//         }));


//         setWriters(fetchedwriterData)
//       } 
//     } catch (error: any) {
//       console.error(error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchStatusDropdown = async () => {
//     try {
//       setLoading(true);
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `article/list/status`,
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
//         const fetchedStatusData = response.payload.map((status: any) => ({
//           // value: status.value,
//           value: String(status.value), // 👈 string conversion if needed
//           label: status.label,
//         }));


//         setStatus(fetchedStatusData)
//       } 
//     } catch (error) {
//       console.error("Error fetching parentcategories:", error);
//     } finally {
//       setLoading(false);
//     }
//   };





//   const handleCheckAccess = async (article: any) => {
//     try {
//       const token = localStorage.getItem("CMS_TOKEN");

//       const res = await featuredFetch<ApiResult<any>>({
//         input: `article/${article.ID}/check/story-access`,
//         init: {
//           method: "GET",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${token}`,
//             source: "web-admin",
//           },
//         },
//       });
//       if (res && res.status === 1) {
//         if (res.payload.canAccess) {
//           setCanAccess(true);
//           setSelectedArticle(article); // Store the article in state
//         } else {
//           message.error(res.payload.errorMessage);
//         }
//       }
//     } catch (error: any) {
//       message.error(error);
//     }
//   };


//   useEffect(() => {
//     if (canAccess && selectedArticle) {
//       navigate(`/editorial/articles-news/edit-post/?storyId=${selectedArticle.ID}`);
//     }
//   }, [canAccess, selectedArticle, navigate]);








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
//       render: (_, record: any) => {
//         // ✅ Sirf available values ko filter karke join karein
//         const details = [
//           record.ID,
//           record.lastModifiedOn,
//           record.categoryNameLng,
//           record.categoryName,
//           record.storyType,
//           record.writerName,
//         ]
//           .filter(Boolean)
//           .join(" | ");

//         return (
//           <div className="flex items-center gap-3">
//             <img
//               src={record.picture}
//               alt="News image"
//               className="w-40  rounded-md object-cover"
//               loading="lazy"
//               onError={(e) => {
//                 e.currentTarget.src = "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png";
//               }}
//             />
//             <div>
//               <div className="font-semibold text-gray-600">{record.titleLng}</div>
//               <div className="text-gray-600">{record.title}</div>
//               {details && <div className="text-gray-800 mt-2 text-xs font-semibold">{details}</div>}

//               {accessedArticles[record.ID] && userID !== record.currentAccessID && (
//                 <div className="bg-red-100 text-red-700 border-red-300 text-xs p-1 mt-2 border rounded font-semibold w-fit">
//                   Currently Accessed by {accessedArticles[record.ID]}
//                 </div>
//               )}
//             </div>
//           </div>
//         );
//       },
//     },

//     {
//       title: "Status",
//       dataIndex: "status",
//       key: "status",
//       width: "12%",
//       align: "center",
//       render: (_, record) => {
//         const isPublished = record.status === "Published";
//         const isScheduled = record.status === "Scheduled";

//         const bgColor = isPublished
//           ? "bg-green-100 text-green-700 border-green-300"
//           : isScheduled
//             ? "bg-yellow-100 text-yellow-700 border-yellow-300"
//             : "bg-orange-100 text-orange-700 border-orange-300";

//         const displayDate = isPublished
//           ? record.publishedDate
//           : isScheduled
//             ? record.scheduleDate
//             : record.draftedDate;
//         return (
//           <span className={`p-1  text-xs text-center   border rounded flex flex-col justify-start font-semibold ${bgColor}`}>
//             {record.status}
//             {displayDate && <span className="  text-gray-600   ">{displayDate}</span>}
//           </span>
//         );
//       },
//     },

//     {
//       title: "Action",
//       key: "action",
//       width: "8%",
//       align: "center",
//       render: (_, record) => {

//         const canEdit = checkPermission("news-and-articles", "aEdit");
//         const canDelete = checkPermission("news-and-articles", "aDelete");

//         const menu = (
//           <Menu>
//             {canEdit && (
//               <Menu.Item
//                 key="edit"
//               >
//                 <button className="w-full flex gap-2" onClick={() => handleCheckAccess(record)}> <EditOutlined />Edit</button>
//               </Menu.Item>
//             )}
//             <Menu.Item key="correction-log" icon={<SiNginxproxymanager />} >

//               <Link to={`/editorial/articles-news/correction-log?storyId=${record.ID}`}
//               >
//                 Correction Log
//               </Link>
//             </Menu.Item>

//             {canDelete && (

//               <Popconfirm
//                 title="Are you sure you want to delete this category?"
//                 onConfirm={() => handleDelete(record)} // Corrected parameter
//                 okText="Yes"
//                 cancelText="No"
//                 okButtonProps={{ danger: true }}
//               >
//                 <button
//                   className={`w-full flex gap-2 ${record.status === "Published"
//                     ? "text-gray-400 cursor-not-allowed border-gray-400"
//                     : "text-[#dc2626] hover:border-[#dc2626] hover:border"
//                     } pl-3 p-1 rounded-[4px] mt-1`}
//                   disabled={record.status === "Published"} // ✅ Disable button
//                 >
//                   <DeleteOutlined /> Delete
//                 </button>
//               </Popconfirm>

//             )}
//           </Menu>
//         );

//         return (
//           <Dropdown overlay={menu} trigger={['click']} placement="bottomLeft">
//             <Button
//               type="text"
//               icon={<EllipsisOutlined rotate={90} />} // Vertical three dots
//               className="bg-gray-100 hover:bg-gray-200"
//             />
//           </Dropdown>
//         );
//       },
//     }
//   ]

  

//   return (
//     <>

//       {checkPermission("news-and-articles", "aView") ? (
//         <div className="bg-gray-100  " ref={tableTopRef}>
//           <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><GiNewspaper /> News & Articles</h1>

//           <div className="bg-white p-5 rounded-md shadow-md ">
//             {/* Search and Add Button */}
//             <div className="flex justify-between items-center mb-4" >

//               <Input
//                 placeholder="Search here"
//                 className="w-full lg:w-1/4 rounded-md"
//                 prefix={<SearchOutlined />}
//                 value={query}
//                 onChange={(e) => setQuery(e.target.value)}
//                 onPressEnter={handleSearch}
//                 onClear={handleClear}
//                 allowClear
//               />

//               {checkPermission("news-and-articles", "aAdd") && (

//                 <Link to={"/editorial/articles-news/add-new-post"}>
//                   <button className="btn ">
//                     <PlusOutlined /> Add
//                   </button>
//                 </Link>
//               )}

//             </div>

//             {/* Filters */}
//             <div className="flex justify-between items-center flex-wrap mb-4">
//               <Space>

//                 <Select
//                   placeholder="All Categories"
//                   allowClear
//                   className="w-48"
//                   value={category || undefined} // set selected value

//                   onChange={(newCategory) => {
//                     setCategory(newCategory || "", { shallow: true });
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
//                   className="w-48"
//                   value={writers.find((w: any) => w.ID === author)?.ID || undefined} // 👈 match author ID from URL

//                   onChange={(newAuthor: any) => {
//                     setAuthor(newAuthor || "", { shallow: true });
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
//                   placeholder="All Status"
//                   className="w-48"
//                   allowClear
//                   value={status.find((s) => s.value === statusList)?.value || undefined} // 👈 handles refresh + matching

//                   onChange={(newStatus) => {
//                     setStatusList(newStatus || null, { shallow: true });
//                   }}
//                   showSearch
//                   optionFilterProp="children"
//                   filterOption={(input: string, option: any) =>
//                     option?.children?.toString().toLowerCase().includes(input.toLowerCase())
//                   }
//                 >
//                   {status.map((status) => (
//                     <Select.Option key={status.value} value={status.value}>
//                       {status.label}
//                     </Select.Option>
//                   ))}
//                 </Select>
//               </Space>

//               <Space className="">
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
//                   // Try scrollIntoView
//                   if (tableTopRef.current) {
//                     tableTopRef.current.scrollIntoView({ behavior: "smooth" });
//                   }
//                   else {
//                     // Fallback
//                     window.scrollTo({ top: 0, behavior: "smooth" });
//                   }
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


import { useEffect, useRef, useState } from "react";
import { Table, Button, Input, Space, DatePicker, Select, Dropdown, Menu, message, Spin, Popconfirm, } from "antd";
import { SearchOutlined, PlusOutlined, EllipsisOutlined, EditOutlined, DeleteOutlined, LoadingOutlined, } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { Link, useNavigate, } from "react-router-dom";

import { useQueryState, parseAsString } from "nuqs";
import { createQueryString, usePermissions } from "../../../utils/helpers";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import Permissiondenied from "../../notFound/Permissiondenied";
import { GiNewspaper } from "react-icons/gi";
import { SiNginxproxymanager } from "react-icons/si";
import dayjs from "dayjs"; // ✅ Ensure you have `dayjs` installed for date formatting


interface Article {
  ID: string;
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
  picture?: string;
  // currentAccessName: string
  // currentAccessID: Number



}

export default function ArticlesAndNews() {

  const [search, setSearch] = useQueryState("search", { history: "push", defaultValue: "" });
  const [page, setPage] = useQueryState("page", { history: "push", defaultValue: 1, parse: Number });
  const [pageSize, setPageSize] = useQueryState("pageSize", { history: "push", defaultValue: 50, parse: Number });

  const [author, setAuthor] = useQueryState("author", { history: "push", defaultValue: "" });
  const [category, setCategory] = useQueryState("category", { history: "push", defaultValue: "" });
  const [statusList, setStatusList] = useQueryState("statusList", { history: "push" });

  const [data, setData] = useState<Article[]>([]);

  const [loading, setLoading] = useState<boolean>(false);
  const redLoaderIcon = <LoadingOutlined style={{ fontSize: 24, color: "red" }} spin />;
  const [categories, setCategories] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
  const [writers, setWriters] = useState<{ ID: number; name: string; nameLng: string }[]>([]);
  const [status, setStatus] = useState<{ value: string; label: string; }[]>([]);
  const { checkPermission } = usePermissions();
  const [accessedArticles, setAccessedArticles] = useState<Record<number, string>>({});

  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [userID, setUserID] = useState<number>(0);
  const [canAccess, setCanAccess] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<any>(null);
  const navigate = useNavigate();
  const tableTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const userInfo = localStorage.getItem("CMS_USERINFO")
    const userData = JSON.parse(userInfo || "")
    setUserID(userData.ID)
  }, [])



  const [query, setQuery] = useState("");
  const handleSearch = () => {
    setSearch(query);
    setPage(1)

  };
  const handleClear = () => {
    setQuery("");
    setSearch("");
  };


  const [startDate, setStartDate] = useQueryState(
    "startDate",
    parseAsString.withDefault("")
  );

  const [endDate, setEndDate] = useQueryState(
    "endDate",
    parseAsString.withDefault("")
  );



  const fetchArticles = async () => {
    try {
      setLoading(true);
      setData([]);

      const query = createQueryString({
        page,
        recPerPage: pageSize,
        q: search,
        author,
        status: statusList,
        categoryId: category,
        startDate,
        endDate
      });

      const response = await featuredFetch<ApiResult<any>>({
        input: `article/list?${query}`,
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
          // currentAccessName: Article.access.accessorName,
          // currentAccessID: Article.access.currAccessedBy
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






  useEffect(() => {
    if (search) {
      setQuery(search || "");
    }
    fetchArticles();
    fetchCategoryDropdown()
    fetchWriterDropdown()
    fetchStatusDropdown()


  }, [page, pageSize, search, author, category, statusList, startDate, endDate]);


  const fetchCurrentlyAccessed = async () => {
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `article/accessed`,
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
        const accessedMap: Record<number, string> = {};

        if (Array.isArray(response.payload) && response.payload.length > 0) {
          response.payload.forEach((article: any) => {
            accessedMap[article.storyId] = article.accessorName;
          });
        }

        setAccessedArticles(accessedMap); // Ensure state updates
      } else {
        setAccessedArticles({}); // Reset state if no data
      }
    } catch (error) {
      // console.error("Error fetching accessed articles:", error);
      setAccessedArticles({}); // Ensure state is empty on error
    }
  };



  // ✅ Fetch accessed articles every 10 seconds
  useEffect(() => {
    fetchCurrentlyAccessed(); // Initial fetch
    const interval = setInterval(fetchCurrentlyAccessed, 5000);
    return () => clearInterval(interval); // Cleanup on unmount
  }, []);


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

  const handleDelete = async (articleId: any) => {

    try {
      const token = localStorage.getItem("CMS_TOKEN");

      const response = await featuredFetch<ApiResult<any>>({
        input: `article/${articleId.ID}/delete`, // API URL
        init: {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
        },
      });

      if (response && response.status === 1) {
        setData((prevData) => prevData.filter((item) => item.ID !== articleId.ID));
        message.success(response.message || "Category deleted successfully.");
      }
    } catch (error: any) {
      message.error(error);
    }
    fetchArticles();
  }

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
          // ID: category.ID,
          ID: String(category.ID),
          name: category.name,
          nameLng: category.nameLng ? category.nameLng : category.name
        }));


        setCategories(fetchedParentData)
      }
    } catch (error: any) {
      console.error(error);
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
          // ID: writer.ID,
          ID: String(writer.ID),
          name: writer.firstName + " " + writer.lastName,
          nameLng: writer.firstNameLng + " " + writer.lastNameLng ? writer.firstNameLng + " " + writer.lastNameLng : writer.firstName + " " + writer.lastName
        }));


        setWriters(fetchedwriterData)
      } 
    } catch (error: any) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatusDropdown = async () => {
    try {
      setLoading(true);
      const response = await featuredFetch<ApiResult<any>>({
        input: `article/list/status`,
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
        const fetchedStatusData = response.payload.map((status: any) => ({
          // value: status.value,
          value: String(status.value), // 👈 string conversion if needed
          label: status.label,
        }));


        setStatus(fetchedStatusData)
      } 
    } catch (error) {
      console.error("Error fetching parentcategories:", error);
    } finally {
      setLoading(false);
    }
  };





  const handleCheckAccess = async (article: any) => {
    try {
      const token = localStorage.getItem("CMS_TOKEN");

      const res = await featuredFetch<ApiResult<any>>({
        input: `article/${article.ID}/check/story-access`,
        init: {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            source: "web-admin",
          },
        },
      });
      if (res && res.status === 1) {
        if (res.payload.canAccess) {
          setCanAccess(true);
          setSelectedArticle(article); // Store the article in state
        } else {
          message.error(res.payload.errorMessage);
        }
      }
    } catch (error: any) {
      message.error(error);
    }
  };


  useEffect(() => {
    if (canAccess && selectedArticle) {
      navigate(`/editorial/articles-news/edit-post/?storyId=${selectedArticle.ID}`);
    }
  }, [canAccess, selectedArticle, navigate]);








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
      render: (_, record: any) => {
        // ✅ Sirf available values ko filter karke join karein
        const details = [
          record.ID,
          record.lastModifiedOn,
          record.categoryNameLng,
          record.categoryName,
          record.storyType,
          record.writerName,
        ]
          .filter(Boolean)
          .join(" | ");

        return (
          <div className="flex items-center gap-3">
            <img
              src={record.picture}
              alt="News image"
              className="w-40  rounded-md object-cover"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png";
              }}
            />
            <div>
              <div className="font-semibold text-gray-600">{record.titleLng}</div>
              <div className="text-gray-600">{record.title}</div>
              {details && <div className="text-gray-800 mt-2 text-xs font-semibold">{details}</div>}

              {accessedArticles[record.ID] && userID !== record.currentAccessID && (
                <div className="bg-red-100 text-red-700 border-red-300 text-xs p-1 mt-2 border rounded font-semibold w-fit">
                  Currently Accessed by {accessedArticles[record.ID]}
                </div>
              )}
            </div>
          </div>
        );
      },
    },

    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: "12%",
      align: "center",
      render: (_, record) => {
        const isPublished = record.status === "Published";
        const isScheduled = record.status === "Scheduled";

        const bgColor = isPublished
          ? "bg-green-100 text-green-700 border-green-300"
          : isScheduled
            ? "bg-yellow-100 text-yellow-700 border-yellow-300"
            : "bg-orange-100 text-orange-700 border-orange-300";

        const displayDate = isPublished
          ? record.publishedDate
          : isScheduled
            ? record.scheduleDate
            : record.draftedDate;
        return (
          <span className={`p-1  text-xs text-center   border rounded flex flex-col justify-start font-semibold ${bgColor}`}>
            {record.status}
            {displayDate && <span className="  text-gray-600   ">{displayDate}</span>}
          </span>
        );
      },
    },

    {
      title: "Action",
      key: "action",
      width: "8%",
      align: "center",
      render: (_, record) => {

        const canEdit = checkPermission("news-and-articles", "aEdit");
        const canDelete = checkPermission("news-and-articles", "aDelete");

        const menu = (
          <Menu>
            {canEdit && (
              <Menu.Item
                key="edit"
              >
                <button className="w-full flex gap-2" onClick={() => handleCheckAccess(record)}> <EditOutlined />Edit</button>
              </Menu.Item>
            )}
            <Menu.Item key="correction-log" icon={<SiNginxproxymanager />} >

              <Link to={`/editorial/articles-news/correction-log?storyId=${record.ID}`}
              >
                Correction Log
              </Link>
            </Menu.Item>

            {canDelete && (

              <Popconfirm
                title="Are you sure you want to delete this category?"
                onConfirm={() => handleDelete(record)} // Corrected parameter
                okText="Yes"
                cancelText="No"
                okButtonProps={{ danger: true }}
              >
                <button
                  className={`w-full flex gap-2 ${record.status === "Published"
                    ? "text-gray-400 cursor-not-allowed border-gray-400"
                    : "text-[#dc2626] hover:border-[#dc2626] hover:border"
                    } pl-3 p-1 rounded-[4px] mt-1`}
                  disabled={record.status === "Published"} // ✅ Disable button
                >
                  <DeleteOutlined /> Delete
                </button>
              </Popconfirm>

            )}
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={['click']} placement="bottomLeft">
            <Button
              type="text"
              icon={<EllipsisOutlined rotate={90} />} // Vertical three dots
              className="bg-gray-100 hover:bg-gray-200"
            />
          </Dropdown>
        );
      },
    }
  ]

  

  return (
    <>

      {checkPermission("news-and-articles", "aView") ? (
        <div className="bg-gray-100  " ref={tableTopRef}>
          <h1 className="text-lg font-bold mb-4 flex items-center gap-2"><GiNewspaper /> News & Articles</h1>

          <div className="bg-white p-5 rounded-md shadow-md ">
            {/* Search and Add Button */}
            <div className="flex justify-between items-center mb-4" >

              <Input
                placeholder="Search here"
                className="w-full lg:w-1/4 rounded-md"
                prefix={<SearchOutlined />}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onPressEnter={handleSearch}
                onClear={handleClear}
                allowClear
              />

              {checkPermission("news-and-articles", "aAdd") && (

                <Link to={"/editorial/articles-news/add-new-post"}>
                  <button className="btn ">
                    <PlusOutlined /> Add
                  </button>
                </Link>
              )}

            </div>

            {/* Filters */}
            <div className="flex justify-between items-center flex-wrap mb-4">
              <Space>

                <Select
                  placeholder="All Categories"
                  allowClear
                  className="w-48"
                  value={category || undefined} // set selected value

                  onChange={(newCategory) => {
                    setCategory(newCategory || "", { shallow: true });
                    setPage(1); // 👈 Reset to page 1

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
                  className="w-48"
                  value={writers.find((w: any) => w.ID === author)?.ID || undefined} // 👈 match author ID from URL

                  onChange={(newAuthor: any) => {
                    setAuthor(newAuthor || "", { shallow: true });
                    setPage(1); // 👈 Reset to page 1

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
                  placeholder="All Status"
                  className="w-48"
                  allowClear
                  value={status.find((s) => s.value === statusList)?.value || undefined} // 👈 handles refresh + matching

                  onChange={(newStatus) => {
                    setStatusList(newStatus || null, { shallow: true });
                    setPage(1); // 👈 Reset to page 1

                  }}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input: string, option: any) =>
                    option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {status.map((status) => (
                    <Select.Option key={status.value} value={status.value}>
                      {status.label}
                    </Select.Option>
                  ))}
                </Select>
              </Space>

              <Space className="">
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
                  // Try scrollIntoView
                  if (tableTopRef.current) {
                    tableTopRef.current.scrollIntoView({ behavior: "smooth" });
                  }
                  else {
                    // Fallback
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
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
    </>
  );
}
