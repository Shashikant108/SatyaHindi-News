import { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import { LiaSitemapSolid } from "react-icons/lia";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
} from "chart.js";
import {
  Card,
  Table,
  Typography,
  DatePicker,
  Select,
  message,
} from "antd";
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  // DownOutlined,
} from "@ant-design/icons";
// import type { TooltipProps } from "antd";
import moment from "moment";
import Permissiondenied from "../notFound/Permissiondenied";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
// import React from "react";
import { parseAsString, useQueryState } from "nuqs";
import dayjs from "dayjs";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler
);

const { RangePicker } = DatePicker;

interface DataPoint {
  date: string;
  value: number;
}

interface TrafficData {
  day: string;
  activeUsers: number;
  newUsers: number;
  screenPageViews: number;
}

interface TrafficResponse {
  dailyMetrics: TrafficData[];
  summary: {
    totalActiveUsers: number;
    totalNewUsers: number;
    totalScreenPageViews: number;
  };
}

interface ChannelData {
  key: string;
  name: string;
  stage: number;
  probability: number;
  users?: number;
  medium?: string;
}

export default function ProjectsByStage() {
  const { checkPermission } = usePermissions();
  const pipelineItems = [
    { key: "activeUsers", label: "Active Users" },
    { key: "newUsers", label: "New Users" },
    { key: "screenPageViews", label: "Page Views" },
  ];

  const timeRangeItems = [
    { key: "30", label: "Last 30 Days" },
    { key: "15", label: "Last 15 Days" },
    { key: "7", label: "Last 7 Days" },
    { key: "custom", label: "Custom" },
  ];

  // Website Traffic states
  const [chartTimeRange, setChartTimeRange] = useQueryState(
    "chartDayRange",
    parseAsString.withDefault("7")
  );
  const [chartCustomDateRange, setChartCustomDateRange] = useState<
    any
  >(null);
  const [chartData, setChartData] = useState<DataPoint[]>([]);
  const [trafficData, setTrafficData] = useState<TrafficData[]>([]);
  // const [summaryData, setSummaryData] = useState<any>(null);
  const [pipelineType, setPipelineType] = useQueryState(
    "UserType",
    parseAsString.withDefault("activeUsers")
  );

  // Channel Source states
  const [channelTimeRange, setChannelTimeRange] = useQueryState(
    "channelDayRange",
    parseAsString.withDefault("30")
  );
  const [channelCustomDateRange, setChannelCustomDateRange] = useState<
    [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  >(null);
  const [channelData, setChannelData] = useState<ChannelData[]>([]);
  const [channelLoading, setChannelLoading] = useState<boolean>(false);

  // Manual Source states
  const [manualTimeRange, setManualTimeRange] = useQueryState(
    "manualDayRange",
    parseAsString.withDefault("30")
  );
  const [manualCustomDateRange, setManualCustomDateRange] = useState<
    any
  >(null);
  const [manualData, setManualData] = useState<ChannelData[]>([]);
  const [manualLoading, setManualLoading] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);

  // Initialize date ranges
  const getDefaultDateRange = (days: string) => {
    const daysNum = parseInt(days);
    return [moment().subtract(daysNum - 1, "days"), moment()] as [
      moment.Moment,
      moment.Moment
    ];
  };

  const [chartDateRange, setChartDateRange] = useState<
    [moment.Moment, moment.Moment]
  >(getDefaultDateRange("7"));
  const [channelDateRange, setChannelDateRange] = useState<
    any
  >(getDefaultDateRange("30"));
  const [manualDateRange, setManualDateRange] = useState<
    [moment.Moment, moment.Moment]
  >(getDefaultDateRange("30"));

  // Website Traffic functions
  const fetchtraffic = async () => {
    setLoading(true);
    const formattedStartDate = chartDateRange[0].format("YYYY-MM-DD");
    const formattedEndDate = chartDateRange[1].format("YYYY-MM-DD");

    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      type: pipelineType,
    });

    try {
      const response = await featuredFetch<ApiResult<TrafficResponse>>({
        input: `/metrics/traffic?${query}`,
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
        setTrafficData(response.payload.dailyMetrics);
        // setSummaryData(response.payload.summary);
      } else {
        message.error(response?.message || "Failed to load traffic data");
      }
    } catch (error: any) {
      message.error(error.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const updateChartData = () => {
    const filteredData = trafficData
      .filter((item) => {
        const itemDate = moment(item.day, "D MMM YYYY");
        return itemDate.isBetween(
          chartDateRange[0],
          chartDateRange[1],
          null,
          "[]"
        );
      })
      .sort((a, b) =>
        moment(a.day, "D MMM YYYY").diff(moment(b.day, "D MMM YYYY"))
      );

    const formattedData = filteredData.map((item) => ({
      date: item.day,
      value: item[pipelineType as keyof TrafficData] as number,
    }));

    setChartData(formattedData);
  };

  const handleChartCustomDateChange = (
    dates:any
  ) => {
    if (dates && dates[0] && dates[1]) {
      setChartCustomDateRange(dates);
      setChartDateRange([dates[0], dates[1]]);
      setChartTimeRange("custom");
    } else {
      setChartCustomDateRange(null);
      const defaultDates = getDefaultDateRange("7");
      setChartDateRange(defaultDates);
      setChartTimeRange("7");
    }
  };

  // Channel Source functions
  const fetchChannel = async () => {
    setChannelLoading(true);
    const formattedStartDate = channelDateRange[0].format("YYYY-MM-DD");
    const formattedEndDate = channelDateRange[1].format("YYYY-MM-DD");

    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
    });

    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `/analytics/traffic/source?type=channel&${query}`,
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
        const mappedData = response.payload.map((item: any, index: number) => ({
          key: index.toString(),
          name: item.channel,
          stage: item.sessions,
          probability: item.change,
          users: item.users,
        }));
        setChannelData(mappedData);
      } else {
        message.error(response?.message || "Failed to load channel data");
      }
    } catch (error: any) {
      message.error(error.message || "An error occurred");
    } finally {
      setChannelLoading(false);
    }
  };

  const handleChannelCustomDateChange = (
    dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null,
    // dateStrings: [string, string]
  ) => {
    if (dates && dates[0] && dates[1]) {
      setChannelCustomDateRange(dates);
      setChannelDateRange(dates);
      setChannelTimeRange("custom");
    } else {
      setChannelCustomDateRange(null);
      const defaultDates = getDefaultDateRange("30");
      setChannelDateRange(defaultDates);
      setChannelTimeRange("30");
    }
  };

  // Manual Source functions
  const fetchManual = async () => {
    setManualLoading(true);
    const formattedStartDate = manualDateRange[0].format("YYYY-MM-DD");
    const formattedEndDate = manualDateRange[1].format("YYYY-MM-DD");

    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
    });

    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `/analytics/traffic/source?type=manual&${query}`,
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
        const mappedData = response.payload.map((item: any, index: number) => ({
          key: index.toString(),
          name: item.source,
          stage: item.sessions,
          probability: item.change,
          medium: item.medium,
        }));
        setManualData(mappedData);
      } else {
        message.error(response?.message || "Failed to load manual data");
      }
    } catch (error: any) {
      message.error(error.message || "An error occurred");
    } finally {
      setManualLoading(false);
    }
  };

  const handleManualCustomDateChange = (
    dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null,
    // dateStrings: [string, string]
  ) => {
    if (dates && dates[0] && dates[1]) {
      // Convert Dayjs to Moment
      const momentDates: [moment.Moment, moment.Moment] = [
        moment(dates[0].toDate()),
        moment(dates[1].toDate()),
      ];
      setManualCustomDateRange(momentDates);
      setManualDateRange(momentDates);
      setManualTimeRange("custom");
    } else {
      setManualCustomDateRange(null);
      const defaultDates = getDefaultDateRange("30");
      setManualDateRange(defaultDates);
      setManualTimeRange("30");
    }
  };

  // Effects
  useEffect(() => {
    if (trafficData.length > 0) {
      updateChartData();
    }
  }, [trafficData, pipelineType, chartDateRange]);

  useEffect(() => {
    fetchtraffic();
  }, [pipelineType, chartDateRange]);

  useEffect(() => {
    fetchChannel();
  }, [channelDateRange]);

  useEffect(() => {
    fetchManual();
  }, [manualDateRange]);

  // Chart configuration
  const chartDataConfig = {
    labels: chartData.map((d) => d.date),
    datasets: [
      {
        label:
          pipelineItems.find((item) => item.key === pipelineType)?.label ||
          "Traffic",
        data: chartData.map((d) => d.value),
        borderColor: "#ff0000",
        backgroundColor: "rgba(255, 0, 0, 0.3)",
        fill: true,
        tension: 0,
        borderWidth: 2,
        pointRadius: 3,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { display: false } },
      y: {
        beginAtZero: false,
        ticks: {
          callback: function (value: any) {
            if (value >= 1000) {
              return `${(value / 1000).toFixed(0)}K`;
            }
            return value;
          },
        },
      },
    },
  };

  const Channelcolumns = [
    {
      title: "Source",
      dataIndex: "name",
      key: "name",
      width: "30%",
    },
    {
      title: "Sessions",
      dataIndex: "stage",
      key: "stage",
      render: (value: number) => value,
    },
    {
      title: "Users",
      dataIndex: "users",
      key: "users",
      render: (value: number) => value,
    },
    {
      title: "Change",
      dataIndex: "probability",
      key: "probability",
      render: (value: number) => {
        const ArrowIcon = value >= 0 ? ArrowUpOutlined : ArrowDownOutlined;
        return (
          <Typography.Text type={value >= 0 ? "success" : "danger"}>
            {`${value}%`}
            <ArrowIcon style={{ marginLeft: 4 }} />
          </Typography.Text>
        );
      },
    },
  ];

  const Manualcolumns = [
    { title: "Source", dataIndex: "name", key: "name", width: "30%" },
    { title: "Session", dataIndex: "stage", key: "stage" },
    { title: "Medium", dataIndex: "medium", key: "medium" },
    {
      title: "Change",
      dataIndex: "probability",
      key: "probability",
      render: (value: number) => {
        const ArrowIcon = value >= 0 ? ArrowUpOutlined : ArrowDownOutlined;
        return (
          <Typography.Text type={value >= 0 ? "success" : "danger"}>
            {`${value}%`}
            <ArrowIcon style={{ marginLeft: 4 }} />
          </Typography.Text>
        );
      },
    },
  ];

  return (
    <>
      {checkPermission("site-traffic ", "aView") ? (
        <div>
          <h1 className="text-lg font-bold mb-4 flex">
            <LiaSitemapSolid className="mr-1 mt-[6px] text-[18px]" /> Site
            Traffic
          </h1>

          <div className="p-6 bg-white rounded-lg shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                Website Traffic
              </h2>
              <div className="flex justify-end gap-2">
                <Select
                  value={pipelineType}
                  onChange={(value) => setPipelineType(value)}
                  options={pipelineItems.map((item) => ({
                    label: item.label,
                    value: item.key,
                  }))}
                  className="w-28"
                />

                <Select
                  value={chartTimeRange}
                  onChange={(value) => {
                    setChartTimeRange(value);
                    if (value !== "custom") {
                      const days = parseInt(value);
                      const startDate = moment().subtract(days - 1, "days");
                      const endDate = moment();
                      setChartDateRange([startDate, endDate]);
                      setChartCustomDateRange(null);
                    }
                  }}
                  options={timeRangeItems.map((item) => ({
                    label:
                      item.label === "custom" ? "Custom Range" : item.label,
                    value: item.key,
                  }))}
                  className="w-32"
                />

                <div
                  className={chartTimeRange === "custom" ? "block" : "hidden"}
                >
                  <RangePicker
                    value={chartCustomDateRange}
                    onChange={handleChartCustomDateChange}
                    className="!w-full max-w-[16rem] hover:border-red-600"
                    disabledDate={(current) => {
                      return current && current > dayjs().endOf("day");
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ height: 380 }}>
              {loading ? (
                <div className="flex justify-center items-center h-full">
                  <Typography.Text>Loading chart data...</Typography.Text>
                </div>
              ) : (
                <Line data={chartDataConfig} options={options} />
              )}
            </div>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Channel Source
                </h2>
                <div className="flex justify-end gap-2">
                  <Select
                    value={channelTimeRange}
                    onChange={(value) => {
                      setChannelTimeRange(value);
                      if (value !== "custom") {
                        const days = parseInt(value);
                        const startDate = moment().subtract(days - 1, "days");
                        const endDate = moment();
                        setChannelDateRange([startDate, endDate]);
                        setChannelCustomDateRange(null);
                      }
                    }}
                    options={timeRangeItems.map((item) => ({
                      label:
                        item.label === "custom" ? "Custom Range" : item.label,
                      value: item.key,
                    }))}
                    className="w-32"
                  />
                  <div
                    className={
                      channelTimeRange === "custom" ? "block" : "hidden"
                    }
                  >
                    {/* <RangePicker
                      value={channelCustomDateRange}
                      onChange={handleChannelCustomDateChange}
                      className="!w-full max-w-[15rem] hover:border-red-600"
                      disabledDate={(current) => {
                        return current && current > moment().endOf("day");
                      }}
                    /> */}
                    <RangePicker
                      value={channelCustomDateRange}
                      onChange={handleChannelCustomDateChange}
                      className="!w-full max-w-[15rem] hover:border-red-600"
                      disabledDate={(current) => {
                        return current && current > dayjs().endOf("day");
                      }}
                    />
                  </div>
                </div>
              </div>

              <Table
                columns={Channelcolumns}
                dataSource={channelData}
                pagination={{ pageSize: 7 }}
                rowClassName={(_, index) =>
                  index % 2 === 0 ? "bg-gray-50" : "bg-white"
                }
                className="border rounded-md"
                loading={channelLoading}
              />
            </Card>

            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Manual Source
                </h2>
                <div className="flex justify-end gap-2">
                  <Select
                    value={manualTimeRange}
                    onChange={(value) => {
                      setManualTimeRange(value);
                      if (value !== "custom") {
                        const days = parseInt(value);
                        const startDate = moment().subtract(days - 1, "days");
                        const endDate = moment();
                        setManualDateRange([startDate, endDate]);
                        setManualCustomDateRange(null);
                      }
                    }}
                    options={timeRangeItems.map((item) => ({
                      label:
                        item.label === "custom" ? "Custom Range" : item.label,
                      value: item.key,
                    }))}
                    className="w-32"
                  />
                  <div
                    className={
                      manualTimeRange === "custom" ? "block" : "hidden"
                    }
                  >
                    <RangePicker
                      value={manualCustomDateRange}
                      onChange={handleManualCustomDateChange}
                      className="!w-full max-w-[15rem] hover:border-red-600"
                      disabledDate={(current) => {
                        return current && current > moment().endOf("day");
                      }}
                    />
                  </div>
                </div>
              </div>
              <Table
                columns={Manualcolumns}
                dataSource={manualData}
                pagination={{ pageSize: 7 }}
                rowClassName={(_, index) =>
                  index % 2 === 0 ? "bg-gray-50" : "bg-white"
                }
                className="border rounded-md"
                loading={manualLoading}
              />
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
// import { Line } from "react-chartjs-2";
// import { LiaSitemapSolid } from "react-icons/lia";

// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Filler,
// } from "chart.js";
// import {
//   Button,
//   Card,
//   Dropdown,
//   Space,
//   Table,
//   Typography,
//   DatePicker,
//   Select,
//   message,
// } from "antd";
// import {
//   ArrowDownOutlined,
//   ArrowUpOutlined,
//   DownOutlined,
// } from "@ant-design/icons";
// import moment from "moment";
// import Permissiondenied from "../notFound/Permissiondenied";
// import { createQueryString, usePermissions } from "../../utils/helpers";
// import React from "react";
// import featuredFetch from "../../utils/featured-fetch";
// import { ApiResult } from "../../utils/api-common";
// // import React from "react";

// // Register Chart.js components
// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Filler
// );

// const { RangePicker } = DatePicker;

// interface DataPoint {
//   date: string;
//   value: number;
// }

// export default function ProjectsByStage() {
//   const { checkPermission } = usePermissions();
//   const pipelineItems = [
//     { key: "users", label: "Users" },
//     { key: "newusers", label: "New Users" },
//     { key: "pages", label: "Page Views" },
//   ];

//   const timeRangeItems = [
//     { key: "30", label: "Last 30 Days" },
//     { key: "15", label: "Last 15 Days" },
//     { key: "7", label: "Last 7 Days" },
//     { key: "custom", label: "Custom" },
//   ];

//   // **State Management**
//   const [pipelineType, setPipelineType] = useState<string>("Users");

//   // Separate state for each section
//   const [chartTimeRange, setChartTimeRange] = useState<string>("30");
//   const [channelTimeRange, setChannelTimeRange] = useState<string>("30");
//   const [manualTimeRange, setManualTimeRange] = useState<string>("30");

//   // Separate date ranges for each section
//   const [chartData, setChartData] = useState<DataPoint[]>([]);
//   const [chartCustomDateRange, setChartCustomDateRange] = useState<
//     [moment.Moment | null, moment.Moment | null] | null
//   >(null);
//   const [channelCustomDateRange, setChannelCustomDateRange] = useState<
//     [moment.Moment | null, moment.Moment | null] | null
//   >(null);
//   const [manualCustomDateRange, setManualCustomDateRange] = useState<
//     [moment.Moment | null, moment.Moment | null] | null
//   >(null);

//   console.log(
//     chartCustomDateRange,
//     channelCustomDateRange,
//     manualCustomDateRange
//   );
//   // **Generate Data on Load & Time Range Change for Chart**
//   useEffect(() => {
//     if (chartTimeRange !== "custom") {
//       generateChartData(parseInt(chartTimeRange, 10));
//     }
//   }, [chartTimeRange]);

//   // **Generate Data on Load & Time Range Change for Channel Source**
//   useEffect(() => {
//     if (channelTimeRange !== "custom") {
//       // You could add specific data generation for channel source if needed
//     }
//   }, [channelTimeRange]);

//   // **Generate Data on Load & Time Range Change for Manual Source**
//   useEffect(() => {
//     if (manualTimeRange !== "custom") {
//       // You could add specific data generation for manual source if needed
//     }
//   }, [manualTimeRange]);

//   useEffect(()=>{
//     fetchtraffic();
//   },[])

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
//         value: Math.floor(Math.random() * (50000 - 10000) + 10000), // Random values
//       });
//     }

//     setChartData(tempData);
//   };

//   // **Handle Custom Date Selection for Chart**
//   const handleChartCustomDateChange: any = (
//     dates: [moment.Moment | null, moment.Moment | null] | null
//   ) => {
//     setChartCustomDateRange(dates);
//     if (dates && dates[0] && dates[1]) {
//       const startDate = dates[0].toDate();
//       const endDate = dates[1].toDate();
//       const diffDays =
//         Math.ceil(
//           (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
//         ) + 1;
//       generateChartData(diffDays);
//     }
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

//   // **Chart Data Configuration**
//   const chartDataConfig = {
//     labels: chartData.map((d) => d.date),
//     datasets: [
//       {
//         label: "website traffic",
//         data: chartData.map((d) => d.value),
//         borderColor: "#ff0000",
//         backgroundColor: "rgba(255, 0, 0, 0.3)",
//         fill: true,
//         tension: 0,
//         borderWidth: 2,
//         pointRadius: 3,
//       },
//     ],
//   };

//   const fetchtraffic = async () => {
//     // const formattedStartDate = dateRange[0]
//     //   ? dateRange[0].format("DD-MM-YYYY")
//     //   : undefined;

//     // const formattedEndDate = dateRange[1]
//     //   ? dateRange[1].format("DD-MM-YYYY")
//     //   : undefined;

//     // const query = createQueryString({
//     //   startDate: formattedStartDate,
//     //   endDate: formattedEndDate,
//     // });

//     try {
//       const response = await featuredFetch<ApiResult<{
//         paginationInfo: any;
//       }> | null>({
//         input: `/metrics/traffic`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });

//     } catch (error: any) {
//       message.error(error);
//     }
//   };

//   const options = {
//     responsive: true,
//     maintainAspectRatio: false,
//     scales: {
//       x: { grid: { display: false } },
//       y: {
//         beginAtZero: false,
//         min: 10000,
//         max: 60000,
//         ticks: { callback: (value: any) => `${value / 1000}K` },
//       },
//     },
//   };

//   // **Table Columns**
//   const columns = [
//     { title: "Source", dataIndex: "name", key: "name", width: "30%" },
//     { title: "Session", dataIndex: "stage", key: "stage" },
//     {
//       title: "Change",
//       dataIndex: "probability",
//       key: "probability",
//       render: (value: string) => {
//         const probabilityValue = parseInt(value); // Convert to number
//         return (
//           <Typography.Text type={probabilityValue >= 0 ? "success" : "danger"}>
//             {value}
//             {probabilityValue >= 0 ? (
//               <ArrowUpOutlined />
//             ) : (
//               <ArrowDownOutlined />
//             )}
//           </Typography.Text>
//         );
//       },
//     },
//   ];

//   // **Table Data**
//   const sourceData = [
//     {
//       key: "1",
//       name: "Collins",
//       stage: "Conversation",
//       value: "$4,51,000",
//       probability: "85%",
//       status: "Lost",
//     },
//     {
//       key: "2",
//       name: "Konopelski",
//       stage: "Pipeline",
//       value: "$14,51,000",
//       probability: "-56%",
//       status: "Won",
//     },
//     {
//       key: "3",
//       name: "Adams",
//       stage: "Won",
//       value: "$12,51,000",
//       probability: "115%",
//       status: "Won",
//     },
//     {
//       key: "4",
//       name: "Schumm",
//       stage: "Lost",
//       value: "$51,000",
//       probability: "-45%",
//       status: "Lost",
//     },
//     {
//       key: "5",
//       name: "Wisozk",
//       stage: "Follow Up",
//       value: "$67,000",
//       probability: "5%",
//       status: "Won",
//     },
//   ];

//   const mannualData = [
//     {
//       key: "1",
//       name: "Collins",
//       stage: "Conversation",
//       value: "$4,51,000",
//       probability: "-87%",
//       status: "Lost",
//     },
//     {
//       key: "2",
//       name: "Konopelski",
//       stage: "Pipeline",
//       value: "$14,51,000",
//       probability: "50%",
//       status: "Won",
//     },
//     {
//       key: "3",
//       name: "Adams",
//       stage: "Won",
//       value: "$12,51,000",
//       probability: "115%",
//       status: "Won",
//     },
//     {
//       key: "4",
//       name: "Schumm",
//       stage: "Lost",
//       value: "$51,000",
//       probability: "-48%",
//       status: "Lost",
//     },
//     {
//       key: "5",
//       name: "Wisozk",
//       stage: "Follow Up",
//       value: "$67,000",
//       probability: "3%",
//       status: "Won",
//     },
//   ];

//   return (
//     <>
//       {checkPermission("site-traffic ", "aView") ? (
//         <div>
//           <h1 className="text-lg font-bold mb-4 flex">
//             <LiaSitemapSolid className="mr-1 mt-[6px] text-[18px]" /> Site
//             Traffic
//           </h1>

//           <div className="p-6 bg-white rounded-lg shadow-sm">
//             <div className="flex justify-between items-center mb-4">
//               <h2 className="text-lg font-semibold text-gray-800">
//                 Website Traffic
//               </h2>
//               <div className="flex justify-end gap-2">
//                 <Select
//                   value={pipelineType}
//                   onChange={(value) => setPipelineType(value)}
//                   options={pipelineItems.map((item) => ({
//                     label: item.label,
//                     value: item.key,
//                   }))}
//                   className="w-28"
//                 />

//                 <Select
//                   value={chartTimeRange}
//                   onChange={(value) => setChartTimeRange(value)}
//                   options={timeRangeItems.map((item) => ({
//                     label:
//                       item.label === "custom"
//                         ? "Custom Range"
//                         : ` ${item.label}`,
//                     value: item.key,
//                   }))}
//                   className="w-32"
//                 />

//                 <div
//                   className={chartTimeRange === "custom" ? "block" : "hidden"}
//                 >
//                   <RangePicker onChange={handleChartCustomDateChange}  className="!w-full max-w-[16rem] hover:border-red-600"/>
//                 </div>
//               </div>
//             </div>

//             <div style={{ height: 380 }}>
//               <Line data={chartDataConfig} options={options} />
//             </div>
//           </div>

//           {/* <div className="p-6 bg-white rounded-lg shadow-sm">
//             <div className="flex justify-between items-center mb-4">
//               <h2 className="text-lg font-semibold text-gray-800">
//                 Website Traffic
//               </h2>
//               <div className="flex gap-2">
//                 <Select
//                   value={pipelineType}
//                   onChange={(value) => setPipelineType(value)}
//                   options={pipelineItems.map((item) => ({
//                     label: item.label,
//                     value: item.key,
//                   }))}
//                   className={`w-28 transform transition-all duration-700 ease-in-out ${
//                     chartTimeRange === "custom"
//                       ? "opacity-100 translate-x-0 delay-[50ms]"
//                       : "opacity-100 translate-x-72 delay-0 !duration-500"
//                   }`}
//                 />

//                 <Select
//                   value={chartTimeRange}
//                   onChange={(value) => setChartTimeRange(value)}
//                   options={timeRangeItems.map((item) => ({
//                     label:
//                       item.label === "custom"
//                         ? "Custom Range"
//                         : ` ${item.label}`,
//                     value: item.key,
//                   }))}
//                   className={`w-32 transform transition-all duration-700 ease-in-out ${
//                     chartTimeRange === "custom"
//                       ? "opacity-100 translate-x-0 delay-[50ms]"
//                       : "opacity-100 translate-x-72 delay-0 !duration-500"
//                   }`}
//                 />

//                 <div
//                   className={`flex justify-end transform transition-all duration-700 ease-in-out ${
//                     chartTimeRange === "custom"
//                       ? "opacity-100 translate-x-0 h-auto delay-[150ms]"
//                       : "opacity-0 translate-x-[130px] h-0 overflow-hidden delay-0 pointer-events-none"
//                   }`}
//                 >
//                   <RangePicker onChange={handleChartCustomDateChange} />
//                 </div>
//               </div>
//             </div>

//             <div style={{ height: 380 }}>
//               <Line data={chartDataConfig} options={options} />
//             </div>
//           </div> */}

//           {/* Updated Table Layout */}
//           <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
//             {/* Channel Source Card */}
//             <Card className="flex-1 min-w-[300px]">
//               <div className="flex justify-between items-center mb-4">
//                 <h2 className="text-lg font-semibold text-gray-800">
//                   Channel Source
//                 </h2>
//                 <div className="flex justify-end gap-2">
//                   <Dropdown
//                     menu={{
//                       items: timeRangeItems,
//                       onClick: ({ key }) => setChannelTimeRange(key),
//                     }}
//                   >
//                     <Button className="flex items-center border border-gray-300 font-medium">
//                       <Space>
//                         {channelTimeRange === "custom"
//                           ? "Custom Range"
//                           : `Last ${channelTimeRange} Days`}
//                         <DownOutlined />
//                       </Space>
//                     </Button>
//                   </Dropdown>
//                   <div
//                     className={
//                       channelTimeRange === "custom" ? "block" : "hidden"
//                     }
//                   >
//                     <RangePicker
//                       className="!w-full max-w-[15rem] hover:border-red-600"
//                       onChange={handleChannelCustomDateChange}
//                     />
//                   </div>
//                 </div>
//               </div>

//               <Table
//                 columns={columns}
//                 dataSource={sourceData}
//                 pagination={false}
//                 rowClassName={(_, index) =>
//                   index % 2 === 0 ? "bg-gray-50" : "bg-white"
//                 }
//                 className="border rounded-md"
//               />
//             </Card>

//             {/* Manual Source Card */}
//             <Card className="flex-1 min-w-[300px]">
//               <div className="flex justify-between items-center mb-4">
//                 <h2 className="text-lg font-semibold text-gray-800">
//                   Manual Source
//                 </h2>
//                 <div className="flex justify-end gap-2">
//                   <Dropdown
//                     menu={{
//                       items: timeRangeItems,
//                       onClick: ({ key }) => setManualTimeRange(key),
//                     }}
//                   >
//                     <button className="flex btn2 items-center border border-gray-300 font-medium !w-full max-w-[9rem]">
//                       <Space>
//                         {manualTimeRange === "custom"
//                           ? "Custom Range"
//                           : `Last ${manualTimeRange} Days`}
//                         <DownOutlined />
//                       </Space>
//                     </button>
//                   </Dropdown>
//                   <div
//                     className={
//                       manualTimeRange === "custom" ? "block" : "hidden"
//                     }
//                   >
//                     <RangePicker
//                       className="!w-full max-w-[15rem] hover:border-red-600"
//                       onChange={handleManualCustomDateChange}
//                     />
//                   </div>
//                 </div>
//               </div>
//               <Table
//                 columns={columns}
//                 dataSource={mannualData}
//                 pagination={false}
//                 rowClassName={(_, index) =>
//                   index % 2 === 0 ? "bg-gray-50" : "bg-white"
//                 }
//                 className="border rounded-md"
//               />
//             </Card>
//           </div>
//         </div>
//       ) : (
//         <Permissiondenied />
//       )}
//     </>
//   );
// }

// import { useState, useEffect } from "react";
// import { Line } from "react-chartjs-2";
// import { LiaSitemapSolid } from "react-icons/lia";
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Filler,
// } from "chart.js";
// import {
//   Button,
//   Card,
//   Dropdown,
//   Space,
//   Table,
//   Typography,
//   DatePicker,
//   Select,
//   message,
// } from "antd";
// import {
//   ArrowDownOutlined,
//   ArrowUpOutlined,
//   DownOutlined,
// } from "@ant-design/icons";
// // import { Tooltip } from 'antd';
// import type { TooltipProps } from 'antd';
// import moment from "moment";
// import Permissiondenied from "../notFound/Permissiondenied";
// import { createQueryString, usePermissions } from "../../utils/helpers";
// import featuredFetch from "../../utils/featured-fetch";
// import { ApiResult } from "../../utils/api-common";
// import React from "react";
// import { parseAsString, useQueryState } from "nuqs";
// import dayjs from "dayjs";

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   Title,
//   Tooltip,
//   Filler
// );

// const { RangePicker } = DatePicker;

// interface DataPoint {
//   date: string;
//   value: number;
// }

// interface TrafficData {
//   day: string;
//   activeUsers: number;
//   newUsers: number;
//   screenPageViews: number;
// }

// interface TrafficResponse {
//   dailyMetrics: TrafficData[];
//   summary: {
//     totalActiveUsers: number;
//     totalNewUsers: number;
//     totalScreenPageViews: number;
//   };
// }

// export default function ProjectsByStage() {
//   const { checkPermission } = usePermissions();
//   const pipelineItems = [
//     { key: "activeUsers", label: "Active Users" },
//     { key: "newUsers", label: "New Users" },
//     { key: "screenPageViews", label: "Page Views" },
//   ];

//   const timeRangeItems = [
//     { key: "30", label: "Last 30 Days" },
//     { key: "15", label: "Last 15 Days" },
//     { key: "7", label: "Last 7 Days" },
//     { key: "custom", label: "Custom" },
//   ];

//   // Default to active users and 30 days range
//   const [chartTimeRange, setChartTimeRange] = useQueryState(
//     "DayRange",
//     parseAsString.withDefault("7")
//   );

//   const [channelTimeRange, setChannelTimeRange] = useQueryState(
//     "DayRange",
//     parseAsString.withDefault("30")
//   );

//   const [manualTimeRange, setManualTimeRange] = useQueryState(
//     "DayRange",
//     parseAsString.withDefault("30")
//   );

//   const [channelData,setChannelData] = useState([])
//   const [manualData,setManualData] = useState([])
//   const [chartData, setChartData] = useState<DataPoint[]>([]);
//   const [trafficData, setTrafficData] = useState<TrafficData[]>([]);
//   const [summaryData, setSummaryData] = useState<any>(null);
//   const [chartCustomDateRange, setChartCustomDateRange] = useState<
//     [moment.Moment | null, moment.Moment | null] | null
//   >(null);
//   const [channelCustomDateRange, setChannelCustomDateRange] = useState<
//     [moment.Moment | null, moment.Moment | null] | null
//   >(null);
//   const [manualCustomDateRange, setManualCustomDateRange] = useState<
//     [moment.Moment | null, moment.Moment | null] | null
//   >(null);
//   const [loading, setLoading] = useState<boolean>(false);

//   // Initialize date range to last 30 days by default
//   const defaultStartDate = moment().subtract(7, "days").format("YYYY-MM-DD");
//   const defaultEndDate = moment().format("YYYY-MM-DD");

//   const [pipelineType, setPipelineType] = useQueryState(
//     "UserType",
//     parseAsString.withDefault("activeUsers")
//   );

//   const [dateFrom, setDateFrom] = useQueryState(
//     "dateFrom",
//     parseAsString.withDefault(defaultStartDate)
//   );

//   const [dateTo, setDateTo] = useQueryState(
//     "dateTo",
//     parseAsString.withDefault(defaultEndDate)
//   );

//   const [dateRange, setDateRange] = useState<
//     [moment.Moment | null, moment.Moment | null]
//   >([moment(dateFrom || defaultStartDate), moment(dateTo || defaultEndDate)]);

//   // Combined handler for both date range changes and URL updates
//   const handleChartCustomDateChange = (
//     dates: [moment.Moment | null, moment.Moment | null] | null
//   ) => {
//     if (dates && dates[0] && dates[1]) {
//       // Update local state
//       setChartCustomDateRange(dates);
//       setDateRange(dates);
//       setChartTimeRange("custom");

//       // Update URL query params
//       setDateFrom(dates[0].format("YYYY-MM-DD"));
//       setDateTo(dates[1].format("YYYY-MM-DD"));
//     } else {
//       // Reset to default (last 30 days)
//       setChartCustomDateRange(null);
//       const defaultDates = [moment().subtract(7, "days"), moment()] as [
//         moment.Moment,
//         moment.Moment
//       ];
//       setDateRange(defaultDates);
//       setChartTimeRange("7");
//       setDateFrom(defaultStartDate);
//       setDateTo(defaultEndDate);
//     }
//   };

//   const fetchtraffic = async () => {
//     setLoading(true);
//     const formattedStartDate = dateRange[0]
//       ? dateRange[0].format("YYYY-MM-DD")
//       : defaultStartDate;

//     const formattedEndDate = dateRange[1]
//       ? dateRange[1].format("YYYY-MM-DD")
//       : defaultEndDate;

//     const query = createQueryString({
//       startDate: formattedStartDate,
//       endDate: formattedEndDate,
//       type: pipelineType,
//     });

//     try {
//       const response = await featuredFetch<ApiResult<TrafficResponse>>({
//         input: `/metrics/traffic?${query}`,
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
//         setTrafficData(response.payload.dailyMetrics);
//         setSummaryData(response.payload.summary);
//       } else {
//         message.error(response?.message || "Failed to load traffic data");
//       }
//     } catch (error: any) {
//       message.error(error.message || "An error occurred");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const updateChartData = () => {
//     if (!dateRange[0] || !dateRange[1]) return;

//     const filteredData = trafficData
//       .filter((item) => {
//         const itemDate = moment(item.day, "D MMM YYYY");
//         return itemDate.isBetween(dateRange[0], dateRange[1], null, "[]");
//       })
//       .sort((a, b) =>
//         moment(a.day, "D MMM YYYY").diff(moment(b.day, "D MMM YYYY"))
//       );

//     const formattedData = filteredData.map((item) => ({
//       date: item.day,
//       value: item[pipelineType as keyof TrafficData] as number,
//     }));

//     setChartData(formattedData);
//   };

//   useEffect(() => {
//     if (trafficData.length > 0) {
//       updateChartData();
//     }
//   }, [trafficData, pipelineType, dateRange]);

//   useEffect(() => {
//     fetchtraffic();
//   }, [pipelineType, dateFrom, dateTo, dateRange]);

//   const handleChannelCustomDateChange = (
//     dates: [moment.Moment | null, moment.Moment | null] | null
//   ) => {
//     setChannelCustomDateRange(dates);
//   };

//   const handleManualCustomDateChange = (
//     dates: [moment.Moment | null, moment.Moment | null] | null
//   ) => {
//     setManualCustomDateRange(dates);
//   };

//   const chartDataConfig = {
//     labels: chartData.map((d) => d.date),
//     datasets: [
//       {
//         label:
//           pipelineItems.find((item) => item.key === pipelineType)?.label ||
//           "Traffic",
//         data: chartData.map((d) => d.value),
//         borderColor: "#ff0000",
//         backgroundColor: "rgba(255, 0, 0, 0.3)",
//         fill: true,
//         tension: 0,
//         borderWidth: 2,
//         pointRadius: 3,
//       },
//     ],
//   };

//   const options = {
//     responsive: true,
//     maintainAspectRatio: false,
//     scales: {
//       x: { grid: { display: false } },
//       y: {
//         beginAtZero: false,
//         ticks: {
//           callback: function (value: any) {
//             if (value >= 1000) {
//               return `${(value / 1000).toFixed(0)}K`;
//             }
//             return value;
//           },
//         },
//       },
//     },
//   };

//   const fetchChannel = async () => {
//     setLoading(true);
//     const formattedStartDate = dateRange[0]
//       ? dateRange[0].format("YYYY-MM-DD")
//       : defaultStartDate;

//     const formattedEndDate = dateRange[1]
//       ? dateRange[1].format("YYYY-MM-DD")
//       : defaultEndDate;

//     const query = createQueryString({
//       startDate: formattedStartDate,
//       endDate: formattedEndDate,
//     });

//     try {
//       const response = await featuredFetch<ApiResult<TrafficResponse>>({
//         input: `/analytics/traffic/source?type=channel&${query}`,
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
//         // Map the API response to your table data structure
//         const mappedData = response.payload.map((item:any) => ({
//           key: item.id.toString(),
//           name: item.channel,
//           stage: item.sessions,
//           probability: item.change,
//           users: item.users,
//         }));
//         setChannelData(mappedData);
//       } else {
//         message.error(response?.message || "Failed to load traffic data");
//       }
//     } catch (error: any) {
//       message.error(error.message || "An error occurred");
//     } finally {
//       setLoading(false);
//     }
//   };

// useEffect(()=>{
//   fetchChannel()
// },[])

// // About Manual
// const fetchManual = async () => {
//   setLoading(true);
//   const formattedStartDate = dateRange[0]
//     ? dateRange[0].format("YYYY-MM-DD")
//     : defaultStartDate;

//   const formattedEndDate = dateRange[1]
//     ? dateRange[1].format("YYYY-MM-DD")
//     : defaultEndDate;

//   const query = createQueryString({
//     startDate: formattedStartDate,
//     endDate: formattedEndDate,
//   });

//   try {
//     const response = await featuredFetch<ApiResult<TrafficResponse>>({
//       input: `/analytics/traffic/source?type=manual&${query}`,
//       init: {
//         method: "GET",
//         headers: {
//           source: "web-admin",
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//         },
//       },
//     });

//     console.log("resp",response)
//     if (response && response.status === 1) {
//       // Map the API response to your table data structure
//       const mappedData = response.payload.map((item:any) => ({
//         key: item.id.toString(),
//         name: item.source,
//         stage: item.sessions,
//         probability: item.change,
//         medium: item.medium,
//       }));
//       setManualData(mappedData);
//     } else {
//       message.error(response?.message || "Failed to load traffic data");
//     }
//   } catch (error: any) {
//     message.error(error.message || "An error occurred");
//   } finally {
//     setLoading(false);
//   }
// };

// useEffect(()=>{
// fetchManual()
// },[])

//   const Channelcolumns = [
//     {
//       title: "Source",
//       dataIndex: "name",
//       key: "name",
//       width: "30%"
//     },
//     {
//       title: "Sessions",
//       dataIndex: "stage",
//       key: "stage",
//       render: (value: number) => value
//     },

//     {
//       title: "Users",
//       dataIndex: "users",
//       key: "users",
//       render: (value: number) => value
//     },

//     {
//       title: "Change",
//       dataIndex: "probability",
//       key: "probability",
//       render: (value: number) => {
//         const ArrowIcon = value >= 0 ? ArrowUpOutlined : ArrowDownOutlined;
//         return (
//           <Typography.Text type={value >= 0 ? "success" : "danger"}>
//             {`${value}%`}
//             <ArrowIcon style={{ marginLeft: 4 }} />
//           </Typography.Text>
//         );
//       },
//     },
//   ];

//   const Manualcolumns = [
//     { title: "Source", dataIndex: "name", key: "name", width: "30%" },
//     { title: "Session", dataIndex: "stage", key: "stage" },
//     { title: "Medium", dataIndex: "medium", key: "medium" },
//     {
//       title: "Change",
//       dataIndex: "probability",
//       key: "probability",
//       render: (value: number) => {
//         const ArrowIcon = value >= 0 ? ArrowUpOutlined : ArrowDownOutlined;
//         return (
//           <Typography.Text type={value >= 0 ? "success" : "danger"}>
//             {`${value}%`}
//             <ArrowIcon style={{ marginLeft: 4 }} />
//           </Typography.Text>
//         );
//       },
//     },
//   ];

//   return (
//     <>
//       {checkPermission("site-traffic ", "aView") ? (
//         <div>
//           <h1 className="text-lg font-bold mb-4 flex">
//             <LiaSitemapSolid className="mr-1 mt-[6px] text-[18px]" /> Site
//             Traffic
//           </h1>

//           <div className="p-6 bg-white rounded-lg shadow-sm">
//             <div className="flex justify-between items-center mb-4">
//               <h2 className="text-lg font-semibold text-gray-800">
//                 Website Traffic
//               </h2>
//               <div className="flex justify-end gap-2">
//                 <Select
//                   value={pipelineType}
//                   onChange={(value) => setPipelineType(value)}
//                   options={pipelineItems.map((item) => ({
//                     label: item.label,
//                     value: item.key,
//                   }))}
//                   className="w-28"
//                 />

//                 <Select
//                   value={chartTimeRange}
//                   onChange={(value) => {
//                     setChartTimeRange(value);
//                     if (value !== "custom") {
//                       const days = parseInt(value);
//                       const startDate = moment().subtract(days - 1, "days");
//                       const endDate = moment();

//                       setDateRange([startDate, endDate]);
//                       setChartCustomDateRange(null);

//                       // Update URL params
//                       setDateFrom(startDate.format("YYYY-MM-DD"));
//                       setDateTo(endDate.format("YYYY-MM-DD"));
//                     }
//                   }}
//                   options={timeRangeItems.map((item) => ({
//                     label:
//                       item.label === "custom" ? "Custom Range" : item.label,
//                     value: item.key,
//                   }))}
//                   className="w-32"
//                 />

//                 <div
//                   className={chartTimeRange === "custom" ? "block" : "hidden"}
//                 >
//                   <RangePicker
//                     onChange={handleChartCustomDateChange}
//                     className="!w-full max-w-[16rem] hover:border-red-600"
//                     disabledDate={(current) => {
//                       return current && current > moment().endOf("day");
//                     }}
//                   />
//                 </div>
//               </div>
//             </div>

//             <div style={{ height: 380 }}>
//               {loading ? (
//                 <div className="flex justify-center items-center h-full">
//                   <Typography.Text>Loading chart data...</Typography.Text>
//                 </div>
//               ) : (
//                 <Line data={chartDataConfig} options={options} />
//               )}
//             </div>
//           </div>

//           <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
//             <Card className="flex-1 min-w-[300px]">
//               <div className="flex justify-between items-center mb-4">
//                 <h2 className="text-lg font-semibold text-gray-800">
//                   Channel Source
//                 </h2>
//                 <div className="flex justify-end gap-2">
//                   <Dropdown
//                     menu={{
//                       items: timeRangeItems,
//                       onClick: ({ key }) => setChannelTimeRange(key),
//                     }}
//                   >
//                     <Button className="flex items-center border border-gray-300 font-medium">
//                       <Space>
//                         {channelTimeRange === "custom"
//                           ? "Custom Range"
//                           : `Last ${channelTimeRange} Days`}
//                         <DownOutlined />
//                       </Space>
//                     </Button>
//                   </Dropdown>
//                   <div
//                     className={
//                       channelTimeRange === "custom" ? "block" : "hidden"
//                     }
//                   >
//                     <RangePicker
//                       value={channelCustomDateRange}
//                       className="!w-full max-w-[15rem] hover:border-red-600"
//                       onChange={handleChannelCustomDateChange}
//                       disabledDate={(current) => {
//                         return current && current > moment().endOf("day");
//                       }}
//                     />
//                   </div>
//                 </div>
//               </div>

//               <Table
//                 columns={Channelcolumns}
//                 dataSource={channelData}
//                 // pagination={false}
//                 pagination={{ pageSize: 7 }}
//                 rowClassName={(_, index) =>
//                   index % 2 === 0 ? "bg-gray-50" : "bg-white"
//                 }
//                 className="border rounded-md"
//                 loading={loading}
//               />
//             </Card>

//             <Card className="flex-1 min-w-[300px]">
//               <div className="flex justify-between items-center mb-4">
//                 <h2 className="text-lg font-semibold text-gray-800">
//                   Manual Source
//                 </h2>
//                 <div className="flex justify-end gap-2">
//                   <Dropdown
//                     menu={{
//                       items: timeRangeItems,
//                       onClick: ({ key }) => setManualTimeRange(key),
//                     }}
//                   >
//                     <button className="flex btn2 items-center border border-gray-300 font-medium !w-full max-w-[9rem]">
//                       <Space>
//                         {manualTimeRange === "custom"
//                           ? "Custom Range"
//                           : `Last ${manualTimeRange} Days`}
//                         <DownOutlined />
//                       </Space>
//                     </button>
//                   </Dropdown>
//                   <div
//                     className={
//                       manualTimeRange === "custom" ? "block" : "hidden"
//                     }
//                   >
//                     <RangePicker
//                       value={manualCustomDateRange}
//                       className="!w-full max-w-[15rem] hover:border-red-600"
//                       onChange={handleManualCustomDateChange}
//                       disabledDate={(current) => {
//                         return current && current > moment().endOf("day");
//                       }}
//                     />
//                   </div>
//                 </div>
//               </div>
//               <Table
//                 columns={Manualcolumns}
//                 dataSource={manualData}
//                 // pagination={false}
//                 pagination={{ pageSize: 7 }}
//                 rowClassName={(_, index) =>
//                   index % 2 === 0 ? "bg-gray-50" : "bg-white"
//                 }
//                 className="border rounded-md"
//                 loading={loading}
//               />
//             </Card>
//           </div>
//         </div>
//       ) : (
//         <Permissiondenied />
//       )}
//     </>
//   );
// }
