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
import { Button, Card, Dropdown, Space, Table, DatePicker } from "antd";
import { DownOutlined } from "@ant-design/icons";
import moment from "moment";
import { usePermissions } from "../../utils/helpers";
import Permissiondenied from "../notFound/Permissiondenied";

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
  const timeRangeItems = [
    { key: "30", label: "Last 30 Days" },
    { key: "15", label: "Last 15 Days" },
    { key: "7", label: "Last 7 Days" },
    { key: "custom", label: "Custom" },
  ];

  const [chartTimeRange] = useState<string>("30");
  const [channelTimeRange, setChannelTimeRange] = useState<string>("30");
  const [manualTimeRange, setManualTimeRange] = useState<string>("30");
  const [writerTimeRange, setWriterTimeRange] = useState<string>("30");

  // Separate date ranges for each section
  const [chartData, setChartData] = useState<DataPoint[]>([]);
  const [channelCustomDateRange, setChannelCustomDateRange] = useState<
    [moment.Moment | null, moment.Moment | null] | null
  >(null);
  const [manualCustomDateRange, setManualCustomDateRange] = useState<
    [moment.Moment | null, moment.Moment | null] | null
  >(null);

  console.log(chartData, channelCustomDateRange, manualCustomDateRange);

  // **Generate Data on Load & Time Range Change for Chart**
  useEffect(() => {
    if (chartTimeRange !== "custom") {
      generateChartData(parseInt(chartTimeRange, 10));
    }
  }, [chartTimeRange]);

  // **Generate Data on Load & Time Range Change for Channel Source**
  useEffect(() => {
    if (channelTimeRange !== "custom") {
    }
  }, [channelTimeRange]);

  useEffect(() => {
    if (writerTimeRange !== "custom") {
      // You could add specific data generation for manual source if needed
    }
  }, [writerTimeRange]);

  // **Generate Dynamic Chart Data**
  const generateChartData = (days: number) => {
    const today = new Date();
    const tempData: DataPoint[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(today.getDate() - i);
      const formattedDate = `${date.getDate()}-${date.toLocaleString("en-us", {
        month: "short",
      })}`;

      tempData.push({
        date: formattedDate,
        value: Math.floor(Math.random() * (50000 - 10000) + 10000),
      });
    }

    setChartData(tempData);
  };

  // **Handle Custom Date Selection for Channel Source**
  const handleChannelCustomDateChange: any = (
    dates: [moment.Moment | null, moment.Moment | null] | null
  ) => {
    setChannelCustomDateRange(dates);
    if (dates && dates[0] && dates[1]) {
      // Custom logic for Channel Source data if needed
    }
  };

  // **Handle Custom Date Selection for Manual Source**
  const handleManualCustomDateChange: any = (
    dates: [moment.Moment | null, moment.Moment | null] | null
  ) => {
    setManualCustomDateRange(dates);
    if (dates && dates[0] && dates[1]) {
      // Custom logic for Manual Source data if needed
    }
  };

  // **Categories Bar Chart Data**
  const categoryData = {
    labels: [
      ["दुनिया", "World"],
      ["राज्य", "States"],
      ["शहर", "Cities"],
      ["शिक्षा", "Education"],
      ["स्वास्थ्य", "Health"],
      ["धर्म", "Religion"],
      ["दुनिया", "World"],
      ["राज्य", "States"],
      ["शहर", "Cities"],
      ["शिक्षा", "Education"],
      ["दुनिया", "World"],
      ["राज्य", "States"],
      ["शहर", "Cities"],
      ["शिक्षा", "Education"],
      ["स्वास्थ्य", "Health"],
      ["धर्म", "Religion"],
      ["दुनिया", "World"],
      ["राज्य", "States"],
      ["शहर", "Cities"],
      ["शिक्षा", "Education"],
    ],
    datasets: [
      {
        label: "Number of Category",
        data: [
          400, 130, 248, 470, 200, 300, 87, 254, 90, 87, 90, 40, 87, 120, 40,
          300, 70, 124, 87, 200, 360, 70, 300, 220, 400, 145,
        ],
        backgroundColor: "#9932CC",
        borderWidth: 0,
      },
    ],
  };

  const writerData = {
    labels: [
      ["राजेश शर्मा", "Rajesh Sharma"],
      ["संगीता वर्मा", "Sangeeta Verma"],
      ["अमित त्रिवेदी", "Amit Trivedi"],
      ["नीरज चौहान", "Neeraj Chauhan"],
      ["सोनाली मिश्रा", "Sonali Mishra"],
      ["प्रकाश सिंह", "Prakash Singh"],
      ["किरण गुप्ता", "Kiran Gupta"],
      ["विवेक अग्रवाल", "Vivek Agarwal"],
      ["रोहित मेहता", "Rohit Mehta"],
      ["प्रीति कश्यप", "Preeti Kashyap"],
      ["राजेश शर्मा", "Rajesh Sharma"],
      ["संगीता वर्मा", "Sangeeta Verma"],
      ["अमित त्रिवेदी", "Amit Trivedi"],
      ["नीरज चौहान", "Neeraj Chauhan"],
      ["सोनाली मिश्रा", "Sonali Mishra"],
      ["प्रकाश सिंह", "Prakash Singh"],
      ["किरण गुप्ता", "Kiran Gupta"],
      ["विवेक अग्रवाल", "Vivek Agarwal"],
      ["रोहित मेहता", "Rohit Mehta"],
      ["प्रीति कश्यप", "Preeti Kashyap"],
    ],
    datasets: [
      {
        label: "Number of Writer",
        data: [
          120, 300, 130, 248, 40, 270, 300, 87, 44, 90, 81, 100, 104, 205, 270,
          300, 87, 44, 90, 81, 100, 104, 205, 120, 300, 130, 248, 40, 270, 300,
          87, 44,
        ],
        backgroundColor: "#9932CC",
        borderWidth: 0,
      },
    ],
  };

  const barOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: {
          callback: function (val, index) {
            console.log(val);
            const labelPair = writerData?.labels?.[index] || ["", ""];
            return [labelPair[0], labelPair[1]];
          },
          font: (context) => {
            console.log(context);
            return {
              size: 12, // Adjust size for readability
              weight: "bold",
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

  const catbarOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: {
          callback: function (val, index) {
            console.log(val);
            const labelPair = categoryData?.labels?.[index] || ["", ""];
            return [labelPair[0], labelPair[1]]; // English on top, Hindi below
          },
          font: (context) => {
            console.log(context);
            return {
              size: 12, // Adjust size for readability
              weight: "bold",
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

  // **Table Columns**
  const columns = [
    {
      title: "S.No",
      dataIndex: "serialNumber",
      key: "serialNumber",
      width: "7%",
    },
    { title: "Title", dataIndex: "title", key: "title", width: "60%" },
    { title: "Views", dataIndex: "views", key: "views", width: "30%" },
  ];

  // **Table Data with Serial Number**
  const sourceData = [
    {
      key: "1",
      serialNumber: 1,
      title: "सर्वर प्रतिक्रिया समय को अनुकूलित करें Response Time",
      stage: "Conversation",
      value: "$4,51,000",
      probability: "85%",
      status: "Lost",
      views: "4578",
    },
    {
      key: "2",
      serialNumber: 2,
      title: "होस्टिंग प्लान को अपग्रेड करें और तेज़ प्रदाता पर स्विच करें",
      stage: "Pipeline",
      value: "$14,51,000",
      probability: "56%",
      status: "Won",
      views: "65858",
    },
    {
      key: "3",
      serialNumber: 3,
      title: "सर्वर प्रतिक्रिया समय को अनुकूलित करें",
      stage: "Won",
      value: "$12,51,000",
      probability: "115%",
      status: "Won",
      views: "98878",
    },
    {
      key: "4",
      serialNumber: 4,
      title: "होस्टिंग प्लान को अपग्रेड करें और तेज़ प्रदाता पर स्विच करें",
      stage: "Lost",
      value: "$51,000",
      probability: "45%",
      status: "Lost",
      views: "0",
    },
    {
      key: "5",
      serialNumber: 5,
      title: "सर्वर प्रतिक्रिया समय को अनुकूलित करें",
      stage: "Follow Up",
      value: "$67,000",
      probability: "5%",
      status: "Won",
      views: "78",
    },
    {
      key: "6",
      serialNumber: 6,
      title: "सर्वर प्रतिक्रिया समय को अनुकूलित करें Response Time",
      stage: "Conversation",
      value: "$4,51,000",
      probability: "85%",
      status: "Lost",
      views: "4578",
    },
    {
      key: "7",
      serialNumber: 7,
      title: "होस्टिंग प्लान को अपग्रेड करें और तेज़ प्रदाता पर स्विच करें",
      stage: "Pipeline",
      value: "$14,51,000",
      probability: "56%",
      status: "Won",
      views: "65858",
    },
    {
      key: "8",
      serialNumber: 8,
      title: "सर्वर प्रतिक्रिया समय को अनुकूलित करें",
      stage: "Won",
      value: "$12,51,000",
      probability: "115%",
      status: "Won",
      views: "98878",
    },
    {
      key: "9",
      serialNumber: 9,
      title: "होस्टिंग प्लान को अपग्रेड करें और तेज़ प्रदाता पर स्विच करें",
      stage: "Lost",
      value: "$51,000",
      probability: "45%",
      status: "Lost",
      views: "9+565",
    },
    {
      key: "10",
      serialNumber: 10,
      title: "सर्वर प्रतिक्रिया समय को अनुकूलित करें",
      stage: "Follow Up",
      value: "$67,000",
      probability: "5%",
      status: "Won",
      views: "5623",
    },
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
              {/* <div className="flex gap-2">
            <Dropdown
              menu={{
                items: timeRangeItems,
                onClick: ({ key }) => setChannelTimeRange(key),
              }}
              className={` transform transition-all duration-700 ease-in-out ${
                channelTimeRange === "custom"
                  ? "translate-x-0 delay-[20ms] "
                  : "translate-x-72 delay-[15ms] "
              }`}
            >
              <Button className="flex items-center border border-gray-300 font-medium">
                <Space>
                  {channelTimeRange === "custom"
                    ? "Custom Range"
                    : `Last ${channelTimeRange} Days`}
                  <DownOutlined />
                </Space>
              </Button>
            </Dropdown>
            <div
              className={`flex justify-end transform transition-all duration-700 ease-in-out ${
                channelTimeRange === "custom"
                  ? "opacity-100 translate-x-0 h-auto delay-[135ms]"
                  : "opacity-0 delay-150 translate-x-12 h-0 overflow-hidden"
              }`}
            >
              <RangePicker onChange={handleChannelCustomDateChange} />
            </div>
          </div> */}
              <div className="flex justify-end gap-2">
                {/* Dropdown without animation */}
                <Dropdown
                  menu={{
                    items: timeRangeItems,
                    onClick: ({ key }) => setChannelTimeRange(key),
                  }}
                >
                  <Button className="flex items-center border border-gray-300 font-medium">
                    <Space>
                      {channelTimeRange === "custom"
                        ? "Custom Range"
                        : `Last ${channelTimeRange} Days`}
                      <DownOutlined />
                    </Space>
                  </Button>
                </Dropdown>

                {/* RangePicker without animation */}
                <div
                  className={channelTimeRange === "custom" ? "block" : "hidden"}
                >
                  <RangePicker onChange={handleChannelCustomDateChange}  className="!w-full max-w-[16rem] hover:border-red-600" />
                </div>
              </div>
            </div>

            <Table
              columns={columns}
              dataSource={sourceData}
              pagination={{
                // current: page,
                // pageSize: pageSize,
                // total: totalRecords,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) =>
                  `Showing ${range[0]}-${range[1]} of ${total} records`,

                // onChange: (newPage, newSize) => {
                //   setPage(newPage);
                //   setPageSize(newSize);
                // },
              }}
              rowClassName={(_, index) =>
                index % 2 === 0 ? "bg-gray-50" : "bg-white"
              }
              className="border rounded-md"
            />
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
                      onClick: ({ key }) => setManualTimeRange(key),
                    }}
                    className={`transform transition-all duration-700 ease-in-out ${
                      manualTimeRange === "custom"
                        ? "opacity-100 translate-x-0 delay-[50ms] "
                        : "opacity-100 translate-x-72 delay-0 !duration-500"
                    }`}
                  >
                    <Button className="flex items-center border border-gray-300 font-medium">
                      <Space>
                        {manualTimeRange === "custom"
                          ? "Custom Range"
                          : `Last ${manualTimeRange} Days`}
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>
                  <div
                    className={`flex justify-end transform transition-all duration-700 ease-in-out ${
                      manualTimeRange === "custom"
                        ? "opacity-100 translate-x-0 h-auto delay-[150ms]"
                        : "opacity-0 translate-x-[130px] h-0 overflow-hidden delay-0 pointer-events-none"
                    }`}
                  >
                    <RangePicker
                     className="!w-full max-w-[16rem] hover:border-red-600"
                      onChange={handleManualCustomDateChange}
                      // value={manualCustomDateRange}
                    />
                  </div>
                </div>
              </div>

              {/* Bar Chart for Top Categories */}
              <div style={{ height: 380, marginBottom: 20 }}>
                <Bar data={categoryData} options={catbarOptions} />
              </div>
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
                    className={`transform transition-all duration-700 ease-in-out ${
                      writerTimeRange === "custom"
                        ? "opacity-100 translate-x-0 delay-[50ms] "
                        : "opacity-100 translate-x-72 delay-0 !duration-500"
                    }`}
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
                  <div
                    className={`flex justify-end transform transition-all duration-700 ease-in-out ${
                      writerTimeRange === "custom"
                        ? "opacity-100 translate-x-0 h-auto delay-[150ms]"
                        : "opacity-0 translate-x-[130px] h-0 overflow-hidden delay-0 pointer-events-none"
                    }`}
                  >
                    <RangePicker
                     className="!w-full max-w-[16rem] hover:border-red-600"
                      onChange={handleManualCustomDateChange}
                      // value={manualCustomDateRange}
                    />
                  </div>
                </div>
              </div>

              {/* Bar Chart for Top Categories */}
              <div style={{ height: 380, marginBottom: 20 }}>
                <Bar data={writerData} options={barOptions} />
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <Permissiondenied />
      )}
    </>
  );
}
