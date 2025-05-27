import { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import { RiArticleFill } from "react-icons/ri";
import { ChartOptions, TooltipItem } from "chart.js";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  BarElement,
} from "chart.js";
import { Button, Card, Dropdown, Space, Table, DatePicker, message, Spin } from "antd";
import { DownOutlined } from "@ant-design/icons";
import moment, { Moment } from "moment";
import { createQueryString, usePermissions } from "../../utils/helpers";
import Permissiondenied from "../notFound/Permissiondenied";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import dayjs from "dayjs";
// import React from "react";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Filler
);

const { RangePicker } = DatePicker;

interface ArticleItem {
  ID: number;
  title: string;
  titleLng: string;
  totalViews: number;
}

interface CategoryItem {
  name: string;
  nameLng: string;
  totalViews: number;
}

interface WriterItem {
  firstName?: string;
  lastName?: string;
  firstNameLng?: string;
  lastNameLng?: string;
  totalViews: number;
}

interface TableDataItem {
  key: string;
  serialNumber: number;
  name: string;
  nameLng: string;
  views: number;
}

interface ChartData {
  labels: (string[] | string)[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor: string;
    borderWidth: number;
  }[];
}

export default function ArticlePerformance() {
  const { checkPermission } = usePermissions();
  const [articleData, setArticleData] = useState<TableDataItem[]>([]);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  console.log('totalRecords',totalRecords)
  const [loading, setLoading] = useState({
    articles: false,
    categories: false,
    writers: false
  });
  
  // Pagination states
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(10)
  );
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));

  // Time range items
  const timeRangeItems = [
    { key: "30", label: "Last 30 Days" },
    { key: "15", label: "Last 15 Days" },
    { key: "7", label: "Last 7 Days" },
    { key: "custom", label: "Custom" },
  ];

  // Article states
  const [articleTimeRange, setArticleTimeRange] = useQueryState(
    "articleDayRange",
    parseAsString.withDefault("30")
  );
  const [articleDateFrom, setArticleDateFrom] = useQueryState("articleDateFrom");
  const [articleDateTo, setArticleDateTo] = useQueryState("articleDateTo");
  const [articleDateRange, setArticleDateRange] = useState<[Moment, Moment]>(() => {
    if (articleDateFrom && articleDateTo) {
      return [moment(articleDateFrom), moment(articleDateTo)];
    }
    return [moment().subtract(29, "days"), moment()]; // Default 30 days
  });

  // Category states
  const [categoryTimeRange, setCategoryTimeRange] = useQueryState(
    "categoryDayRange",
    parseAsString.withDefault("30")
  );
  // const [categoryDateFrom, setCategoryDateFrom] = useQueryState<string | null>("categoryDateFrom");
  // const [categoryDateTo, setCategoryDateTo] = useQueryState<string | null>("categoryDateTo");
  const [categoryDateFrom, setCategoryDateFrom] = useQueryState("categoryDateFrom");
const [categoryDateTo, setCategoryDateTo] = useQueryState("categoryDateTo");
  const [categoryDateRange, setCategoryDateRange] = useState<[Moment, Moment]>(() => {
    if (categoryDateFrom && categoryDateTo) {
      return [moment(categoryDateFrom), moment(categoryDateTo)];
    }
    return [moment().subtract(29, "days"), moment()]; // Default 30 days
  });

  // Writer states
  const [writerTimeRange, setWriterTimeRange] = useQueryState(
    "writerDayRange",
    parseAsString.withDefault("30")
  );
  const [writerDateFrom, setWriterDateFrom] = useQueryState("writerDateFrom");
  const [writerDateTo, setWriterDateTo] = useQueryState("writerDateTo");
  const [writerDateRange, setWriterDateRange] = useState<[Moment, Moment]>(() => {
    if (writerDateFrom && writerDateTo) {
      return [moment(writerDateFrom), moment(writerDateTo)];
    }
    return [moment().subtract(29, "days"), moment()]; // Default 30 days
  });

  // Chart data states
  const [categoryData, setCategoryData] = useState<ChartData>({
    labels: [],
    datasets: [
      {
        label: "Number of Views",
        data: [],
        backgroundColor: "#9932CC",
        borderWidth: 0,
      },
    ],
  });

  const [writerData, setWriterData] = useState<ChartData>({
    labels: [],
    datasets: [
      {
        label: "Number of Views",
        data: [],
        backgroundColor: "#FF4D4F",
        borderWidth: 0,
      },
    ],
  });

  // Handle article date range change
  const handleArticleDateChange = (dates: [Moment, Moment] | null) => {
    if (dates && dates[0] && dates[1]) {
      setArticleDateRange([dates[0], dates[1]]);
      setArticleDateFrom(dates[0].format("YYYY-MM-DD"));
      setArticleDateTo(dates[1].format("YYYY-MM-DD"));
      setArticleTimeRange("custom");
      fetchArticle(dates[0], dates[1]);
    } else {
      // Clear custom dates and reset to default time range
      setArticleDateFrom(null);
      setArticleDateTo(null);
      const newRange = [moment().subtract(parseInt(articleTimeRange) - 1, "days"), moment()] as [Moment, Moment];
      setArticleDateRange(newRange);
      fetchArticle(newRange[0], newRange[1]);
    }
  };

  // Handle category date range change
  const handleCategoryDateChange = (dates: [Moment, Moment] | null) => {
    if (dates && dates[0] && dates[1]) {
      setCategoryDateRange([dates[0], dates[1]]);
      setCategoryDateFrom(dates[0].format("YYYY-MM-DD"));
      setCategoryDateTo(dates[1].format("YYYY-MM-DD"));
      setCategoryTimeRange("custom");
      fetchCategory(dates[0], dates[1]);
    } else {
      // Clear custom dates and reset to default time range
      setCategoryDateFrom(null);
      setCategoryDateTo(null);
      const newRange = [moment().subtract(parseInt(categoryTimeRange) - 1, "days"), moment()] as [Moment, Moment];
      setCategoryDateRange(newRange);
      fetchCategory(newRange[0], newRange[1]);
    }
  };

  // Handle writer date range change
  const handleWriterDateChange = (dates: [Moment, Moment] | null) => {
    if (dates && dates[0] && dates[1]) {
      setWriterDateRange([dates[0], dates[1]]);
      setWriterDateFrom(dates[0].format("YYYY-MM-DD"));
      setWriterDateTo(dates[1].format("YYYY-MM-DD"));
      setWriterTimeRange("custom");
      fetchWriter(dates[0], dates[1]);
    } else {
      // Clear custom dates and reset to default time range
      setWriterDateFrom(null);
      setWriterDateTo(null);
      const newRange = [moment().subtract(parseInt(writerTimeRange) - 1, "days"), moment()] as [Moment, Moment];
      setWriterDateRange(newRange);
      fetchWriter(newRange[0], newRange[1]);
    }
  };

  // Update date ranges when time range changes
  useEffect(() => {
    if (articleTimeRange !== "custom") {
      const newRange = [moment().subtract(parseInt(articleTimeRange) - 1, "days"), moment()] as [Moment, Moment];
      setArticleDateRange(newRange);
      setArticleDateFrom(null);
      setArticleDateTo(null);
      fetchArticle(newRange[0], newRange[1]);
    }
  }, [articleTimeRange]);

  useEffect(() => {
    if (categoryTimeRange !== "custom") {
      const newRange = [moment().subtract(parseInt(categoryTimeRange) - 1, "days"), moment()] as [Moment, Moment];
      setCategoryDateRange(newRange);
      setCategoryDateFrom(null);
      setCategoryDateTo(null);
      fetchCategory(newRange[0], newRange[1]);
    }
  }, [categoryTimeRange]);

  useEffect(() => {
    if (writerTimeRange !== "custom") {
      const newRange = [moment().subtract(parseInt(writerTimeRange) - 1, "days"), moment()] as [Moment, Moment];
      setWriterDateRange(newRange);
      setWriterDateFrom(null);
      setWriterDateTo(null);
      fetchWriter(newRange[0], newRange[1]);
    }
  }, [writerTimeRange]);

  // --------------Top Article --------------
  const fetchArticle = async (startDate: Moment = articleDateRange[0], endDate: Moment = articleDateRange[1]) => {
    const formattedStartDate = startDate.format("YYYY-MM-DD");
    const formattedEndDate = endDate.format("YYYY-MM-DD");
  
    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      page: page,
      recPerPage: pageSize
    });
  
    setLoading(prev => ({...prev, articles: true}));
    setArticleData([]);
    
    try {
      const response = await featuredFetch<ApiResult<{data: ArticleItem[], totalRecords?: number}>>({
        input: `/metrics/top-articles?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });
      if (response && response.status === 1) {
       
        const mappedData = response.payload.data.map((item:any, index:any) => ({
          key: item.ID ? item.ID.toString() : null,  
          serialNumber: (page - 1) * pageSize + index + 1,
          name: item.title ?  item.title : 'N/A',       
          nameLng: item.titleLng ? item.titleLng : 'N/A',  
          views: item.totalViews,  
        }));
        setArticleData(mappedData);
        setTotalRecords(response.payload.paginationInfo.total || 0);
      } else {
        // message.error(response?.message || "Failed to fetch articles");
        setArticleData([]);
        setTotalRecords(0);
      }
    } catch (error: any) {
      if (Array.isArray(error)) {
        error.forEach((e: any) => {
          message.error(e.trim());
        });
      } else {
        message.error(error.message || "An error occurred while fetching articles");
      }
      setArticleData([]);
      setTotalRecords(0);
    } finally {
      setLoading(prev => ({...prev, articles: false}));
    }
  };

  // **Categories Bar Chart Data**
  const fetchCategory = async (startDate: Moment = categoryDateRange[0], endDate: Moment = categoryDateRange[1]) => {
    const formattedStartDate = startDate.format("YYYY-MM-DD");
    const formattedEndDate = endDate.format("YYYY-MM-DD");

    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      limit: 20
    });
    
    setLoading(prev => ({...prev, categories: true}));
    setCategoryData({
      labels: [],
      datasets: [{
        ...categoryData.datasets[0],
        data: [],
      }],
    });
 
    try {
      const response = await featuredFetch<ApiResult<CategoryItem[]>>({
        input: `/metrics/top-categories?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response?.status === 1) {
        if (response.payload && response.payload.length > 0) {
          const labels = response.payload.map((item:any) => 
            item.nameLng ? [item.nameLng, item.name] : ["(not set)", "(not Set)"]
          );
          
          const data = response.payload.map((item:any) => item.totalViews);
          
          setCategoryData({
            labels,
            datasets: [{
              ...categoryData.datasets[0],
              data,
            }],
          });
        } else {
          message.info("No category data found for the selected period");
        }
      } else {
        // message.error(response?.message || "Failed to fetch category data");
      }
    } catch (error: any) {
      message.error(error.message || "An error occurred while fetching categories");
    } finally {
      setLoading(prev => ({...prev, categories: false}));
    }
  };

  //------------ Top Writer-------------------- 
  const fetchWriter = async (startDate: Moment = writerDateRange[0], endDate: Moment = writerDateRange[1]) => {
    const formattedStartDate = startDate.format("YYYY-MM-DD");
    const formattedEndDate = endDate.format("YYYY-MM-DD");

    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      limit: 20
    });

    setLoading(prev => ({...prev, writers: true}));
    setWriterData({
      labels: [],
      datasets: [{
        ...writerData.datasets[0],
        data: [],
      }],
    });
    
    try {
      const response = await featuredFetch<ApiResult<WriterItem[]>>({
        input: `/metrics/top-writers?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response?.status === 1) {
        if (response.payload && response.payload.length > 0) {
          const labels = response.payload.map((item:any) => {
            const firstName = item.firstName || "";
            const lastName = item.lastName || "";
            const firstNameLng = item.firstNameLng || "";
            const lastNameLng = item.lastNameLng || "";
            
            return [
              `${firstNameLng} ${lastNameLng}`.trim() || "(not set)",
              `${firstName} ${lastName}`.trim() || "(not set)"
            ];
          });
          
          const data = response.payload.map((item:any) => item.totalViews);
          
          setWriterData({
            labels,
            datasets: [{
              ...writerData.datasets[0],
              data,
            }],
          });
        } else {
          message.info("No writer data found for the selected period");
        }
      } else {
        // message.error(response?.message || "Failed to fetch writer data");
      }
    } catch (error: any) {
      message.error(error.message || "An error occurred while fetching writers");
    } finally {
      setLoading(prev => ({...prev, writers: false}));
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchArticle();
    fetchCategory();
    fetchWriter();
  }, [page, pageSize]);

  // Chart options
  const catbarOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: {
          callback: function (this: any, index:any):any {
            const labelPair = this.chart.data.labels?.[index] as string[] || ["", ""];
            return [labelPair[0], labelPair[1]];
          },
          font: {
            size: 12,
            weight: "bold",
          },
        },
      },
      y: {
        beginAtZero: true,
      },
    },
    plugins: {
      legend: {
        display: true,
        position: "top",
      },
      tooltip: {
        callbacks: {
          title: (tooltipItems: TooltipItem<'bar'>[]) => {
            const index = tooltipItems[0]?.dataIndex;
            const labels = tooltipItems[0]?.chart.data.labels as string[][];
            return labels?.[index]?.join(" / ") || "";
          },
          label: (context: TooltipItem<'bar'>) => `Views: ${context.raw}`,
        },
      },
    },
  };

  const barOptions: ChartOptions<any> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: {
          callback: function (index: any) {
            const labelPair = writerData?.labels?.[index] as string[] || ["", ""];
            return [labelPair[0], labelPair[1]];
          },
          font: {
            size: 12,
            weight: "bold",
          },
        },
      },
      y: {
        beginAtZero: true,
      },
    },
    plugins: {
      legend: {
        display: true,
        position: "top",
      },
      tooltip: {
        enabled: true,
        callbacks: {
          title: (tooltipItems: any) => {
            if (!tooltipItems?.length) return "";
            const index = tooltipItems[0].dataIndex;
            const labels = writerData?.labels || [];
            const currentLabels = Array.isArray(labels[index]) ? labels[index] as string[] : [labels[index] as string];
            return currentLabels.join(" / ") || "No Data";
          },
          label: (context: TooltipItem<'bar'>) => {
            return `Views: ${context.raw ?? 0}`;
          },
        },
      },
    },
  };

  const columns = [
    {
      title: "S.No",
      dataIndex: "serialNumber",
      key: "serialNumber",
      width: "7%",
    },
    { title: "Title", dataIndex: "nameLng", key: "nameLng", width: "60%" },
    { title: "Views", dataIndex: "views", key: "views", width: "30%" },
  ];

  return (
    <>
      {checkPermission("article-performance", "aView") ? (
        <div>
          <h1 className="text-lg font-bold mb-4 flex">
            <RiArticleFill className="mr-1 mt-[6px] text-[18px]" /> Article
            Performance
          </h1>
          <Card className="flex-1 min-w-[300px]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                Top Articles
              </h2>
             
              <div className="flex justify-end gap-2">
                <Dropdown
                  menu={{
                    items: timeRangeItems,
                    onClick: ({ key }) => setArticleTimeRange(key),
                  }}
                >
                  <Button className="flex items-center border border-gray-300 font-medium">
                    <Space>
                      {articleTimeRange === "custom"
                        ? "Custom Range"
                        : `Last ${articleTimeRange} Days`}
                      <DownOutlined />
                    </Space>
                  </Button>
                </Dropdown>

                {articleTimeRange === "custom" && (
                  <RangePicker 
                    value={
                      articleDateFrom && articleDateTo
                        ? [dayjs(articleDateFrom), dayjs(articleDateTo)]
                        : null
                    }
                    onChange={(dates) => handleArticleDateChange(dates as [Moment, Moment] | null)}
                    className="!w-full max-w-[16rem] hover:border-red-600"
                    disabledDate={(current) => current && current > dayjs().endOf("day")}
                  />
                )}
              </div>
            </div>
            
            <Spin spinning={loading.articles}>
              <Table
                columns={columns}
                dataSource={articleData}
                className="border rounded-md"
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
                rowClassName={(_, index) =>
                  index % 2 !== 0 ? "bg-gray-100" : "bg-white"
                }
                locale={{ emptyText: "No articles found for the selected period" }}
              />
            </Spin>
          </Card>

          {/* Bar Layout */}
          <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Top Categories
                </h2>
                <div className="flex gap-2">
                  <Dropdown
                    menu={{
                      items: timeRangeItems,
                      onClick: ({ key }) => setCategoryTimeRange(key),
                    }}
                  >
                    <Button className="flex items-center border border-gray-300 font-medium">
                      <Space>
                        {categoryTimeRange === "custom"
                          ? "Custom Range"
                          : `Last ${categoryTimeRange} Days`}
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>
                  {categoryTimeRange === "custom" && (
                    <RangePicker
                      value={
                        categoryDateFrom && categoryDateTo
                          ? [dayjs(categoryDateFrom), dayjs(categoryDateTo)]
                          : null
                      }
                      onChange={(dates) => handleCategoryDateChange(dates as [Moment, Moment] | null)}
                      className="!w-full max-w-[16rem] hover:border-red-600"
                      disabledDate={(current) => current && current > dayjs().endOf("day")}
                    />
                  )}
                </div>
              </div>

              <Spin spinning={loading.categories}>
                <div style={{ height: 380, marginBottom: 20 }}>
                  {categoryData.labels.length > 0 ? (
                    <Bar data={categoryData} options={catbarOptions} />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      No category data available for the selected period
                    </div>
                  )}
                </div>
              </Spin>
            </Card>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Top Writers
                </h2>
                <div className="flex gap-2">
                  <Dropdown
                    menu={{
                      items: timeRangeItems,
                      onClick: ({ key }) => setWriterTimeRange(key),
                    }}
                  >
                    <Button className="flex items-center border border-gray-300 font-medium">
                      <Space>
                        {writerTimeRange === "custom"
                          ? "Custom Range"
                          : `Last ${writerTimeRange} Days`}
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>
                  {writerTimeRange === "custom" && (
                    <RangePicker
                      value={
                        writerDateFrom && writerDateTo
                          ? [dayjs(writerDateFrom), dayjs(writerDateTo)]
                          : null
                      }
                      onChange={(dates) => handleWriterDateChange(dates as [Moment, Moment] | null)}
                      className="!w-full max-w-[16rem] hover:border-red-600"
                      disabledDate={(current) => current && current > dayjs().endOf("day")}
                    />
                  )}
                </div>
              </div>

              <Spin spinning={loading.writers}>
                <div style={{ height: 380, marginBottom: 20 }}>
                  {writerData.labels.length > 0 ? (
                    <Bar data={writerData} options={barOptions} />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      No writer data available for the selected period
                    </div>
                  )}
                </div>
              </Spin>
            </Card>
          </div>
        </div>
      ) : (
        <Permissiondenied />
      )}
    </>
  );
}

// import { useState, useEffect } from "react";
// import { Bar } from "react-chartjs-2";
// import { RiArticleFill } from "react-icons/ri";
// import { ChartOptions } from "chart.js";

// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Filler,
//   BarElement,
// } from "chart.js";
// import { Button, Card, Dropdown, Space, Table, DatePicker, message, Spin } from "antd";
// import { DownOutlined } from "@ant-design/icons";
// import moment from "moment";
// import { createQueryString, usePermissions } from "../../utils/helpers";
// import Permissiondenied from "../notFound/Permissiondenied";
// import featuredFetch from "../../utils/featured-fetch";
// import { ApiResult } from "../../utils/api-common";
// import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
// import dayjs from "dayjs";
// import React from "react";

// // Register Chart.js components
// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   BarElement,
//   Title,
//   Tooltip,
//   Filler
// );

// const { RangePicker } = DatePicker;

// interface DataPoint {
//   date: string;
//   value: number;
// }

// export default function ArticlePerformance() {
//   const { checkPermission } = usePermissions();
//   const [ArticleData, setArticleData] = useState([]);
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [loading, setLoading] = useState({
//     articles: false,
//     categories: false,
//     writers: false
//   });
  
//   // Pagination states
//   const [pageSize, setPageSize] = useQueryState(
//     "pageSize",
//     parseAsInteger.withDefault(50)
//   );
//   const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));

//   // Time range items
//   const timeRangeItems = [
//     { key: "30", label: "Last 30 Days" },
//     { key: "15", label: "Last 15 Days" },
//     { key: "7", label: "Last 7 Days" },
//     { key: "custom", label: "Custom" },
//   ];

//   // Article states
//   const [articleTimeRange, setArticleTimeRange] = useQueryState(
//     "articleDayRange",
//     parseAsString.withDefault("30")
//   );
//   const [articleDateFrom, setArticleDateFrom] = useQueryState("articleDateFrom");
//   const [articleDateTo, setArticleDateTo] = useQueryState("articleDateTo");
//   const [articleDateRange, setArticleDateRange] = useState<any>(() => {
//     if (articleDateFrom && articleDateTo) {
//       return [moment(articleDateFrom), moment(articleDateTo)];
//     }
//     return [moment().subtract(29, "days"), moment()]; // Default 30 days
//   });

//   // Category states
//   const [categoryTimeRange, setCategoryTimeRange] = useQueryState(
//     "categoryDayRange",
//     parseAsString.withDefault("30")
//   );
//   const [categoryDateFrom, setCategoryDateFrom] = useQueryState("categoryDateFrom");
//   const [categoryDateTo, setCategoryDateTo] = useQueryState("categoryDateTo");
//   const [categoryDateRange, setCategoryDateRange] = useState<any>(() => {
//     if (categoryDateFrom && categoryDateTo) {
//       return [moment(categoryDateFrom), moment(categoryDateTo)];
//     }
//     return [moment().subtract(29, "days"), moment()]; // Default 30 days
//   });

//   // Writer states
//   const [writerTimeRange, setWriterTimeRange] = useQueryState(
//     "writerDayRange",
//     parseAsString.withDefault("30")
//   );
//   const [writerDateFrom, setWriterDateFrom] = useQueryState("writerDateFrom");
//   const [writerDateTo, setWriterDateTo] = useQueryState("writerDateTo");
//   const [writerDateRange, setWriterDateRange] = useState<any>(() => {
//     if (writerDateFrom && writerDateTo) {
//       return [moment(writerDateFrom), moment(writerDateTo)];
//     }
//     return [moment().subtract(29, "days"), moment()]; // Default 30 days
//   });

//   // Chart data states
//   const [categoryData, setCategoryData] = useState({
//     labels: [],
//     datasets: [
//       {
//         label: "Number of Views",
//         data: [],
//         backgroundColor: "#9932CC",
//         borderWidth: 0,
//       },
//     ],
//   });

//   const [writerData, setWriterData] = useState<any>({
//     labels: [],
//     datasets: [
//       {
//         label: "Number of Views",
//         data: [],
//         backgroundColor: "#9932CC",
//         borderWidth: 0,
//       },
//     ],
//   });

//   // Handle article date range change
//   const handleArticleDateChange = (dates: any | null) => {
//     if (dates && dates[0] && dates[1]) {
//       setArticleDateRange([dates[0], dates[1]]);
//       setArticleDateFrom(dates[0].format("YYYY-MM-DD"));
//       setArticleDateTo(dates[1].format("YYYY-MM-DD"));
//       setArticleTimeRange("custom");
//       fetchArticle(dates[0], dates[1]);
//     } else {
//       // Clear custom dates and reset to default time range
//       setArticleDateFrom(null);
//       setArticleDateTo(null);
//       const newRange = [moment().subtract(parseInt(articleTimeRange) - 1, "days"), moment()];
//       setArticleDateRange(newRange);
//       fetchArticle(newRange[0], newRange[1]);
//     }
//   };

//   // Handle category date range change
//   const handleCategoryDateChange = (dates: any | null) => {
//     if (dates && dates[0] && dates[1]) {
//       setCategoryDateRange([dates[0], dates[1]]);
//       setCategoryDateFrom(dates[0].format("YYYY-MM-DD"));
//       setCategoryDateTo(dates[1].format("YYYY-MM-DD"));
//       setCategoryTimeRange("custom");
//       fetchCategory(dates[0], dates[1]);
//     } else {
//       // Clear custom dates and reset to default time range
//       setCategoryDateFrom(null);
//       setCategoryDateTo(null);
//       const newRange = [moment().subtract(parseInt(categoryTimeRange) - 1, "days"), moment()];
//       setCategoryDateRange(newRange);
//       fetchCategory(newRange[0], newRange[1]);
//     }
//   };

//   // Handle writer date range change
//   const handleWriterDateChange = (dates: any | null) => {
//     if (dates && dates[0] && dates[1]) {
//       setWriterDateRange([dates[0], dates[1]]);
//       setWriterDateFrom(dates[0].format("YYYY-MM-DD"));
//       setWriterDateTo(dates[1].format("YYYY-MM-DD"));
//       setWriterTimeRange("custom");
//       fetchWriter(dates[0], dates[1]);
//     } else {
//       // Clear custom dates and reset to default time range
//       setWriterDateFrom(null);
//       setWriterDateTo(null);
//       const newRange = [moment().subtract(parseInt(writerTimeRange) - 1, "days"), moment()];
//       setWriterDateRange(newRange);
//       fetchWriter(newRange[0], newRange[1]);
//     }
//   };

//   // Update date ranges when time range changes
//   useEffect(() => {
//     if (articleTimeRange !== "custom") {
//       const newRange = [moment().subtract(parseInt(articleTimeRange) - 1, "days"), moment()];
//       setArticleDateRange(newRange);
//       setArticleDateFrom(null);
//       setArticleDateTo(null);
//       fetchArticle(newRange[0], newRange[1]);
//     }
//   }, [articleTimeRange]);

//   useEffect(() => {
//     if (categoryTimeRange !== "custom") {
//       const newRange = [moment().subtract(parseInt(categoryTimeRange) - 1, "days"), moment()];
//       setCategoryDateRange(newRange);
//       setCategoryDateFrom(null);
//       setCategoryDateTo(null);
//       fetchCategory(newRange[0], newRange[1]);
//     }
//   }, [categoryTimeRange]);

//   useEffect(() => {
//     if (writerTimeRange !== "custom") {
//       const newRange = [moment().subtract(parseInt(writerTimeRange) - 1, "days"), moment()];
//       setWriterDateRange(newRange);
//       setWriterDateFrom(null);
//       setWriterDateTo(null);
//       fetchWriter(newRange[0], newRange[1]);
//     }
//   }, [writerTimeRange]);

//   // --------------Top Article --------------
//   const fetchArticle = async (startDate?: moment.Moment, endDate?: moment.Moment) => {
//     const formattedStartDate = (startDate || articleDateRange[0]).format("YYYY-MM-DD");
//     const formattedEndDate = (endDate || articleDateRange[1]).format("YYYY-MM-DD");
  
//     const query = createQueryString({
//       startDate: formattedStartDate,
//       endDate: formattedEndDate,
//       page: page,
//       pageSize: pageSize
//     });
  
//     setLoading(prev => ({...prev, articles: true}));
//     setArticleData([])
//     try {
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `/metrics/top-articles?${query}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });
 
//       if (response && response.status === 1) {
//         const mappedData = response.payload.data.map((item: any, index: number) => ({
//           key: item.ID.toString(),  
//           serialNumber: (page - 1) * pageSize + index + 1,
//           name: item.title,       
//           nameLng: item.titleLng,  
//           views: item.totalViews,  
//         }));
//         setArticleData(mappedData);
//         setTotalRecords(response.payload.totalRecords || 0);
//       } else {
//         message.error(response?.message);
//       }
//     } catch (error: any) {
//       if (Array.isArray(error)) {
//         error.forEach((e: any) => {
//           message.error(e.trim());
//         });
//       } else {
//         message.error(error.message || "An error occurred");
//       }
//     } finally {
//       setLoading(prev => ({...prev, articles: false}));
//     }
//   };

//   // **Categories Bar Chart Data**
//   const fetchCategory = async (startDate?: moment.Moment, endDate?: moment.Moment) => {
//     const formattedStartDate = (startDate || categoryDateRange[0]).format("YYYY-MM-DD");
//     const formattedEndDate = (endDate || categoryDateRange[1]).format("YYYY-MM-DD");

//     const query = createQueryString({
//       startDate: formattedStartDate,
//       endDate: formattedEndDate,
//       limit: 20
//     });
//     setLoading(prev => ({...prev, categories: true}));
 
//     try {
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `/metrics/top-categories?${query}`,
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
//         // Check if there's any data in the payload
//         if (response.payload && response.payload.length > 0) {
//           const labels = response.payload.map((item: any) => 
//             item.nameLng ? [item.nameLng, item.name] : ["(not set)", "(not Set)"]
//           );
          
//           const data = response.payload.map((item: any) => item.totalViews);
          
//           setCategoryData({
//             labels,
//             datasets: [{
//               ...categoryData.datasets[0],
//               data,
//             }],
//           });
//         } else {
//           // No data found, keep categoryData empty
//           message.info("No category data found for the selected period");
//         }
//       } else {
//         message.error(response?.message || "Failed to fetch data");
//       }
//     } catch (error: any) {
//       message.error(error.message || "An error occurred");
//     } finally {
//       setLoading(prev => ({...prev, categories: false}));
//     }
//   };
//   //------------ Top Writer-------------------- 
//   const fetchWriter = async (startDate?: moment.Moment, endDate?: moment.Moment) => {
//     const formattedStartDate = (startDate || writerDateRange[0]).format("YYYY-MM-DD");
//     const formattedEndDate = (endDate || writerDateRange[1]).format("YYYY-MM-DD");

//     const query = createQueryString({
//       startDate: formattedStartDate,
//       endDate: formattedEndDate,
//       limit: 20
//     });

//     setLoading(prev => ({...prev, writers: true}));
//     try {
//       const response = await featuredFetch<ApiResult<any>>({
//         input: `/metrics/top-writers?${query}`,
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
//         const labels = response.payload.map((item: any) => {
//           const firstName = item.firstName || "";
//           const lastName = item.lastName || "";
//           const firstNameLng = item.firstNameLng || "";
//           const lastNameLng = item.lastNameLng || "";
          
//           return [
//             `${firstNameLng} ${lastNameLng}`.trim() || "(not set)",
//             `${firstName} ${lastName}`.trim() || "(not set)"
//           ];
//         });
        
//         const data = response.payload.map((item: any) => item.totalViews);
        
//         setWriterData({
//           labels,
//           datasets: [{
//             label: "Number of Views",
//             data,
//             backgroundColor: "#9932CC",
//             borderWidth: 0,
//           }],
//         });
//       } else {
//         message.error(response?.message || "Failed to fetch data");
//       }
//     } catch (error: any) {
//       message.error(error.message || "An error occurred");
//     } finally {
//       setLoading(prev => ({...prev, writers: false}));
//     }
//   };

//   // Initial data fetch
//   useEffect(() => {
//     fetchArticle();
//     fetchCategory();
//     fetchWriter();
//   }, [page, pageSize]);

//   // Chart options
//   const catbarOptions: ChartOptions<"bar"> = {
//     responsive: true,
//     maintainAspectRatio: false,
//     scales: {
//       x: {
//         ticks: {
//           callback: function (val, index) {
//             const labelPair = this.chart.data.labels?.[index] || ["", ""];
//             return [labelPair[0], labelPair[1]];
//           },
//           font: {
//             size: 12,
//             weight: "bold",
//           },
//         },
//       },
//       y: {
//         beginAtZero: true,
//       },
//     },
//     plugins: {
//       legend: {
//         display: true,
//         position: "top",
//       },
//       tooltip: {
//         callbacks: {
//           title: (tooltipItems) => {
//             const index = tooltipItems[0]?.dataIndex;
//             const labels = tooltipItems.chart.data.labels;
//             return labels?.[index]?.join(" / ") || "";
//           },
//           label: (context) => `Views: ${context.raw}`,
//         },
//       },
//     },
//   };

//   const barOptions: ChartOptions<"bar"> = {
//     responsive: true,
//     maintainAspectRatio: false,
//     scales: {
//       x: {
//         ticks: {
//           callback: function (val, index) {
//             const labelPair = writerData?.labels?.[index] || ["", ""];
//             return [labelPair[0], labelPair[1]];
//           },
//           font: (context) => {
//             return {
//               size: 12,
//               weight: "bold" as const,
//             };
//           },
//         },
//       },
//       y: {
//         beginAtZero: true,
//       },
//     },
//     plugins: {
//       legend: {
//         display: true,
//         position: "top",
//       },
//       tooltip: {
//         callbacks: {
//           title: (tooltipItems) => {
//             const index = tooltipItems[0]?.dataIndex;
//             return writerData?.labels?.[index]?.join(" / ") || "";
//           },
//         },
//       },
//     },
//   };

//   const columns = [
//     {
//       title: "S.No",
//       dataIndex: "serialNumber",
//       key: "serialNumber",
//       width: "7%",
//     },
//     { title: "Title", dataIndex: "nameLng", key: "nameLng", width: "60%" },
//     { title: "Views", dataIndex: "views", key: "views", width: "30%" },
//   ];

//   return (
//     <>
//       {checkPermission("article-performance", "aView") ? (
//         <div>
//           <h1 className="text-lg font-bold mb-4 flex">
//             <RiArticleFill className="mr-1 mt-[6px] text-[18px]" /> Article
//             Performance
//           </h1>
//           <Card className="flex-1 min-w-[300px]">
//             <div className="flex justify-between items-center mb-4">
//               <h2 className="text-lg font-semibold text-gray-800">
//                 Top Articles
//               </h2>
             
//               <div className="flex justify-end gap-2">
//                 <Dropdown
//                   menu={{
//                     items: timeRangeItems,
//                     onClick: ({ key }) => setArticleTimeRange(key),
//                   }}
//                 >
//                   <Button className="flex items-center border border-gray-300 font-medium">
//                     <Space>
//                       {articleTimeRange === "custom"
//                         ? "Custom Range"
//                         : `Last ${articleTimeRange} Days`}
//                       <DownOutlined />
//                     </Space>
//                   </Button>
//                 </Dropdown>

//                 {articleTimeRange === "custom" && (
//                   <RangePicker 
//                     value={
//                       articleDateFrom && articleDateTo
//                         ? [dayjs(articleDateFrom), dayjs(articleDateTo)]
//                         : null
//                     }
//                     onChange={handleArticleDateChange}
//                     className="!w-full max-w-[16rem] hover:border-red-600"
//                     disabledDate={(current) => current && current > dayjs().endOf("day")}
//                   />
//                 )}
//               </div>
//             </div>
            
//             <Spin spinning={loading.articles}>
//               <Table
//                 columns={columns}
//                 dataSource={ArticleData}
//                 className="border rounded-md"
//                 pagination={{
//                   current: page,
//                   pageSize: pageSize,
//                   total: totalRecords,
//                   showSizeChanger: true,
//                   pageSizeOptions: ["10", "20", "50", "100"],
//                   showTotal: (total, range) =>
//                     `Showing ${range[0]}-${range[1]} of ${total} records`,
//                   onChange: (newPage, newSize) => {
//                     setPage(newPage);
//                     setPageSize(newSize);
//                   },
//                 }}
//                 rowClassName={(_, index) =>
//                   index % 2 !== 0 ? "bg-gray-100" : "bg-white"
//                 }
//               />
//             </Spin>
//           </Card>

//           {/* Bar Layout */}
//           <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
//             <Card className="flex-1 min-w-[300px]">
//               <div className="flex justify-between items-center mb-4">
//                 <h2 className="text-lg font-semibold text-gray-800">
//                   Top Categories
//                 </h2>
//                 <div className="flex gap-2">
//                   <Dropdown
//                     menu={{
//                       items: timeRangeItems,
//                       onClick: ({ key }) => setCategoryTimeRange(key),
//                     }}
//                   >
//                     <Button className="flex items-center border border-gray-300 font-medium">
//                       <Space>
//                         {categoryTimeRange === "custom"
//                           ? "Custom Range"
//                           : `Last ${categoryTimeRange} Days`}
//                         <DownOutlined />
//                       </Space>
//                     </Button>
//                   </Dropdown>
//                   {categoryTimeRange === "custom" && (
//                     <RangePicker
//                       value={
//                         categoryDateFrom && categoryDateTo
//                           ? [dayjs(categoryDateFrom), dayjs(categoryDateTo)]
//                           : null
//                       }
//                       onChange={handleCategoryDateChange}
//                       className="!w-full max-w-[16rem] hover:border-red-600"
//                       disabledDate={(current) => current && current > dayjs().endOf("day")}
//                     />
//                   )}
//                 </div>
//               </div>

//               <Spin spinning={loading.categories}>
//                 <div style={{ height: 380, marginBottom: 20 }}>
//                   {categoryData.labels.length > 0 ? (
//                     <Bar data={categoryData} options={catbarOptions} />
//                   ) : (
//                     <div className="flex items-center justify-center h-full">
//                       No data available
//                     </div>
//                   )}
//                 </div>
//               </Spin>
//             </Card>
//           </div>

//           <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
//             <Card className="flex-1 min-w-[300px]">
//               <div className="flex justify-between items-center mb-4">
//                 <h2 className="text-lg font-semibold text-gray-800">
//                   Top Writers
//                 </h2>
//                 <div className="flex gap-2">
//                   <Dropdown
//                     menu={{
//                       items: timeRangeItems,
//                       onClick: ({ key }) => setWriterTimeRange(key),
//                     }}
//                   >
//                     <Button className="flex items-center border border-gray-300 font-medium">
//                       <Space>
//                         {writerTimeRange === "custom"
//                           ? "Custom Range"
//                           : `Last ${writerTimeRange} Days`}
//                         <DownOutlined />
//                       </Space>
//                     </Button>
//                   </Dropdown>
//                   {writerTimeRange === "custom" && (
//                     <RangePicker
//                       value={
//                         writerDateFrom && writerDateTo
//                           ? [dayjs(writerDateFrom), dayjs(writerDateTo)]
//                           : null
//                       }
//                       onChange={handleWriterDateChange}
//                       className="!w-full max-w-[16rem] hover:border-red-600"
//                       disabledDate={(current) => current && current > dayjs().endOf("day")}
//                     />
//                   )}
//                 </div>
//               </div>

//               <Spin spinning={loading.writers}>
//                 <div style={{ height: 380, marginBottom: 20 }}>
//                   {writerData.labels.length > 0 ? (
//                     <Bar data={writerData} options={barOptions} />
//                   ) : (
//                     <div className="flex items-center justify-center h-full">
//                       No data available
//                     </div>
//                   )}
//                 </div>
//               </Spin>
//             </Card>
//           </div>
//         </div>
//       ) : (
//         <Permissiondenied />
//       )}
//     </>
//   );
// }
