import { useState, useEffect } from "react";
import { Bar, Pie } from "react-chartjs-2";
import { MdInsights } from "react-icons/md";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Chart,
  ArcElement,
  Tooltip,
  Legend,
  ChartOptions,
} from "chart.js";
import { Button, Card, Dropdown, Space, DatePicker } from "antd";
import { DownOutlined } from "@ant-design/icons";
import moment from "moment";
import { usePermissions } from "../../utils/helpers";
import Permissiondenied from "../notFound/Permissiondenied";
// import React from "react";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement);
Chart.register(ArcElement, Tooltip, Legend);

const { RangePicker } = DatePicker;

interface DataPoint {
  date: string;
  value: number;
}

export default function AudienceInsights() {
  const { checkPermission } = usePermissions();
  const timeRangeItems = [
    { key: "30", label: "Last 30 Days" },
    { key: "15", label: "Last 15 Days" },
    { key: "7", label: "Last 7 Days" },
    { key: "custom", label: "Custom" },
  ];

  const [chartTimeRange] = useState<string>("30");
  const [browerTimeRange, setBrowerTimeRange] = useState<string>("30");
  const [langTimeRange, setLangTimeRange] = useState<string>("30");
  const [cityTimeRange, setCityTimeRange] = useState<string>("30");
  const [genTimeRange, setGenTimeRange] = useState<string>("30");
  const [ageTimeRange, setAgeTimeRange] = useState<string>("30");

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
    }
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (tooltipItem: any) => `${tooltipItem.raw}%`,
        },
      },
    },
    datalabels: {
      display: true,
      color: "#000", // Adjust color as needed
      font: {
        weight: "bold",
      },
      formatter: (value: any) => `${value}%`,
    },
  };

  const data = {
    datasets: [
      {
        data: [28.4, 35.5, 8.4, 27.7],
        backgroundColor: [" #FF4D4F", "#00C49F", "#FFA500", "#1E90FF"],
        hoverOffset: 4,
      },
    ],
    labels: ["Chrome", "Safari", "Microsoft Edge", "Brave"],
  };

  const hordata = {
    labels: ["Hindi", "English", "Bhojpuri", "Marathi", "Gujrati"],
    datasets: [
      {
        label: "Count",
        data: [380, 250, 120, 100, 120],
        backgroundColor: "#73C076",
        borderRadius: 5,
      },
    ],
  };

  // Horizontal bar chart
  const horoptions = {
    indexAxis: "y" as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      x: {
        beginAtZero: true,
      },
    },
  };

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

  const writerData = {
    labels: ["New Delhi","Mumbai","Bangalore","Chennai","Kolkata","Hyderabad","Pune","Ahmedabad","Jaipur","Surat","Lucknow","Chandigarh","Bhopal","Indore","Nagpur","Patna", "Vadodara","Ludhiana", "Coimbatore","Agra",],

    datasets: [
      {
        label: "Number of Cites",
        data: [
          310, 300, 300, 280, 275, 270, 248, 205, 205, 130, 120, 120, 104, 104,
          100, 100, 90, 90, 87, 87, 81, 81, 44, 44, 40,
        ],

        backgroundColor: "#13534d",
        borderWidth: 0,
      },
    ],
  };

  const Gendata = {
    datasets: [
      {
        data: [35.4, 25.5],
        backgroundColor: ["#FF4D4F", "#00C49F"],
        hoverOffset: 4,
      },
    ],
    labels: ["Male", "Female"],
  };

  const Agedata = {
    labels: ["20-25", "25-30", "30-35", "35-40", "40-45", "45-50", "50-55"],
    datasets: [
      {
        label: "Count",
        data: [200, 250, 300, 100, 200, 180, 280, 40],
        backgroundColor: "#73C076",
        borderRadius: 5,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (tooltipItem: any) => `${tooltipItem.raw}%`,
        },
      },
    },
    elements: {
      arc: {
        borderWidth: 0,
      },
    },
  };

  return (
    <>
      {checkPermission("analysis-and-reports", "aView") ? (
        <div>
          <h1 className="text-lg font-bold mb-4 flex">
            <MdInsights className="mr-1 mt-[6px] text-[18px]" /> Audience
            Insight
          </h1>
          <div className="flex flex-wrap lg:flex-nowrap gap-6 ">
            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-800">
                  Browsers
                </h2>
                <div className="flex gap-2">
                  <Dropdown
                    menu={{
                      items: timeRangeItems,
                      onClick: ({ key }) => setBrowerTimeRange(key),
                    }}
                    className={`transform transition-all duration-700 ease-in-out ${
                      browerTimeRange === "custom"
                        ? "opacity-100 translate-x-0 delay-[50ms]"
                        : "opacity-100 translate-x-72 delay-0 !duration-500 mr-5"
                    }`}
                  >
                    <Button className="flex items-center border border-gray-300 font-medium">
                      <Space>
                        {browerTimeRange === "custom"
                          ? "Custom Range"
                          : `Last ${browerTimeRange} Days`}
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>
                  {/* {browerTimeRange === "custom" && ( */}
                  <div
                    className={`flex justify-end transform transition-all duration-700 ease-in-out ${
                      browerTimeRange === "custom"
                        ? "opacity-100 translate-x-0 h-auto delay-[150ms]"
                        : "opacity-0 translate-x-[130px] h-0 overflow-hidden delay-0 pointer-events-none"
                    }`}
                  >
                    <RangePicker
                      className="w-[260px]"
                      onChange={handleChannelCustomDateChange}
                      // value={manualCustomDateRange}
                    />
                  </div>
                  {/* )} */}
                </div>
              </div>

              <div className="h-[260px] flex justify-center mt-6 mb-4">
                {/* <Pie data={data}/> */}
                <Pie data={data} options={pieOptions} />
              </div>

              {/* Custom Legend */}
              <div className="flex justify-center gap-2 mt-4">
                {data.labels.map((label, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{
                        backgroundColor:
                          data.datasets[0].backgroundColor[index],
                      }}
                    ></span>
                    <span className="text-gray-700">{`${label} (${data.datasets[0].data[index]}%)`}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* <Card className="flex-1 min-w-[300px]">
<div className="flex justify-between items-center mb-6">
  <h2 className="text-lg font-semibold text-gray-800">Browsers</h2>
  <div className="flex gap-2">
    <Dropdown
      menu={{
        items: timeRangeItems,
        onClick: ({ key }) => setBrowerTimeRange(key),
      }}
    >
      <Button className="flex items-center border border-gray-300 font-medium">
        <Space>
          {browerTimeRange === "custom"
            ? "Custom Range"
            : `Last ${browerTimeRange} Days`}
          <DownOutlined />
        </Space>
      </Button>
    </Dropdown>

    {browerTimeRange === "custom" && (
      <div className="flex justify-end">
        <RangePicker className="w-[260px]" onChange={handleChannelCustomDateChange} />
      </div>
    )}
  </div>
</div>

<div className="h-[260px] flex justify-center mt-6 mb-4">
  <Pie data={data} options={pieOptions} />
</div>

<div className="flex justify-center gap-2 mt-4">
  {data.labels.map((label, index) => (
    <div key={index} className="flex items-center gap-2">
      <span
        className="w-4 h-4 rounded-full"
        style={{ backgroundColor: data.datasets[0].backgroundColor[index] }}
      ></span>
      <span className="text-gray-700">{`${label} (${data.datasets[0].data[index]}%)`}</span>
    </div>
  ))}
</div>
      </Card> */}

            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Languages
                </h2>
                <div className="flex gap-2">
                  <Dropdown
                    menu={{
                      items: timeRangeItems,
                      onClick: ({ key }) => setLangTimeRange(key),
                    }}
                    className={`transform transition-all duration-700 ease-in-out ${
                      langTimeRange === "custom"
                        ? "opacity-100 translate-x-0 delay-[50ms]"
                        : "opacity-100 translate-x-72 delay-0 !duration-500 mr-6"
                    }`}
                  >
                    <Button className="flex items-center border border-gray-300 font-medium">
                      <Space>
                        {langTimeRange === "custom"
                          ? "Custom Range"
                          : `Last ${langTimeRange} Days`}
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>
                  {/* {langTimeRange === "custom" && ( */}
                  <div
                    className={`flex justify-end transform transition-all duration-700 ease-in-out ${
                      langTimeRange === "custom"
                        ? "opacity-100 translate-x-0 h-auto delay-[150ms]"
                        : "opacity-0 translate-x-[130px] h-0 overflow-hidden delay-0 pointer-events-none"
                    }`}
                  >
                    <RangePicker
                      className="w-[260px]"
                      onChange={handleManualCustomDateChange}
                      // value={manualCustomDateRange}
                    />
                  </div>
                  {/* )} */}
                </div>
              </div>
              <div className="h-[300px] flex justify-center">
                <Bar data={hordata} options={horoptions} />
              </div>
            </Card>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Top Cities
                </h2>
                <div className="flex gap-2">
                  <Dropdown
                    menu={{
                      items: timeRangeItems,
                      onClick: ({ key }) => setCityTimeRange(key),
                    }}
                    className={`transform transition-all duration-700 ease-in-out ${
                      cityTimeRange === "custom"
                        ? "opacity-100 translate-x-0 delay-[50ms]"
                        : "opacity-100 translate-x-72 delay-0 !duration-500"
                    }`}
                  >
                    <Button className="flex items-center border border-gray-300 font-medium">
                      <Space>
                        {cityTimeRange === "custom"
                          ? "Custom Range"
                          : `Last ${cityTimeRange} Days`}
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>
                  {/* {cityTimeRange === "custom" && ( */}
                  <div
                    className={`flex justify-end transform transition-all duration-700 ease-in-out ${
                      cityTimeRange === "custom"
                        ? "opacity-100 translate-x-0 h-auto delay-[150ms]"
                        : "opacity-0 translate-x-[130px] h-0 overflow-hidden delay-0 pointer-events-none"
                    }`}
                  >
                    <RangePicker
                      onChange={handleManualCustomDateChange}
                      // value={manualCustomDateRange}
                    />
                  </div>
                  {/* )} */}
                </div>
              </div>

              {/* Bar Chart for Top Categories */}
              <div style={{ height: 380, marginBottom: 20 }}>
                <Bar data={writerData} options={barOptions} />
              </div>
            </Card>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Gender</h2>
                <div className="flex gap-2">
                  <Dropdown
                    menu={{
                      items: timeRangeItems,
                      onClick: ({ key }) => setGenTimeRange(key),
                    }}
                    className={`transform transition-all duration-700 ease-in-out ${
                      genTimeRange === "custom"
                        ? "opacity-100 translate-x-0 delay-[50ms]"
                        : "opacity-100 translate-x-72 delay-0 !duration-500 mr-5"
                    }`}
                  >
                    <Button className="flex items-center border border-gray-300 font-medium">
                      <Space>
                        {genTimeRange === "custom"
                          ? "Custom Range"
                          : `Last ${genTimeRange} Days`}
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>
                  {/* {genTimeRange === "custom" && ( */}
                  <div
                    className={`flex justify-end transform transition-all duration-700 ease-in-out ${
                      genTimeRange === "custom"
                        ? "opacity-100 translate-x-0 h-auto delay-[150ms]"
                        : "opacity-0 translate-x-[130px] h-0 overflow-hidden delay-0 pointer-events-none"
                    }`}
                  >
                    <RangePicker
                      className="w-[260px]"
                      onChange={handleChannelCustomDateChange}
                      // value={manualCustomDateRange}
                    />
                  </div>
                  {/* )} */}
                </div>
              </div>

              <div className="h-[260px] flex justify-center mt-8">
                <Pie data={Gendata} options={options} />
              </div>

              {/* Custom Legend */}
              <div className="flex justify-center gap-2 mt-4">
                {Gendata.labels.map((label, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{
                        backgroundColor:
                          data.datasets[0].backgroundColor[index],
                      }}
                    ></span>
                    <span className="text-gray-700">{`${label} (${data.datasets[0].data[index]}%)`}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Age Group
                </h2>
                <div className="flex gap-2">
                  <Dropdown
                    menu={{
                      items: timeRangeItems,
                      onClick: ({ key }) => setAgeTimeRange(key),
                    }}
                    className={`transform transition-all duration-700 ease-in-out ${
                      ageTimeRange === "custom"
                        ? "opacity-100 translate-x-0 delay-[50ms]"
                        : "opacity-100 translate-x-72 delay-0 !duration-500 mr-6"
                    }`}
                  >
                    <Button className="flex items-center border border-gray-300 font-medium">
                      <Space>
                        {ageTimeRange === "custom"
                          ? "Custom Range"
                          : `Last ${ageTimeRange} Days`}
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>
                  {/* {ageTimeRange === "custom" && ( */}
                  <div
                    className={`flex justify-end transform transition-all duration-700 ease-in-out ${
                      ageTimeRange === "custom"
                        ? "opacity-100 translate-x-0 h-auto delay-[150ms]"
                        : "opacity-0 translate-x-[130px] h-0 overflow-hidden delay-0 pointer-events-none"
                    }`}
                  >
                    <RangePicker
                      className="w-[260px]"
                      onChange={handleManualCustomDateChange}
                      // value={manualCustomDateRange}
                    />
                  </div>
                  {/* )} */}
                </div>
              </div>
              <div className="h-[300px] flex justify-center">
                <Bar data={Agedata} options={horoptions} />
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
