import { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import { RiArticleFill } from "react-icons/ri";
import { ChartOptions } from "chart.js";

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
import moment from "moment";
import { createQueryString, usePermissions } from "../../utils/helpers";
import Permissiondenied from "../notFound/Permissiondenied";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import dayjs from "dayjs";
import React from "react";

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

interface DataPoint {
  date: string;
  value: number;
}

export default function ArticlePerformance() {
  const { checkPermission } = usePermissions();
  const [ArticleData, setArticleData] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState({
    articles: false,
    categories: false,
    writers: false
  });
  
  // Pagination states
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(50)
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
  const [articleDateRange, setArticleDateRange] = useState<any>(() => {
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
  const [categoryDateFrom, setCategoryDateFrom] = useQueryState("categoryDateFrom");
  const [categoryDateTo, setCategoryDateTo] = useQueryState("categoryDateTo");
  const [categoryDateRange, setCategoryDateRange] = useState<any>(() => {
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
  const [writerDateRange, setWriterDateRange] = useState<any>(() => {
    if (writerDateFrom && writerDateTo) {
      return [moment(writerDateFrom), moment(writerDateTo)];
    }
    return [moment().subtract(29, "days"), moment()]; // Default 30 days
  });

  // Chart data states
  const [categoryData, setCategoryData] = useState({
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

  const [writerData, setWriterData] = useState<any>({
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

  // Handle article date range change
  const handleArticleDateChange = (dates: any | null) => {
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
      const newRange = [moment().subtract(parseInt(articleTimeRange) - 1, "days"), moment()];
      setArticleDateRange(newRange);
      fetchArticle(newRange[0], newRange[1]);
    }
  };

  // Handle category date range change
  const handleCategoryDateChange = (dates: any | null) => {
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
      const newRange = [moment().subtract(parseInt(categoryTimeRange) - 1, "days"), moment()];
      setCategoryDateRange(newRange);
      fetchCategory(newRange[0], newRange[1]);
    }
  };

  // Handle writer date range change
  const handleWriterDateChange = (dates: any | null) => {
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
      const newRange = [moment().subtract(parseInt(writerTimeRange) - 1, "days"), moment()];
      setWriterDateRange(newRange);
      fetchWriter(newRange[0], newRange[1]);
    }
  };

  // Update date ranges when time range changes
  useEffect(() => {
    if (articleTimeRange !== "custom") {
      const newRange = [moment().subtract(parseInt(articleTimeRange) - 1, "days"), moment()];
      setArticleDateRange(newRange);
      setArticleDateFrom(null);
      setArticleDateTo(null);
      fetchArticle(newRange[0], newRange[1]);
    }
  }, [articleTimeRange]);

  useEffect(() => {
    if (categoryTimeRange !== "custom") {
      const newRange = [moment().subtract(parseInt(categoryTimeRange) - 1, "days"), moment()];
      setCategoryDateRange(newRange);
      setCategoryDateFrom(null);
      setCategoryDateTo(null);
      fetchCategory(newRange[0], newRange[1]);
    }
  }, [categoryTimeRange]);

  useEffect(() => {
    if (writerTimeRange !== "custom") {
      const newRange = [moment().subtract(parseInt(writerTimeRange) - 1, "days"), moment()];
      setWriterDateRange(newRange);
      setWriterDateFrom(null);
      setWriterDateTo(null);
      fetchWriter(newRange[0], newRange[1]);
    }
  }, [writerTimeRange]);

  // --------------Top Article --------------
  const fetchArticle = async (startDate?: moment.Moment, endDate?: moment.Moment) => {
    const formattedStartDate = (startDate || articleDateRange[0]).format("YYYY-MM-DD");
    const formattedEndDate = (endDate || articleDateRange[1]).format("YYYY-MM-DD");
  
    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      page: page,
      pageSize: pageSize
    });
  
    setLoading(prev => ({...prev, articles: true}));
    try {
      const response = await featuredFetch<ApiResult<any>>({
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
        const mappedData = response.payload.data.map((item: any, index: number) => ({
          key: item.ID.toString(),  
          serialNumber: (page - 1) * pageSize + index + 1,
          name: item.title,       
          nameLng: item.titleLng,  
          views: item.totalViews,  
        }));
        setArticleData(mappedData);
        setTotalRecords(response.payload.totalRecords || 0);
      } else {
        message.error(response?.message);
      }
    } catch (error: any) {
      if (Array.isArray(error)) {
        error.forEach((e: any) => {
          message.error(e.trim());
        });
      } else {
        message.error(error.message || "An error occurred");
      }
    } finally {
      setLoading(prev => ({...prev, articles: false}));
    }
  };

  // **Categories Bar Chart Data**
  const fetchCategory = async (startDate?: moment.Moment, endDate?: moment.Moment) => {
    const formattedStartDate = (startDate || categoryDateRange[0]).format("YYYY-MM-DD");
    const formattedEndDate = (endDate || categoryDateRange[1]).format("YYYY-MM-DD");

    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      limit: 20
    });

    setLoading(prev => ({...prev, categories: true}));
    try {
      const response = await featuredFetch<ApiResult<any>>({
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
        const labels = response.payload.map((item: any) => 
          item.nameLng ? [item.nameLng, item.name] : ["(not set)", "(not Set)"]
        );
        
        const data = response.payload.map((item: any) => item.totalViews);
        
        setCategoryData({
          labels,
          datasets: [{
            ...categoryData.datasets[0],
            data,
          }],
        });
      } else {
        message.error(response?.message || "Failed to fetch data");
      }
    } catch (error: any) {
      message.error(error.message || "An error occurred");
    } finally {
      setLoading(prev => ({...prev, categories: false}));
    }
  };

  //------------ Top Writer-------------------- 
  const fetchWriter = async (startDate?: moment.Moment, endDate?: moment.Moment) => {
    const formattedStartDate = (startDate || writerDateRange[0]).format("YYYY-MM-DD");
    const formattedEndDate = (endDate || writerDateRange[1]).format("YYYY-MM-DD");

    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      limit: 20
    });

    setLoading(prev => ({...prev, writers: true}));
    try {
      const response = await featuredFetch<ApiResult<any>>({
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
        const labels = response.payload.map((item: any) => {
          const firstName = item.firstName || "";
          const lastName = item.lastName || "";
          const firstNameLng = item.firstNameLng || "";
          const lastNameLng = item.lastNameLng || "";
          
          return [
            `${firstNameLng} ${lastNameLng}`.trim() || "(not set)",
            `${firstName} ${lastName}`.trim() || "(not set)"
          ];
        });
        
        const data = response.payload.map((item: any) => item.totalViews);
        
        setWriterData({
          labels,
          datasets: [{
            label: "Number of Views",
            data,
            backgroundColor: "#9932CC",
            borderWidth: 0,
          }],
        });
      } else {
        message.error(response?.message || "Failed to fetch data");
      }
    } catch (error: any) {
      message.error(error.message || "An error occurred");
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
          callback: function (val, index) {
            const labelPair = this.chart.data.labels?.[index] || ["", ""];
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
          title: (tooltipItems) => {
            const index = tooltipItems[0]?.dataIndex;
            const labels = tooltipItems.chart.data.labels;
            return labels?.[index]?.join(" / ") || "";
          },
          label: (context) => `Views: ${context.raw}`,
        },
      },
    },
  };

  const barOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: {
          callback: function (val, index) {
            const labelPair = writerData?.labels?.[index] || ["", ""];
            return [labelPair[0], labelPair[1]];
          },
          font: (context) => {
            return {
              size: 12,
              weight: "bold" as const,
            };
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
          title: (tooltipItems) => {
            const index = tooltipItems[0]?.dataIndex;
            return writerData?.labels?.[index]?.join(" / ") || "";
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
                    onChange={handleArticleDateChange}
                    className="!w-full max-w-[16rem] hover:border-red-600"
                    disabledDate={(current) => current && current > dayjs().endOf("day")}
                  />
                )}
              </div>
            </div>
            
            <Spin spinning={loading.articles}>
              <Table
                columns={columns}
                dataSource={ArticleData}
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
                      onChange={handleCategoryDateChange}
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
                    <div className="flex items-center justify-center h-full">
                      No data available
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
                      onChange={handleWriterDateChange}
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
                    <div className="flex items-center justify-center h-full">
                      No data available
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
// import { Button, Card, Dropdown, Space, Table, DatePicker, message } from "antd";
// import { DownOutlined } from "@ant-design/icons";
// import moment from "moment";
// import { createQueryString, usePermissions } from "../../utils/helpers";
// import Permissiondenied from "../notFound/Permissiondenied";
// import featuredFetch from "../../utils/featured-fetch";
// import { ApiResult } from "../../utils/api-common";
// import React from "react";
// import { parseAsInteger, useQueryState } from "nuqs";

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
//   const [ArticleData,setArticleData]=useState([])
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [pageSize, setPageSize] = useQueryState(
//     "pageSize",
//     parseAsInteger.withDefault(50)
//   );
//   const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));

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


//   const timeRangeItems = [
//     { key: "30", label: "Last 30 Days" },
//     { key: "15", label: "Last 15 Days" },
//     { key: "7", label: "Last 7 Days" },
//     { key: "custom", label: "Custom" },
//   ];

//   const [chartTimeRange] = useState<string>("30");
//   const [channelTimeRange, setChannelTimeRange] = useState<string>("30");
//   const [manualTimeRange, setManualTimeRange] = useState<string>("30");
//   const [writerTimeRange, setWriterTimeRange] = useState<string>("30");

//   // Separate date ranges for each section
//   const [chartData, setChartData] = useState<DataPoint[]>([]);
//   const [channelCustomDateRange, setChannelCustomDateRange] = useState<
//     [moment.Moment | null, moment.Moment | null] | null
//   >(null);
//   const [manualCustomDateRange, setManualCustomDateRange] = useState<
//     [moment.Moment | null, moment.Moment | null] | null
//   >(null);

//   // console.log(chartData, channelCustomDateRange, manualCustomDateRange);

//   // **Generate Data on Load & Time Range Change for Chart**
//   useEffect(() => {
//     if (chartTimeRange !== "custom") {
//       generateChartData(parseInt(chartTimeRange, 10));
//     }
//   }, [chartTimeRange]);

//   // **Generate Data on Load & Time Range Change for Channel Source**
//   useEffect(() => {
//     if (channelTimeRange !== "custom") {
//     }
//   }, [channelTimeRange]);

//   useEffect(() => {
//     if (writerTimeRange !== "custom") {
//       // You could add specific data generation for manual source if needed
//     }
//   }, [writerTimeRange]);

//   // **Generate Dynamic Chart Data**
//   const generateChartData = (days: number) => {
//     const today = new Date();
//     const tempData: DataPoint[] = [];

//     for (let i = days - 1; i >= 0; i--) {
//       const date = new Date();
//       date.setDate(today.getDate() - i);
//       const formattedDate = `${date.getDate()}-${date.toLocaleString("en-us", {
//         month: "short",
//       })}`;

//       tempData.push({
//         date: formattedDate,
//         value: Math.floor(Math.random() * (50000 - 10000) + 10000),
//       });
//     }

//     setChartData(tempData);
//   };

//   // **Handle Custom Date Selection for Channel Source**
//   const handleChannelCustomDateChange: any = (
//     dates: [moment.Moment | null, moment.Moment | null] | null
//   ) => {
//     setChannelCustomDateRange(dates);
//     if (dates && dates[0] && dates[1]) {
//       // Custom logic for Channel Source data if needed
//     }
//   };

//   // **Handle Custom Date Selection for Manual Source**
//   const handleManualCustomDateChange: any = (
//     dates: [moment.Moment | null, moment.Moment | null] | null
//   ) => {
//     setManualCustomDateRange(dates);
//     if (dates && dates[0] && dates[1]) {
//       // Custom logic for Manual Source data if needed
//     }
//   };

//   // --------------Top Article --------------
//   const fetchArticle = async () => {
//     // setChannelLoading(true);
//     // const formattedStartDate = channelDateRange[0].format("YYYY-MM-DD");
//     // const formattedEndDate = channelDateRange[1].format("YYYY-MM-DD");
  
//     const query = createQueryString({
//       // startDate: formattedStartDate,
//       // endDate: formattedEndDate,
//       startDate: '2019-01-01',
//       endDate: '2025-05-28',
//     });
  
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
//           name: item.title,       
//           nameLng: item.titleLng,  
//           views: item.totalViews,  
//         }));
//         setArticleData(mappedData);
//       } else {
//         message.error(response?.message);
//       }
//     } catch (error: any) {
//       // Improved error handling
//       if (Array.isArray(error)) {
//         error.forEach((e: any) => {
//           message.error(e.trim());
//         });
//       } else {
//         message.error(error.message || "An error occurred");
//       }
//     } finally {
//       // setChannelLoading(false);
//     }
//   };

//   useEffect(()=>{
//     fetchArticle()
//   },[])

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

//   // **Categories Bar Chart Data**

//   const fetchCategory = async () => {
//     // setLoading(true);
//     const query = createQueryString({
//       // startDate: formattedStartDate,
//       // endDate: formattedEndDate,
//       startDate: '2019-01-01',
//       endDate: '2025-05-28',
//       limit: 20
//     });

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
//         const labels = response.payload.map((item: any) => 
//           item.nameLng ? [item.nameLng, item.name] : ["(not set)", "(not Set)"]
//         );
        
//         const data = response.payload.map((item: any) => item.totalViews);
        
//         setCategoryData({
//           labels,
//           datasets: [{
//             ...categoryData.datasets[0],
//             data,
//           }],
//         });
//       } else {
//         message.error(response?.message || "Failed to fetch data");
//       }
//     } catch (error: any) {
//       message.error(error.message || "An error occurred");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(()=>{
//     fetchCategory()
//   },[])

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

//  //------------ Top Writer-------------------- 

//  const fetchWriter = async () => {
//   const query = createQueryString({
//     startDate: '2019-01-01',
//     endDate: '2025-05-28',
//     limit: 20
//   });

//   try {
//     const response = await featuredFetch<ApiResult<any>>({
//       input: `/metrics/top-writers?${query}`,
//       init: {
//         method: "GET",
//         headers: {
//           source: "web-admin",
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//         },
//       },
//     });

//     if (response?.status === 1) {
//       const labels = response.payload.map((item: any) => {
//         const firstName = item.firstName || "";
//         const lastName = item.lastName || "";
//         const firstNameLng = item.firstNameLng || "";
//         const lastNameLng = item.lastNameLng || "";
        
//         return [
//           `${firstNameLng} ${lastNameLng}`.trim() || "(not set)",
//           `${firstName} ${lastName}`.trim() || "(not set)"
//         ];
//       });
      
//       const data = response.payload.map((item: any) => item.totalViews);
      
//       setWriterData({
//         labels,
//         datasets: [{
//           label: "Number of Views",
//           data,
//           backgroundColor: "#9932CC",
//           borderWidth: 0,
//         }],
//       });
//     } else {
//       message.error(response?.message || "Failed to fetch data");
//     }
//   } catch (error: any) {
//     message.error(error.message || "An error occurred");
//   }
// };

// const barOptions: ChartOptions<"bar"> = {
//   responsive: true,
//   maintainAspectRatio: false,
//   scales: {
//     x: {
//       ticks: {
//         callback: function (val, index) {
//           const labelPair = writerData?.labels?.[index] || ["", ""];
//           return [labelPair[0], labelPair[1]];
//         },
//         font: (context) => {
//           return {
//             size: 12,
//             weight: "bold" as const,
//           };
//         },
//       },
//     },
//     y: {
//       beginAtZero: true,
//     },
//   },
//   plugins: {
//     legend: {
//       display: true,
//       position: "top",
//     },
//     tooltip: {
//       callbacks: {
//         title: (tooltipItems) => {
//           const index = tooltipItems[0]?.dataIndex;
//           return writerData?.labels?.[index]?.join(" / ") || "";
//         },
//       },
//     },
//   },
// };

// useEffect(() => {
//   fetchWriter();
// }, []);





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
//                 {/* Dropdown without animation */}
//                 <Dropdown
//                   menu={{
//                     items: timeRangeItems,
//                     onClick: ({ key }) => setChannelTimeRange(key),
//                   }}
//                 >
//                   <Button className="flex items-center border border-gray-300 font-medium">
//                     <Space>
//                       {channelTimeRange === "custom"
//                         ? "Custom Range"
//                         : `Last ${channelTimeRange} Days`}
//                       <DownOutlined />
//                     </Space>
//                   </Button>
//                 </Dropdown>

//                 {/* RangePicker without animation */}
//                 <div
//                   className={channelTimeRange === "custom" ? "block" : "hidden"}
//                 >
//                   <RangePicker onChange={handleChannelCustomDateChange}  className="!w-full max-w-[16rem] hover:border-red-600" />
//                 </div>
//               </div>
//             </div>
//                         <Table
//                           columns={columns}
//                           dataSource={ArticleData}
//                           className="border rounded-md "
//                           // className="px-4"
//                           pagination={{
//                             current: page,
//                             pageSize: pageSize,
//                             total: totalRecords,
//                             showSizeChanger: true,
//                             pageSizeOptions: ["10", "20", "50", "100"],
//                             showTotal: (total, range) =>
//                               `Showing ${range[0]}-${range[1]} of ${total} records`,
            
//                             onChange: (newPage, newSize) => {
//                               setPage(newPage);
//                               setPageSize(newSize);
//                             },
//                           }}
//                           rowClassName={(_, index) =>
//                             index % 2 !== 0 ? "bg-gray-100" : "bg-white"
//                           }
//                           // bordered={false}
//                         />

//             {/* <Table
//               columns={columns}
//               dataSource={ArticleData}
//               pagination={{
//                 // current: page,
//                 // pageSize: pageSize,
//                 // total: totalRecords,
//                 showSizeChanger: true,
//                 pageSizeOptions: ["10", "20", "50", "100"],
//                 showTotal: (total, range) =>
//                   `Showing ${range[0]}-${range[1]} of ${total} records`,

//                 // onChange: (newPage, newSize) => {
//                 //   setPage(newPage);
//                 //   setPageSize(newSize);
//                 // },
//               }}
//               rowClassName={(_, index) =>
//                 index % 2 === 0 ? "bg-gray-50" : "bg-white"
//               }
//               className="border rounded-md"
//             /> */}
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
//                       onClick: ({ key }) => setManualTimeRange(key),
//                     }}
//                     className={`transform transition-all duration-700 ease-in-out ${
//                       manualTimeRange === "custom"
//                         ? "opacity-100 translate-x-0 delay-[50ms] "
//                         : "opacity-100 translate-x-72 delay-0 !duration-500"
//                     }`}
//                   >
//                     <Button className="flex items-center border border-gray-300 font-medium">
//                       <Space>
//                         {manualTimeRange === "custom"
//                           ? "Custom Range"
//                           : `Last ${manualTimeRange} Days`}
//                         <DownOutlined />
//                       </Space>
//                     </Button>
//                   </Dropdown>
//                   <div
//                     className={`flex justify-end transform transition-all duration-700 ease-in-out ${
//                       manualTimeRange === "custom"
//                         ? "opacity-100 translate-x-0 h-auto delay-[150ms]"
//                         : "opacity-0 translate-x-[130px] h-0 overflow-hidden delay-0 pointer-events-none"
//                     }`}
//                   >
//                     <RangePicker
//                      className="!w-full max-w-[16rem] hover:border-red-600"
//                       onChange={handleManualCustomDateChange}
//                       // value={manualCustomDateRange}
//                     />
//                   </div>
//                 </div>
//               </div>

//               {/* Bar Chart for Top Categories */}
//               <div style={{ height: 380, marginBottom: 20 }}>
//         <Bar data={categoryData} options={catbarOptions} />
//       </div>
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
//                     className={`transform transition-all duration-700 ease-in-out ${
//                       writerTimeRange === "custom"
//                         ? "opacity-100 translate-x-0 delay-[50ms] "
//                         : "opacity-100 translate-x-72 delay-0 !duration-500"
//                     }`}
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
//                   <div
//                     className={`flex justify-end transform transition-all duration-700 ease-in-out ${
//                       writerTimeRange === "custom"
//                         ? "opacity-100 translate-x-0 h-auto delay-[150ms]"
//                         : "opacity-0 translate-x-[130px] h-0 overflow-hidden delay-0 pointer-events-none"
//                     }`}
//                   >
//                     <RangePicker
//                      className="!w-full max-w-[16rem] hover:border-red-600"
//                       onChange={handleManualCustomDateChange}
//                       // value={manualCustomDateRange}
//                     />
//                   </div>
//                 </div>
//               </div>

//               {/* Bar Chart for Top Categories */}
//               <div style={{ height: 380, marginBottom: 20 }}>
//               <Bar data={writerData} options={barOptions} />
//               </div>
//             </Card>
//           </div>
//         </div>
//       ) : (
//         <Permissiondenied />
//       )}
//     </>
//   );
// }
