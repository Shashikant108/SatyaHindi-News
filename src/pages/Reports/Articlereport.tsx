import React, { useState, useEffect } from "react";
import { Table, Input, Space, DatePicker, message } from "antd";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import * as XLSX from "xlsx";
import dayjs from "dayjs";
import Permissiondenied from "../notFound/Permissiondenied";
import { MdArticle } from "react-icons/md";
import { createQueryString } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { usePermissions } from "../../utils/helpers";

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
  const { checkPermission } = usePermissions();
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
  console.log(search)
  // const [author, setAuthor] = useState("");
  // const [statusList, setStatusList] = useState("");
  // const [category, setCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  console.log(startDate, endDate);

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
    // Initialize search from searchText
    setSearch(searchText);

    // Initialize dates
    setStartDate(dateFrom);
    setEndDate(dateTo);

    // Fetch articles when dependencies change
    fetchArticles();
  }, [page, pageSize, searchText, dateRange]);

  const fetchArticles = async () => {

        setData([])
        const formattedStartDate = dateRange[0]
          ? dateRange[0].format("DD-MM-YYYY")
          : undefined;
    
        const formattedEndDate = dateRange[1]
          ? dateRange[1].format("DD-MM-YYYY")
          : undefined;
    
        const query = createQueryString({
          page: page,
          recPerPage: pageSize,
          q: searchText,
          startDate: formattedStartDate,
          endDate: formattedEndDate,
        });
    try {
      setLoading(true);
      const response = await featuredFetch<ApiResult<any>>({
        input: `reports/articles?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });
      
      if ( response.status === 1) {
        const fetchedData: Article[] = response.payload.data.map((article: any) => ({
          ID: article.ID,
          title: article.title,
          titleLng: article.titleLng,
          lastModifiedOn: article.timestamps?.lastModifiedOn ?? "N/A",
          categoryNameLng: article.category?.nameLng ?? "N/A",
          categoryName: article.category?.name ?? "N/A",
          writerName: Array.isArray(article.author?.writerNames) 
              ? article.author.writerNames.join(", ") 
              : article.author?.writerNames ?? "Unknown",
          storyType: article.storyType,
          status: article.status ?? "Unknown",
          publishedDate: article.timestamps?.publishedOn ?? "N/A",
          draftedDate: article.timestamps?.lastModifiedOn ?? "N/A",
          scheduleDate: article.timestamps?.publishedOn ?? "N/A",
          picture: article.postImg ?? "",
          currentAccessName: article.access?.accessorName ?? "N/A",
          currentAccessID: article.access?.currAccessedBy ?? 0,
          views: article.views ?? 0,
      }));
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

  const handleDownload = async () => {
    const formattedStartDate = dateRange[0]
    ? dateRange[0].format("DD-MM-YYYY")
    : undefined;

  const formattedEndDate = dateRange[1]
    ? dateRange[1].format("DD-MM-YYYY")
    : undefined;
    try {
      const queryParams = createQueryString({
        page: page,
        recPerPage: pageSize,
        q: searchText,
        startDate: formattedStartDate,
        endDate: formattedEndDate
      });
      
      const response: any = await featuredFetch({
        input: `reports/articles/download?${queryParams}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
          },
        },
      });
      if(response.status === 1){
         message.success("Report downloaded successfully.");
      const data = response.payload || [];  
      const headerMapping: Record<string, string> = {
        sNo: "S.No",
        nameLng: "Title (Hindi)",
        name: "Title",
        profileImage: "Profile",
        storyType: "Story Type",
        isBreaking: "isBreaking",
        author: "Author Name",
        category: "Category Name",
        views: "Views",
        timestamps: "Last ModifiedOn"
        
      };
      // Convert data and add S.No field
      const formattedData = data.map(
        (item: Record<string, any>, index: number) => {
          return {
            [headerMapping.sNo]: index + 1,
            [headerMapping.name]: item.title || "",
            [headerMapping.nameLng]: item.titleLng || "",
            [headerMapping.profileImage]: item.postImg || 0,
            [headerMapping.storyType]: item.storyType || 0,
            [headerMapping.isBreaking]: item.isBreaking || false,
            [headerMapping.author]: item.author.writerNames || 0,
            [headerMapping.category]: item.category.name || 0,
            [headerMapping.views]: item.views || 0, 
            [headerMapping.timestamps]: item.timestamps.lastModifiedOn || '', 
          };
        }
      );
      // Create worksheet with formatted data
      const worksheet = XLSX.utils.json_to_sheet(formattedData, {
        header: Object.values(headerMapping),
      });
      // Create workbook and append sheet
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "User Report");

      // Convert to Excel buffer
      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });

      // Create blob and trigger download
      const blob = new Blob([excelBuffer], {
        type: "application/octet-stream",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Article_report.xlsx");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    else{
       message.warning("No data available to download.");
    }
    }
  catch (error: any) {
    message.error(error);
    // message.error(error)
    //   error
    //     ?.split(",")
    //     .map((e: string) => e.trim())
    //     .forEach((err: string) => message.error(err));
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
      {checkPermission("article-report", "aView") ? (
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
                      disabledDate={(current) => {
                        // Sirf future dates disable hongi, past and current dates allow honge
                        return current > dayjs().endOf("day");
                      }}
                      defaultPickerValue={[
                        dayjs().subtract(1, "month"),
                        dayjs(),
                      ]}
                    />
                  </Space>
                </div>
                <Space>
                  <button className="btn" onClick={handleDownload}>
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
        <Permissiondenied />
      )}
    </div>
  );
};

export default Articlereport;
