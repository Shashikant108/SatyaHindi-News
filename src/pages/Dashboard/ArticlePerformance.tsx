import { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import { RiArticleFill } from "react-icons/ri";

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
  ChartOptions,
} from "chart.js";
import { Button, Card, Dropdown, Space, Table, DatePicker } from "antd";
import {  DownOutlined } from "@ant-design/icons";
import moment from "moment";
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

interface DataPoint {
  date: string;
  value: number;
}

export default function ArticlePerformance() {

  const timeRangeItems = [
    { key: "30", label: "Last 30 Days" },
    { key: "15", label: "Last 15 Days" },
    { key: "7", label: "Last 7 Days" },
    { key: "custom", label: "Custom" },
  ];

  
  // Separate state for each section
  const [chartTimeRange] = useState<string>("30");
  const [channelTimeRange, setChannelTimeRange] = useState<string>("30");
  const [manualTimeRange, setManualTimeRange] = useState<string>("30");
  
  // Separate date ranges for each section
  const [chartData, setChartData] = useState<DataPoint[]>([]);
  console.log(chartData)
  const [chartCustomDateRange] = useState<[moment.Moment | null, moment.Moment | null] | null>(null);
  const [channelCustomDateRange, setChannelCustomDateRange] = useState<[moment.Moment | null, moment.Moment | null] | null>(null);
  const [manualCustomDateRange, setManualCustomDateRange] = useState<[moment.Moment | null, moment.Moment | null] | null>(null);

  console.log(chartCustomDateRange,channelCustomDateRange,manualCustomDateRange);
  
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
      const formattedDate = `${date.getDate()}-${date.toLocaleString("en-us", { month: "short" })}`;

      tempData.push({
        date: formattedDate,
        value: Math.floor(Math.random() * (50000 - 10000) + 10000), // Random values
      });
    }

    setChartData(tempData);
  };

  // **Handle Custom Date Selection for Chart**
  // const handleChartCustomDateChange:any = (dates: [moment.Moment | null, moment.Moment | null] | null) => {
  //   setChartCustomDateRange(dates);
  //   if (dates && dates[0] && dates[1]) {
  //     const startDate = dates[0].toDate();
  //     const endDate = dates[1].toDate();
  //     const diffDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  //     generateChartData(diffDays);
  //   }
  // };

  // **Handle Custom Date Selection for Channel Source**
  const handleChannelCustomDateChange:any = (dates: [moment.Moment | null, moment.Moment | null] | null) => {
    setChannelCustomDateRange(dates);
    if (dates && dates[0] && dates[1]) {
      // Custom logic for Channel Source data if needed
    }
  };

  // **Handle Custom Date Selection for Manual Source**
  const handleManualCustomDateChange:any = (dates: [moment.Moment | null, moment.Moment | null] | null) => {
    setManualCustomDateRange(dates);
    if (dates && dates[0] && dates[1]) {
      // Custom logic for Manual Source data if needed
    }
  };

  // **Chart Data Configuration**
  // const chartDataConfig = {
  //   labels: chartData.map((d) => d.date),
  //   datasets: [
  //     {
  //       label: "Project Stages",
  //       data: chartData.map((d) => d.value),
  //       borderColor: "#ff0000",
  //       backgroundColor: "rgba(255, 0, 0, 0.3)",
  //       fill: true,
  //       tension: 0,
  //       borderWidth: 2,
  //       pointRadius: 3,
  //     },
  //   ],
  // };

  // **Categories Bar Chart Data**
  const categoryData = {
    labels: [
      "दुनिया (World)", "राज्य (States)", "शहर (Cities)", "शिक्षा (Education)", "स्वास्थ्य (Health)", "धर्म (Religion)","दुनिया (World)", "राज्य (States)", "शहर (Cities)", "शिक्षा (Education)","दुनिया (World)", "राज्य (States)", "शहर (Cities)", "शिक्षा (Education)", "स्वास्थ्य (Health)", "धर्म (Religion)","दुनिया (World)", "राज्य (States)", "शहर (Cities)", "शिक्षा (Education)"
    ],
    datasets: [
      {
        label: "Number of Articles",
        data: [400, 130, 248, 470, 200,300, 87, 254, 90, 87,90,40,87,120,40,300,70,124,87,200,360,70,300,220,400,145],
        backgroundColor: "#13534d",
        borderWidth: 0,
      },
    ],
  };

  const writerData = {
    labels: [
      "Rajesh Sharma", "Sangeeta Verma", "Amit Trivedi", "Neeraj Chauhan",
      "Sonali Mishra", "Prakash Singh", "Kiran Gupta", "Vivek Agarwal",
      "Rohit Mehta", "Preeti Kashyap","Rajesh Sharma", "Sangeeta Verma", "Amit Trivedi", "Neeraj Chauhan",
      "Sonali Mishra", "Prakash Singh", "Kiran Gupta", "Vivek Agarwal",
      "Rohit Mehta", "Preeti Kashyap"
    ],
    datasets: [
      {
        label: "Number of Articles",
        data: [120,300, 130, 248, 40, 270,300, 87, 44, 90, 81,100, 104, 205, 270,300, 87, 44, 90, 81,100, 104, 205,120,300, 130, 248, 40, 270,300, 87, 44],
        backgroundColor: "#13534d",
        borderWidth: 0,
      },
    ],
  };

  // Bar chart options
  // const barOptions : ChartOptions<"bar"> = {
  //   responsive: true,
  //   maintainAspectRatio: false,
  //   plugins: {
  //     tooltip: {
  //       callbacks: {
  //         label: function(context: any) {
  //           return context.raw;
  //         }
  //       }
  //     },
  //   },
  //   scales: {
  //     y: {
  //       beginAtZero: true,
  //       grid: {
  //         drawBorder: false,
  //       },
  //     },
  //     x: {
  //       grid: {
  //         display: false,
  //       },
  //     },
  //   },
  // };


 
  const barOptions: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      tooltip: {
        callbacks: {
          label: (context) => {
            return String(context.raw);
          },
        },
      },
    },
    scales: {
      y: {
        type: "linear",
        beginAtZero: true,
        grid: {
          color: "transparent", // Hides grid lines
          // borderColor: "transparent", // Hides the axis border properly
        },
      },
      x: {
        type: "category",
        grid: {
          display: false,
        },
      },
    },
  };
  
  


  // const options = {
  //   responsive: true,
  //   maintainAspectRatio: false,
  //   scales: {
  //     x: { grid: { display: false } },
  //     y: {
  //       beginAtZero: false,
  //       min: 10000,
  //       max: 60000,
  //       ticks: { callback: (value: any) => `${value / 1000}K` },
  //     },
  //   },
  // };

  // **Table Columns**
  const columns = [
    { title: "S.No", dataIndex: "serialNumber", key: "serialNumber", width: "10%" },
    { title: "Title", dataIndex: "title", key: "title", width: "60%" },
    { title: "Views", dataIndex: "views", key: "views", width: "30%" },
  ];
  
  // **Table Data with Serial Number**
  const sourceData = [
    { key: "1", serialNumber: 1, title: "सर्वर प्रतिक्रिया समय को अनुकूलित करें Response Time", stage: "Conversation", value: "$4,51,000", probability: "85%", status: "Lost", views: "4578" },
    { key: "2", serialNumber: 2, title: "होस्टिंग प्लान को अपग्रेड करें और तेज़ प्रदाता पर स्विच करें", stage: "Pipeline", value: "$14,51,000", probability: "56%", status: "Won", views: "65858" },
    { key: "3", serialNumber: 3, title: "सर्वर प्रतिक्रिया समय को अनुकूलित करें", stage: "Won", value: "$12,51,000", probability: "115%", status: "Won", views: "98878" },
    { key: "4", serialNumber: 4, title: "होस्टिंग प्लान को अपग्रेड करें और तेज़ प्रदाता पर स्विच करें", stage: "Lost", value: "$51,000", probability: "45%", status: "Lost", views: "0" },
    { key: "5", serialNumber: 5, title: "सर्वर प्रतिक्रिया समय को अनुकूलित करें", stage: "Follow Up", value: "$67,000", probability: "5%", status: "Won", views: "0" },
  ];
  
  
  return (
    <div>
      <h1 className="text-lg font-bold mb-4 flex">
        <RiArticleFill className="mr-1 mt-[6px] text-[18px]" /> Article Performance
      </h1>
      <Card className="flex-1 min-w-[300px]">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Top Articles</h2>
          <div className="flex gap-2">
            <Dropdown
              menu={{
                items: timeRangeItems,
                onClick: ({ key }) => setChannelTimeRange(key),
              }}
            >
              <Button className="flex items-center border border-gray-300 font-medium">
                <Space>
                  {channelTimeRange === "custom" ? "Custom Range" : `Last ${channelTimeRange} Days`}
                  <DownOutlined />
                </Space>
              </Button>
            </Dropdown>
            {channelTimeRange === "custom" && (
          <div className="mb-4 flex justify-end">
            <RangePicker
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
          rowClassName={(_, index) => (index % 2 === 0 ? "bg-gray-50" : "bg-white")}
          className="border rounded-md"
        />
      </Card>

      {/* Bar Layout */}
      <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
        <Card className="flex-1 min-w-[300px]">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Top Categories</h2>
            <div className="flex gap-2">
              <Dropdown
                menu={{
                  items: timeRangeItems,
                  onClick: ({ key }) => setManualTimeRange(key),
                }}
              >
                <Button className="flex items-center border border-gray-300 font-medium">
                  <Space>
                    {manualTimeRange === "custom" ? "Custom Range" : `Last ${manualTimeRange} Days`}
                    <DownOutlined />
                  </Space>
                </Button>
              </Dropdown>
              {manualTimeRange === "custom" && (
            <div className="mb-4 flex justify-end">
              <RangePicker
                onChange={handleManualCustomDateChange}
                // value={manualCustomDateRange}
              />
            </div>
          )}
            </div>
          </div>
          

          
          {/* Bar Chart for Top Categories */}
          <div style={{ height: 380, marginBottom: 20 }}>
            <Bar data={categoryData} options={barOptions} />
          </div>

        </Card>
      </div>

      <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
        <Card className="flex-1 min-w-[300px]">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Top Writers</h2>
            <div className="flex gap-2">
              <Dropdown
                menu={{
                  items: timeRangeItems,
                  onClick: ({ key }) => setManualTimeRange(key),
                }}
              >
                <Button className="flex items-center border border-gray-300 font-medium">
                  <Space>
                    {manualTimeRange === "custom" ? "Custom Range" : `Last ${manualTimeRange} Days`}
                    <DownOutlined />
                  </Space>
                </Button>
              </Dropdown>
              {manualTimeRange === "custom" && (
            <div className="mb-4 flex justify-end">
              <RangePicker
                onChange={handleManualCustomDateChange}
                // value={manualCustomDateRange}
              />
            </div>
          )}
            </div>
          </div>
          

          
          {/* Bar Chart for Top Categories */}
          <div style={{ height: 380, marginBottom: 20 }}>
            <Bar data={writerData} options={barOptions} />
          </div>

        </Card>
      </div>
    </div>
  );
}


