import React, { useState, useEffect } from "react";
import { Table, Input, Space, DatePicker, message } from "antd";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
// import * as XLSX from "xlsx";
import dayjs from "dayjs";
import Permissiondenied from "../notFound/Permissiondenied";
import { MdArticle } from "react-icons/md";
import { createQueryString } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";

// interface ContributorData {
//   key: string;
//   views: number;
//   name: string;
//   nameLng: string;
//   storyCount: number;
//   picture?: string;
//   title?: string;
//   titleLng?: string;
//   currentAccessName?: string;
//   currentAccessID?: number;
// }

interface Article {
  ID: number;
  title: string;
  titleLng: string;
  lastModifiedOn: string;
  categoryNameLng: string;
  categoryName: string;
  writerName: string;
  storyType: string;
  status: string;
  publishedDate: string;
  draftedDate: string;
  scheduleDate: string;
  picture: string;
  currentAccessName: string;
  currentAccessID: number;
}

const Articlereport: React.FC = () => {
  const [data, setData] = useState<Article[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchText, setSearchText] = useQueryState(
    "search",
    parseAsString.withDefault("")
  );
  const [inputSearchText, setInputSearchText] = useState("");
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [pageSize, setPageSize] = useQueryState("pageSize", {
    history: "push",
    defaultValue: 50,
    parse: Number,
  });
  const firstDayOfMonth = dayjs().startOf("month").format("YYYY-MM-DD");
  const today = dayjs().format("YYYY-MM-DD");

  const [dateFrom, setDateFrom] = useQueryState(
    "dateFrom",
    parseAsString.withDefault(firstDayOfMonth)
  );

  const [dateTo, setDateTo] = useQueryState(
    "dateTo",
    parseAsString.withDefault(today)
  );

  // Define missing variables that were referenced in fetchArticles
  const [search, setSearch] = useState("");
  // const [author, setAuthor] = useState("");
  // const [statusList, setStatusList] = useState("");
  // const [category, setCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  console.log(startDate, endDate);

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

  const [dateRange, setDateRange] = useState<
    [dayjs.Dayjs | null, dayjs.Dayjs | null]
  >([dateFrom ? dayjs(dateFrom) : null, dateTo ? dayjs(dateTo) : null]);

  // Handle DatePicker change and update query state
  const handleDateChange = (dates: any) => {
    if (dates && dates[0] && dates[1]) {
      setDateRange([dates[0], dates[1]]);
      setDateFrom(dates[0].format("YYYY-MM-DD"));
      setDateTo(dates[1].format("YYYY-MM-DD"));
    } else {
      setDateRange([null, null]);
      setDateFrom("");
      setDateTo("");
    }
  };

  // Initialize inputSearchText with searchText value
  useEffect(() => {
    setInputSearchText(searchText);
  }, [searchText]);

  // Handle search
  const handleSearch = () => {
    setSearchText(inputSearchText);
    setPage(1);
  };

  // Handle Enter key press for search
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  useEffect(() => {
    // // Set up user ID from localStorage if available
    // const userId = localStorage.getItem("USER_ID");
    // if (userId) {
    //   setUserID(parseInt(userId, 10));
    // }

    // Initialize search from searchText
    setSearch(searchText);

    // Initialize dates
    setStartDate(dateFrom);
    setEndDate(dateTo);

    // Fetch articles when dependencies change
    fetchArticles();
  }, [page, pageSize, searchText, dateFrom, dateTo]);

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setData([]);

      const query = createQueryString({
        page,
        recPerPage: pageSize,
        q: search,
        // author,
        // status: statusList,
        // categoryId: category,
        startDate,
        endDate,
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
        const fetchedData: Article[] = response.payload.data.map(
          (Article: any) => ({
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
            currentAccessName: Article.access.accessorName,
            currentAccessID: Article.access.currAccessedBy,
            views: 0,
          })
        );
        setData(fetchedData);
        setTotalRecords(response.payload.paginationInfo?.total || 0);
      } else {
        message.error(response?.message);
      }
    } catch (error: any) {
      message.error(error);
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnsType<Article> = [
    {
      title: "S. No",
      dataIndex: "ID",
      key: "ID",
      width: "7%",
      render: (_: any, __: any, index: number) => {
        return (page - 1) * pageSize + index + 1;
      },
    },

    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      width: "70%",
      render: (_, record: any) => {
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
              // key=picture // Force re-rendering in React
              src={record.picture}
              alt="User Avatar"
              className="w-20  rounded-md object-cover"
              loading="lazy"
              onError={(e) => {
                // console.error("Image failed to load:", imageUrl);
                e.currentTarget.src =
                  "https://cdn.pixabay.com/photo/2021/11/24/05/19/user-6820232_1280.png"; // Fallback image
              }}
            />
            <div>
              <div className="font-semibold text-gray-600">
                {record.titleLng}
              </div>
              <div className="text-gray-600">{record.title}</div>
              {details && <div className="text-gray-900 mt-2">{details}</div>}
            </div>
          </div>
        );
      },
    },

    {
      title: "Views",
      dataIndex: "views",
      align: "center",
    },
  ];

  return (
    <div>
      {checkPermission(1000026, "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex">
            <MdArticle className="mr-1 mt-[6px] text-[16px]" />
            Article Report
          </h1>
          <div className="bg-white p-5 rounded-md shadow-md">
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "16px",
                }}
              >
                <div className="">
                  <Space className="mr-4">
                    <Input
                      placeholder="Search here"
                      prefix={<SearchOutlined />}
                      className="w-[302px]"
                      value={inputSearchText}
                      // onChange={(e) => setInputSearchText(e.target.value)}
                      onChange={(e) => {
                        setInputSearchText(e.target.value);
                        if (e.target.value === "") {
                          setSearchText("");
                          setPage(1);
                        }
                      }}
                      onKeyPress={handleKeyPress}
                      onPressEnter={handleSearch}
                      allowClear
                    />
                  </Space>

                  <Space>
                    {/* <DatePicker.RangePicker
                      className="hover:border-red-600 w-60 mb-3"
                      value={
                        dateRange[0] && dateRange[1]
                          ? [dateRange[0], dateRange[1]]
                          : null
                      }
                      format="DD/MM/YYYY"
                      onChange={handleDateChange}
                      allowClear
                    /> */}
                    <DatePicker.RangePicker
                      className="hover:border-red-600 w-60 mb-3"
                      value={
                        dateRange[0] && dateRange[1]
                          ? [dateRange[0], dateRange[1]]
                          : null
                      }
                      format="DD/MM/YYYY"
                      onChange={handleDateChange}
                      allowClear
                      disabledDate={(current) =>
                        current && current > dayjs().endOf("day")
                      }
                    />
                  </Space>
                </div>
                <Space>
                  <button className="btn">
                    <DownloadOutlined /> Download
                  </button>
                </Space>
              </div>
            </div>

            <Table
              columns={columns}
              dataSource={data}
              className="border rounded-md "
              pagination={{
                current: page,
                pageSize: pageSize,
                total: totalRecords,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) =>
                  `Showing ${range[0]}-${range[1]} of ${total} records`,

                onChange: (newPage, newSize) => {
                  setPage(newPage);
                  setPageSize(newSize);
                },
              }}
              loading={loading}
              rowClassName={(_, index) =>
                index % 2 !== 0 ? "bg-gray-100" : "bg-white"
              }
            />
          </div>
        </div>
      ) : (
        // <p>You do not have permission to view this page.</p>
        <Permissiondenied />
      )}
    </div>
  );
};

export default Articlereport;
