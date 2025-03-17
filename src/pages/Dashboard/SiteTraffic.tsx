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
  Button,
  Card,
  Dropdown,
  Space,
  Table,
  Typography,
  DatePicker,
} from "antd";
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DownOutlined,
} from "@ant-design/icons";
import moment from "moment";
// import React from "react";
// import React from "react";

// Register Chart.js components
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

export default function ProjectsByStage() {
  const pipelineItems = [
    { key: "users", label: "Users" },
    { key: "newusers", label: "New Users" },
    { key: "pages", label: "Page Views" },
  ];

  const timeRangeItems = [
    { key: "30", label: "Last 30 Days" },
    { key: "15", label: "Last 15 Days" },
    { key: "7", label: "Last 7 Days" },
    { key: "custom", label: "Custom" },
  ];

  // **State Management**
  const [pipelineType, setPipelineType] = useState<string>("Users");

  // Separate state for each section
  const [chartTimeRange, setChartTimeRange] = useState<string>("30");
  const [channelTimeRange, setChannelTimeRange] = useState<string>("30");
  const [manualTimeRange, setManualTimeRange] = useState<string>("30");

  // Separate date ranges for each section
  const [chartData, setChartData] = useState<DataPoint[]>([]);
  const [chartCustomDateRange, setChartCustomDateRange] = useState<
    [moment.Moment | null, moment.Moment | null] | null
  >(null);
  const [channelCustomDateRange, setChannelCustomDateRange] = useState<
    [moment.Moment | null, moment.Moment | null] | null
  >(null);
  const [manualCustomDateRange, setManualCustomDateRange] = useState<
    [moment.Moment | null, moment.Moment | null] | null
  >(null);

  console.log(
    chartCustomDateRange,
    channelCustomDateRange,
    manualCustomDateRange
  );
  // **Generate Data on Load & Time Range Change for Chart**
  useEffect(() => {
    if (chartTimeRange !== "custom") {
      generateChartData(parseInt(chartTimeRange, 10));
    }
  }, [chartTimeRange]);

  // **Generate Data on Load & Time Range Change for Channel Source**
  useEffect(() => {
    if (channelTimeRange !== "custom") {
      // You could add specific data generation for channel source if needed
    }
  }, [channelTimeRange]);

  // **Generate Data on Load & Time Range Change for Manual Source**
  useEffect(() => {
    if (manualTimeRange !== "custom") {
      // You could add specific data generation for manual source if needed
    }
  }, [manualTimeRange]);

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
        value: Math.floor(Math.random() * (50000 - 10000) + 10000), // Random values
      });
    }

    setChartData(tempData);
  };

  // **Handle Custom Date Selection for Chart**
  const handleChartCustomDateChange: any = (
    dates: [moment.Moment | null, moment.Moment | null] | null
  ) => {
    setChartCustomDateRange(dates);
    if (dates && dates[0] && dates[1]) {
      const startDate = dates[0].toDate();
      const endDate = dates[1].toDate();
      const diffDays =
        Math.ceil(
          (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
        ) + 1;
      generateChartData(diffDays);
    }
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

  // **Chart Data Configuration**
  const chartDataConfig = {
    labels: chartData.map((d) => d.date),
    datasets: [
      {
        label: "Project Stages",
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
        min: 10000,
        max: 60000,
        ticks: { callback: (value: any) => `${value / 1000}K` },
      },
    },
  };

  // **Table Columns**
  const columns = [
    { title: "Source", dataIndex: "name", key: "name", width: "30%" },
    { title: "Session", dataIndex: "stage", key: "stage" },
    {
      title: "Change",
      dataIndex: "probability",
      key: "probability",
      render: (value: string) => {
        const probabilityValue = parseInt(value); // Convert to number
        return (
          <Typography.Text type={probabilityValue >= 0 ? "success" : "danger"}>
            {value}
            {probabilityValue >= 0 ? (
              <ArrowUpOutlined />
            ) : (
              <ArrowDownOutlined />
            )}
          </Typography.Text>
        );
      },
    },
  ];

  // **Table Data**
  const sourceData = [
    {
      key: "1",
      name: "Collins",
      stage: "Conversation",
      value: "$4,51,000",
      probability: "85%",
      status: "Lost",
    },
    {
      key: "2",
      name: "Konopelski",
      stage: "Pipeline",
      value: "$14,51,000",
      probability: "56%",
      status: "Won",
    },
    {
      key: "3",
      name: "Adams",
      stage: "Won",
      value: "$12,51,000",
      probability: "115%",
      status: "Won",
    },
    {
      key: "4",
      name: "Schumm",
      stage: "Lost",
      value: "$51,000",
      probability: "45%",
      status: "Lost",
    },
    {
      key: "5",
      name: "Wisozk",
      stage: "Follow Up",
      value: "$67,000",
      probability: "5%",
      status: "Won",
    },
  ];

  const mannualData = [
    {
      key: "1",
      name: "Collins",
      stage: "Conversation",
      value: "$4,51,000",
      probability: "87%",
      status: "Lost",
    },
    {
      key: "2",
      name: "Konopelski",
      stage: "Pipeline",
      value: "$14,51,000",
      probability: "50%",
      status: "Won",
    },
    {
      key: "3",
      name: "Adams",
      stage: "Won",
      value: "$12,51,000",
      probability: "115%",
      status: "Won",
    },
    {
      key: "4",
      name: "Schumm",
      stage: "Lost",
      value: "$51,000",
      probability: "48%",
      status: "Lost",
    },
    {
      key: "5",
      name: "Wisozk",
      stage: "Follow Up",
      value: "$67,000",
      probability: "3%",
      status: "Won",
    },
  ];

  return (
    <div>
      <h1 className="text-lg font-bold mb-4 flex">
        <LiaSitemapSolid className="mr-1 mt-[6px] text-[18px]" /> Site Traffic
      </h1>

      <div className="p-6 bg-white rounded-lg shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">
            Website Traffic
          </h2>
          <div className="flex gap-2">
            <Dropdown
              menu={{
                items: pipelineItems,
                onClick: ({ key }) =>
                  setPipelineType(
                    pipelineItems.find((item) => item.key === key)?.label ||
                      "Users"
                  ),
              }}
            >
              <Button className="flex items-center border border-gray-300 text-red-500 font-medium">
                <Space>
                  {pipelineType}
                  <DownOutlined />
                </Space>
              </Button>
            </Dropdown>

            <Dropdown
              menu={{
                items: timeRangeItems,
                onClick: ({ key }) => setChartTimeRange(key),
              }}
            >
              <Button className="flex items-center border border-gray-300 font-medium">
                <Space>
                  {chartTimeRange === "custom"
                    ? "Custom Range"
                    : `Last ${chartTimeRange} Days`}
                  <DownOutlined />
                </Space>
              </Button>
            </Dropdown>
            {chartTimeRange === "custom" && (
              <div className="mb-4 flex justify-start">
                <RangePicker onChange={handleChartCustomDateChange} />
              </div>
            )}
          </div>
        </div>

        <div style={{ height: 380 }}>
          <Line data={chartDataConfig} options={options} />
        </div>
      </div>

      {/* Updated Table Layout */}
      <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
        <Card className="flex-1 min-w-[300px]">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Channel Source
            </h2>
            <div className="flex gap-2">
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
              {channelTimeRange === "custom" && (
            <div className="mb-4 flex justify-end">
              <RangePicker
               className="w-[260px]"
                onChange={handleChannelCustomDateChange}
                // value={channelCustomDateRange}
              />
            </div>
          )}
            </div>
          </div>



          <Table
            columns={columns}
            dataSource={sourceData}
            pagination={false}
            rowClassName={(_, index) =>
              index % 2 === 0 ? "bg-gray-50" : "bg-white"
            }
            className="border rounded-md"
          />
        </Card>

        <Card className="flex-1 min-w-[300px]">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">
              Manual Source
            </h2>
            <div className="flex gap-2">
              <Dropdown
                menu={{
                  items: timeRangeItems,
                  onClick: ({ key }) => setManualTimeRange(key),
                }}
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
              {manualTimeRange === "custom" && (
            <div className="mb-4 flex justify-end">
              <RangePicker
              className="w-[260px]"
                onChange={handleManualCustomDateChange}
                // value={manualCustomDateRange}
              />
            </div>
          )}
            </div>
          </div>



          <Table
            columns={columns}
            dataSource={mannualData}
            pagination={false}
            rowClassName={(_, index) =>
              index % 2 === 0 ? "bg-gray-50" : "bg-white"
            }
            className="border rounded-md"
          />
        </Card>
      </div>
    </div>
  );
}

// import React, { useState, useEffect } from "react";
// import { Line } from "react-chartjs-2";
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
// import { Button, Card, Dropdown, Space, Table, Typography } from "antd";
// import { IoCreateOutline } from "react-icons/io5";
// import { ArrowDownOutlined, ArrowUpOutlined, DownOutlined } from "@ant-design/icons";

// // Register Chart.js components
// ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler);

// interface DataPoint {
//   date: string;
//   value: number;
// }

// export default function ProjectsByStage() {
//   const pipelineItems = [
//     { key: "users", label: "Users" },
//     { key: "newusers", label: "New Users" },
//     { key: "pages", label: "Page Views" },
//   ];

//   const timeRangeItems = [
//     { key: "30", label: "Last 30 Days" },
//     { key: "15", label: "Last 15 Days" },
//     { key: "7", label: "Last 7 Days" },
//     {key: 'custom', label: "Custom"}
//   ];

//   // **State Management**
//   const [pipelineType, setPipelineType] = useState<string>("Users");
//   const [timeRange, setTimeRange] = useState<number>(30);
//   const [data, setData] = useState<DataPoint[]>([]);

//   // **Generate Data on Load & Time Range Change**
//   useEffect(() => {
//     generateData(timeRange);
//   }, [timeRange]);

//   // **Generate Dynamic Data**
//   const generateData = (days: number) => {
//     const today = new Date();
//     const tempData: DataPoint[] = [];

//     for (let i = days - 1; i >= 0; i--) {
//       const date = new Date();
//       date.setDate(today.getDate() - i);
//       const formattedDate = `${date.getDate()}-${date.toLocaleString("en-us", { month: "short" })}`;

//       tempData.push({
//         date: formattedDate,
//         value: Math.floor(Math.random() * (50000 - 10000) + 10000), // Random values
//       });
//     }

//     setData(tempData);
//   };

//   // **Chart Data**
//   const chartData = {
//     labels: data.map((d) => d.date),
//     datasets: [
//       {
//         label: "Project Stages",
//         data: data.map((d) => d.value),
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
//         min: 10000,
//         max: 60000,
//         ticks: { callback: (value: any) => `${value / 1000}K` },
//       },
//     },
//   };

// // **Table Columns**
// const columns = [
//   { title: "Source", dataIndex: "name", key: "name", width: "30%" },
//   { title: "Session", dataIndex: "stage", key: "stage" },
//   {
//     title: "Change",
//     dataIndex: "probability",
//     key: "probability",
//     render: (value: string) => {
//       const probabilityValue = parseInt(value); // Convert to number
//       return (
//         <Typography.Text type={probabilityValue >= 0 ? "success" : "danger"}>
//           {value}
//           {probabilityValue >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
//         </Typography.Text>
//       );
//     },
//   },
// ];

//   // **Table Data**
//   const sourceData = [
//     { key: "1", name: "Collins", stage: "Conversation", value: "$4,51,000", probability: "85%", status: "Lost" },
//     { key: "2", name: "Konopelski", stage: "Pipeline", value: "$14,51,000", probability: "56%", status: "Won" },
//     { key: "3", name: "Adams", stage: "Won", value: "$12,51,000", probability: "115%", status: "Won" },
//     { key: "4", name: "Schumm", stage: "Lost", value: "$51,000", probability: "45%", status: "Lost" },
//     { key: "5", name: "Wisozk", stage: "Follow Up", value: "$67,000", probability: "5%", status: "Won" },
//   ];

//   const mannualData = [
//     { key: "1", name: "Collins", stage: "Conversation", value: "$4,51,000", probability: "87%", status: "Lost" },
//     { key: "2", name: "Konopelski", stage: "Pipeline", value: "$14,51,000", probability: "50%", status: "Won" },
//     { key: "3", name: "Adams", stage: "Won", value: "$12,51,000", probability: "115%", status: "Won" },
//     { key: "4", name: "Schumm", stage: "Lost", value: "$51,000", probability: "48%", status: "Lost" },
//     { key: "5", name: "Wisozk", stage: "Follow Up", value: "$67,000", probability: "3%", status: "Won" },
//   ];

//   return (
//     <div>
//       <h1 className="text-lg font-bold mb-4 flex">
//         <IoCreateOutline className="mr-1 mt-[6px] text-[18px]" /> Site Traffic
//       </h1>

//       <div className="p-6 bg-white rounded-lg shadow-sm">
//         {/* <h2 className="text-lg font-semibold text-gray-800 mb-4">Website Traffic</h2> */}
//         <div className="flex justify-between items-center mb-4">
//           <h2 className="text-lg font-semibold text-gray-800">Website Traffic</h2>
//           <div className="flex gap-2">
//             <Dropdown
//               menu={{
//                 items: pipelineItems,
//                 onClick: ({ key }) =>
//                   setPipelineType(pipelineItems.find((item) => item.key === key)?.label || "Users"),
//               }}
//             >
//               <Button className="flex items-center border border-gray-300 text-red-500 font-medium">
//                 <Space>
//                   {pipelineType}
//                   <DownOutlined />
//                 </Space>
//               </Button>
//             </Dropdown>

//             <Dropdown
//               menu={{
//                 items: timeRangeItems,
//                 onClick: ({ key }) => setTimeRange(parseInt(key, 10)),
//               }}
//             >
//               <Button className="flex items-center border border-gray-300 font-medium">
//                 <Space>
//                   {`Last ${timeRange} Days`}
//                   <DownOutlined />
//                 </Space>
//               </Button>
//             </Dropdown>
//           </div>
//         </div>
//         <div style={{ height: 380 }}>
//           <Line data={chartData} options={options} />
//         </div>
//       </div>

//       {/* Updated Table Layout */}
//       <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
//         <Card className="flex-1 min-w-[300px]">
//           {/* <h2 className="text-lg font-semibold text-gray-800 mb-3">Channel Source</h2> */}
//           <div className="flex justify-between items-center mb-4">
//           <h2 className="text-lg font-semibold text-gray-800">Channel Source</h2>
//           <div className="flex gap-2">

//             <Dropdown
//               menu={{
//                 items: timeRangeItems,
//                 onClick: ({ key }) => setTimeRange(parseInt(key, 10)),
//               }}
//             >
//               <Button className="flex items-center border border-gray-300 font-medium">
//                 <Space>
//                   {`Last ${timeRange} Days`}
//                   <DownOutlined />
//                 </Space>
//               </Button>
//             </Dropdown>
//           </div>
//         </div>
//           <Table
//             columns={columns}
//             dataSource={sourceData}
//             pagination={false}
//             rowClassName={(_, index) => (index % 2 === 0 ? "bg-gray-50" : "bg-white")}
//             className="border rounded-md"
//           />
//         </Card>

//         <Card className="flex-1 min-w-[300px]">
//           {/* <h2 className="text-lg font-semibold text-gray-800 mb-3">Manual Source</h2> */}
//           <div className="flex justify-between items-center mb-4">
//           <h2 className="text-lg font-semibold text-gray-800">Manual Source</h2>
//           <div className="flex gap-2">

//             <Dropdown
//               menu={{
//                 items: timeRangeItems,
//                 onClick: ({ key }) => setTimeRange(parseInt(key, 10)),
//               }}
//             >
//               <Button className="flex items-center border border-gray-300 font-medium">
//                 <Space>
//                   {`Last ${timeRange} Days`}
//                   <DownOutlined />
//                 </Space>
//               </Button>
//             </Dropdown>
//           </div>
//         </div>
//           <Table
//             columns={columns}
//             dataSource={mannualData}
//             pagination={false}
//             rowClassName={(_, index) => (index % 2 === 0 ? "bg-gray-50" : "bg-white")}
//             className="border rounded-md"
//           />
//         </Card>
//       </div>
//     </div>
//   );
// }
