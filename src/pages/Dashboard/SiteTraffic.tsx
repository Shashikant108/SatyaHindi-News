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
  Spin,
} from "antd";
import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";
import moment from "moment";
import Permissiondenied from "../notFound/Permissiondenied";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { parseAsString, useQueryState } from "nuqs";
import dayjs from "dayjs";
// import React from "react";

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
    parseAsString.withDefault("15")
  );

  const [pipelineType, setPipelineType] = useQueryState(
    "UserType",
    parseAsString.withDefault("activeUsers")
  );

  const [chartDateFrom, setChartDateFrom] = useQueryState(
    "chartDateFrom",
    parseAsString.withDefault("")
  );

  const [chartDateTo, setChartDateTo] = useQueryState(
    "chartDateTo",
    parseAsString.withDefault("")
  );

  // Channel Source states
  const [channelTimeRange, setChannelTimeRange] = useQueryState(
    "channelDayRange",
    parseAsString.withDefault("30")
  );

  const [channelDateFrom, setChannelDateFrom] = useQueryState(
    "channelDateFrom",
    parseAsString.withDefault("")
  );

  const [channelDateTo, setChannelDateTo] = useQueryState(
    "channelDateTo",
    parseAsString.withDefault("")
  );

  // Manual Source states
  const [manualTimeRange, setManualTimeRange] = useQueryState(
    "manualDayRange",
    parseAsString.withDefault("30")
  );

  const [manualDateFrom, setManualDateFrom] = useQueryState(
    "manualDateFrom",
    parseAsString.withDefault("")
  );

  const [manualDateTo, setManualDateTo] = useQueryState(
    "manualDateTo",
    parseAsString.withDefault("")
  );

  const [loading, setLoading] = useState<boolean>(false);
  const [channelLoading, setChannelLoading] = useState<boolean>(false);
  const [manualLoading, setManualLoading] = useState<boolean>(false);

  const [chartData, setChartData] = useState<DataPoint[]>([]);
  const [trafficData, setTrafficData] = useState<TrafficData[]>([]);
  const [channelData, setChannelData] = useState<ChannelData[]>([]);
  const [manualData, setManualData] = useState<ChannelData[]>([]);

  // Initialize date ranges for each section
  const getDefaultDateRange = (days: string) => {
    return [moment().subtract(parseInt(days) -0, "days"), moment()];
  };

  // Website Traffic date range
  const [chartDateRange, setChartDateRange] = useState<
    [moment.Moment, moment.Moment]
  >(() => {
    if (chartDateFrom && chartDateTo) {
      return [moment(chartDateFrom), moment(chartDateTo)] as [
        moment.Moment,
        moment.Moment
      ];
    }
    return getDefaultDateRange(chartTimeRange) as [
      moment.Moment,
      moment.Moment
    ];
  });

  // Channel Source date range
  const [channelDateRange, setChannelDateRange] = useState<
    [moment.Moment, moment.Moment]
  >(() => {
    if (channelDateFrom && channelDateTo) {
      return [moment(channelDateFrom), moment(channelDateTo)] as [
        moment.Moment,
        moment.Moment
      ];
    }
    return getDefaultDateRange(channelTimeRange) as [
      moment.Moment,
      moment.Moment
    ];
  });

  // Manual Source date range
  const [manualDateRange, setManualDateRange] = useState<
    [moment.Moment, moment.Moment]
  >(() => {
    if (manualDateFrom && manualDateTo) {
      return [moment(manualDateFrom), moment(manualDateTo)] as [
        moment.Moment,
        moment.Moment
      ];
    }
    return getDefaultDateRange(manualTimeRange) as [
      moment.Moment,
      moment.Moment
    ];
  });

  // DatePicker states for each section
  const [chartCustomDateRange, setChartCustomDateRange] = useState<
    [dayjs.Dayjs, dayjs.Dayjs] | null
  >(
    chartDateFrom && chartDateTo
      ? [dayjs(chartDateFrom), dayjs(chartDateTo)]
      : null
  );

  const [channelCustomDateRange, setChannelCustomDateRange] = useState<
    [dayjs.Dayjs, dayjs.Dayjs] | null
  >(
    channelDateFrom && channelDateTo
      ? [dayjs(channelDateFrom), dayjs(channelDateTo)]
      : null
  );

  const [manualCustomDateRange, setManualCustomDateRange] = useState<
    [dayjs.Dayjs, dayjs.Dayjs] | null
  >(
    manualDateFrom && manualDateTo
      ? [dayjs(manualDateFrom), dayjs(manualDateTo)]
      : null
  );

  // Website Traffic functions
  const fetchTraffic = async () => {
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
      } else {
        message.error(response?.message);
      }
    } catch (error: any) {
      message.error(error);
      error.map((e: any) => {
        message.error(e.trim());
      });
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
    dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  ) => {
    if (dates && dates[0] && dates[1]) {
      // Set URL query params
      setChartDateFrom(dates[0].format("YYYY-MM-DD"));
      setChartDateTo(dates[1].format("YYYY-MM-DD"));

      // Update DatePicker state
      setChartCustomDateRange([dates[0], dates[1]]);

      // Update moment date range for API calls
      setChartDateRange([moment(dates[0].toDate()), moment(dates[1].toDate())]);

      // Set to custom mode
      setChartTimeRange("custom");
    } else {
      // Reset to default
      setChartCustomDateRange(null);
      const defaultDates: any = getDefaultDateRange("15");
      setChartDateRange(defaultDates);
      setChartDateFrom("");
      setChartDateTo("");
      setChartTimeRange("15");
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
      message.error(error);
      error.map((e: any) => {
        message.error(e.trim());
      });
    } finally {
      setChannelLoading(false);
    }
  };

  const handleChannelCustomDateChange = (
    dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  ) => {
    if (dates && dates[0] && dates[1]) {
      // Set URL query params
      setChannelDateFrom(dates[0].format("YYYY-MM-DD"));
      setChannelDateTo(dates[1].format("YYYY-MM-DD"));

      // Update DatePicker state
      setChannelCustomDateRange([dates[0], dates[1]]);

      // Update moment date range for API calls
      setChannelDateRange([
        moment(dates[0].toDate()),
        moment(dates[1].toDate()),
      ]);

      // Set to custom mode
      setChannelTimeRange("custom");
    } else {
      // Reset to default
      setChannelCustomDateRange(null);
      const defaultDates: any = getDefaultDateRange("30");
      setChannelDateRange(defaultDates);
      setChannelDateFrom("");
      setChannelDateTo("");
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
      message.error(error);
      error.map((e: any) => {
        message.error(e.trim());
      });
    } finally {
      setManualLoading(false);
    }
  };

  const handleManualCustomDateChange = (
    dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null
  ) => {
    if (dates && dates[0] && dates[1]) {
      // Set URL query params
      setManualDateFrom(dates[0].format("YYYY-MM-DD"));
      setManualDateTo(dates[1].format("YYYY-MM-DD"));

      // Update DatePicker state
      setManualCustomDateRange([dates[0], dates[1]]);

      // Update moment date range for API calls
      setManualDateRange([
        moment(dates[0].toDate()),
        moment(dates[1].toDate()),
      ]);

      // Set to custom mode
      setManualTimeRange("custom");
    } else {
      // Reset to default
      setManualCustomDateRange(null);
      const defaultDates: any = getDefaultDateRange("30");
      setManualDateRange(defaultDates);
      setManualDateFrom("");
      setManualDateTo("");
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
    fetchTraffic();
  }, [pipelineType, chartDateRange]);

  useEffect(() => {
    fetchChannel();
  }, [channelDateRange]);

  useEffect(() => {
    fetchManual();
  }, [manualDateRange]);

  // Chart configuration
  const chartDataConfig = {
    labels: chartData
      .filter(d => !dayjs(d.date).isSame(dayjs(), 'day')) // Exclude today's data
      .map((d) => d.date),
    datasets: [
      {
        label:
          pipelineItems.find((item) => item.key === pipelineType)?.label ||
          "Traffic",
        data: chartData
          .filter(d => !dayjs(d.date).isSame(dayjs(), 'day')) // Exclude today's data
          .map((d) => d.value),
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
                      const startDate = moment().subtract(days -0,"days");
                      const endDate = moment();
                      setChartDateRange([startDate, endDate]);
                      setChartCustomDateRange(null);
                      setChartDateFrom("");
                      setChartDateTo("");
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
                  <Spin tip="Loading chart data..." size="large" />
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
                        setChannelDateFrom("");
                        setChannelDateTo("");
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
                        setManualDateFrom("");
                        setManualDateTo("");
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
                        return current && current > dayjs().endOf("day");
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
