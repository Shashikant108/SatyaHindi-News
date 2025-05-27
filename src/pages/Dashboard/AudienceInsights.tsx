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
import { Button, Card, Dropdown, Space, DatePicker, message, Spin } from "antd";
import { DownOutlined } from "@ant-design/icons";
import moment from "moment";
import { createQueryString, usePermissions } from "../../utils/helpers";
import Permissiondenied from "../notFound/Permissiondenied";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { parseAsString, useQueryState } from "nuqs";
import dayjs from "dayjs";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement);
Chart.register(ArcElement, Tooltip, Legend);
const { RangePicker } = DatePicker;

export default function AudienceInsights() {
  const { checkPermission } = usePermissions();

  const timeRangeItems = [
    { key: "30", label: "Last 30 Days" },
    { key: "15", label: "Last 15 Days" },
    { key: "7", label: "Last 7 Days" },
    { key: "custom", label: "Custom" },
  ];

  // Browsers states---------
  const [browserTimeRange, setBrowserTimeRange] = useQueryState(
    "browserDayRange",
    parseAsString.withDefault("7")
  );
  const [browserDateFrom, setBrowserDateFrom] =
    useQueryState("browserDateFrom");
  const [browserDateTo, setBrowserDateTo] = useQueryState("browserDateTo");

  // Languages states----------
  const [langTimeRange, setLangTimeRange] = useQueryState(
    "langDayRange",
    parseAsString.withDefault("7")
  );
  const [langDateFrom, setLangDateFrom] = useQueryState("langDateFrom");
  const [langDateTo, setLangDateTo] = useQueryState("langDateTo");

  // Top Cities states-------------
  const [cityTimeRange, setCityTimeRange] = useQueryState(
    "cityDayRange",
    parseAsString.withDefault("7")
  );
  const [cityDateFrom, setCityDateFrom] = useQueryState("cityDateFrom");
  const [cityDateTo, setCityDateTo] = useQueryState("cityDateTo");

  const [browserLoading, setBrowserLoading] = useState<boolean>(false);
  const [langLoading, setLangLoading] = useState<boolean>(false);
  const [cityLoading, setCityLoading] = useState<boolean>(false);

  // Initialize date ranges for each section--------------
  const getDefaultDateRange = (days: string) => {
    return [moment().subtract(parseInt(days) - 1, "days"), moment()];
  };

  // Browsers date range---------------
  const [browserDateRange, setBrowserDateRange] = useState<any>(() => {
    if (browserDateFrom && browserDateTo) {
      return [moment(browserDateFrom), moment(browserDateTo)];
    }
    return getDefaultDateRange(browserTimeRange);
  });

  // Languages date range---------------------
  const [langDateRange, setLangDateRange] = useState<any>(() => {
    if (langDateFrom && langDateTo) {
      return [moment(langDateFrom), moment(langDateTo)];
    }
    return getDefaultDateRange(langTimeRange);
  });

  // Top Cities date range--------------------------
  const [cityDateRange, setCityDateRange] = useState<any>(() => {
    if (cityDateFrom && cityDateTo) {
      return [moment(cityDateFrom), moment(cityDateTo)];
    }
    return getDefaultDateRange(cityTimeRange);
  });

  // Handle browser date range change---------------
  const handleBrowserDateChange = (dates: any | null) => {
    if (dates && dates[0] && dates[1]) {
      setBrowserDateRange([dates[0], dates[1]]);
      setBrowserDateFrom(dates[0].format("YYYY-MM-DD"));
      setBrowserDateTo(dates[1].format("YYYY-MM-DD"));
      setBrowserTimeRange("custom");
      fetchBrowsersData(dates[0], dates[1]);
    } else {
      // Clear custom dates and reset to default time range
      setBrowserDateFrom(null);
      setBrowserDateTo(null);
      const newRange = getDefaultDateRange(browserTimeRange);
      setBrowserDateRange(newRange);
      fetchBrowsersData(newRange[0], newRange[1]);
    }
  };

  // Handle language date range change
  const handleLangDateChange = (dates: any | null) => {
    if (dates && dates[0] && dates[1]) {
      setLangDateRange([dates[0], dates[1]]);
      setLangDateFrom(dates[0].format("YYYY-MM-DD"));
      setLangDateTo(dates[1].format("YYYY-MM-DD"));
      setLangTimeRange("custom");
      fetchTLang(dates[0], dates[1]);
    } else {
      // Clear custom dates and reset to default time range
      setLangDateFrom(null);
      setLangDateTo(null);
      const newRange = getDefaultDateRange(langTimeRange);
      setLangDateRange(newRange);
      fetchTLang(newRange[0], newRange[1]);
    }
  };

  // Handle city date range change
  const handleCityDateChange = (dates: any | null) => {
    if (dates && dates[0] && dates[1]) {
      setCityDateRange([dates[0], dates[1]]);
      setCityDateFrom(dates[0].format("YYYY-MM-DD"));
      setCityDateTo(dates[1].format("YYYY-MM-DD"));
      setCityTimeRange("custom");
      fetchTopCities(dates[0], dates[1]);
    } else {
      // Clear custom dates and reset to default time range
      setCityDateFrom(null);
      setCityDateTo(null);
      const newRange = getDefaultDateRange(cityTimeRange);
      setCityDateRange(newRange);
      fetchTopCities(newRange[0], newRange[1]);
    }
  };

  // Update date ranges when time range changes
  useEffect(() => {
    if (browserTimeRange !== "custom") {
      const newRange = getDefaultDateRange(browserTimeRange);
      setBrowserDateRange(newRange);
      setBrowserDateFrom(null);
      setBrowserDateTo(null);
      fetchBrowsersData(newRange[0], newRange[1]);
    }
  }, [browserTimeRange]);

  useEffect(() => {
    if (langTimeRange !== "custom") {
      const newRange = getDefaultDateRange(langTimeRange);
      setLangDateRange(newRange);
      setLangDateFrom(null);
      setLangDateTo(null);
      fetchTLang(newRange[0], newRange[1]);
    }
  }, [langTimeRange]);

  useEffect(() => {
    if (cityTimeRange !== "custom") {
      const newRange = getDefaultDateRange(cityTimeRange);
      setCityDateRange(newRange);
      setCityDateFrom(null);
      setCityDateTo(null);
      fetchTopCities(newRange[0], newRange[1]);
    }
  }, [cityTimeRange]);

  //----------------- Language bar chart-----------------------------------------
  const Langoptions = {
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

  const initialLangData = {
    labels: [],
    datasets: [
      {
        label: "Users",
        data: [],
        backgroundColor: "#73C076",
        borderRadius: 5,
      },
    ],
  };
  const [Langdata, setLangData] = useState(initialLangData);

  const fetchTLang = async (
    startDate?: moment.Moment,
    endDate?: moment.Moment
  ) => {
    const formattedStartDate = (startDate || langDateRange[0]).format(
      "YYYY-MM-DD"
    );
    const formattedEndDate = (endDate || langDateRange[1]).format("YYYY-MM-DD");

    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
    });

    setLangLoading(true);
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `/demographics/languages?${query}`,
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
        const languages = response.payload;
        const labels = languages.map((lang: any) => lang.language);
        const data = languages.map((lang: any) => lang.users);

        setLangData({
          labels: labels,
          datasets: [
            {
              label: "Users",
              data: data,
              backgroundColor: "#73C076",
              borderRadius: 5,
            },
          ],
        });
      } else {
        message.error(response?.message || "Failed to fetch language data");
      }
    } catch (error: any) {
      message.error(error);
      error.map((e: any) => {
        message.error(e.trim());
      });
    } finally {
      setLangLoading(false);
    }
  };

  //----------------- TopCity bar chart-----------------------------------------
  // const CityOptions: ChartOptions<"bar"> = {
  //   responsive: true,
  //   maintainAspectRatio: false,
  //   plugins: {
  //     tooltip: {
  //       callbacks: {
  //         label: (context) => {
  //           return String(context.raw);
  //         },
  //       },
  //     },
  //   },
  //   scales: {
  //     y: {
  //       type: "linear",
  //       beginAtZero: true,
  //       grid: {
  //         color: "transparent",
  //       },
  //     },
  //     x: {
  //       type: "category",
  //       grid: {
  //         display: false,
  //       },
  //     },
  //   },
  // };

  const CityOptions: ChartOptions<"bar"> = {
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
          color: "#e0e0e0", // Light gray lines
          // drawBorder: false,
        },
        ticks: {
          color: "#555", // Optional: make ticks more visible
        },
      },
      x: {
        type: "category",
        grid: {
          color: "#e0e0e0",
          // drawBorder: false,
        },
        ticks: {
          color: "#555",
        },
      },
    },
  };
  

  const initialCityData = {
    labels: [],
    datasets: [
      {
        label: "Number of Users",
        data: [],
        backgroundColor: "#13534d",
        borderWidth: 0,
      },
    ],
  };

  const [CityData, setCityData] = useState(initialCityData);

  const fetchTopCities = async (
    startDate?: moment.Moment,
    endDate?: moment.Moment
  ) => {
    const formattedStartDate = (startDate || cityDateRange[0]).format(
      "YYYY-MM-DD"
    );
    const formattedEndDate = (endDate || cityDateRange[1]).format("YYYY-MM-DD");

    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      limit: 20,
    });

    setCityLoading(true);
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `/demographics/top-cities?${query}`,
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
        const cities = response.payload;
        const labels = cities.map((city: any) => city.city);
        const data = cities.map((city: any) => city.users);

        setCityData({
          labels: labels,
          datasets: [
            {
              label: "Number of Users",
              data: data,
              backgroundColor: "#9932CC",
              borderWidth: 0,
            },
          ],
        });
      } else {
        message.error(response?.message || "Failed to fetch city data");
      }
    } catch (error: any) {
      message.error(error);
      error.map((e: any) => {
        message.error(e.trim());
      });
    } finally {
      setCityLoading(false);
    }
  };

  //----------------- Browser pie chart-----------------------------------------
  const browserColors = {
    "Android Webview": "#FF4D4F",
    Chrome: "#4285F4",
    Safari: "#00C49F",
    "Safari (in-app)": "#1E90FF",
    "Samsung Internet": "#FFA500",
    Edge: "#9932CC",
    Brave: "#FB542B",
    Firefox: "#FF9500",
    Opera: "#FF1B2D",
    Other: "#A4A4A4",
  };

  const initialBrowsersData = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: [],
        hoverOffset: 4,
      },
    ],
  };

  const browsersOptions = {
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

  const [browsersData, setBrowsersData] = useState(initialBrowsersData);

  const fetchBrowsersData = async (
    startDate?: moment.Moment,
    endDate?: moment.Moment
  ) => {
    const formattedStartDate = (startDate || browserDateRange[0]).format(
      "YYYY-MM-DD"
    );
    const formattedEndDate = (endDate || browserDateRange[1]).format(
      "YYYY-MM-DD"
    );

    const query = createQueryString({
      startDate: formattedStartDate,
      endDate: formattedEndDate,
    });

    setBrowserLoading(true);
    try {
      const response = await featuredFetch<ApiResult<any>>({
        input: `/analytics/browsers?${query}`,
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
        const browsers = response.payload;
        const total = browsers.reduce(
          (sum: number, browser: any) => sum + browser.value,
          0
        );

        const labels = browsers.map((browser: any) => browser.browser);
        const data = browsers.map((browser: any) => {
          return parseFloat(((browser.value / total) * 100).toFixed(2));
        });
        const backgroundColors = browsers.map(
          (browser: any) =>
            browserColors[browser.browser as keyof typeof browserColors] ||
            browserColors.Other
        );

        setBrowsersData({
          labels: labels,
          datasets: [
            {
              data: data,
              backgroundColor: backgroundColors,
              hoverOffset: 4,
            },
          ],
        });
      } else {
        message.error(response?.message || "Failed to fetch browsers data");
      }
    } catch (error: any) {
      message.error(error);
      error.map((e: any) => {
        message.error(e.trim());
      });
    } finally {
      setBrowserLoading(false);
    }
  };

  // Age Group data
  // const Ageoptions = {
  //   indexAxis: "y" as const,
  //   responsive: true,
  //   maintainAspectRatio: false,
  //   plugins: {
  //     legend: {
  //       display: false,
  //     },
  //   },
  //   scales: {
  //     x: {
  //       beginAtZero: true,
  //     },
  //   },
  // };

  // const Agedata = {
  //   labels: ["20-25", "25-30", "30-35", "35-40", "40-45", "45-50", "50-55"],
  //   datasets: [
  //     {
  //       label: "Count",
  //       data: [200, 250, 300, 100, 200, 180, 280, 40],
  //       backgroundColor: "#73C076",
  //       borderRadius: 5,
  //     },
  //   ],
  // };

  // Gender data
  // const genderData = {
  //   labels: ["Male", "Female"],
  //   datasets: [
  //     {
  //       data: [35.4, 25.5],
  //       backgroundColor: ["#FF4D4F", "#00C49F"],
  //       hoverOffset: 4,
  //     },
  //   ],
  // };

  // const genderOptions = {
  //   responsive: true,
  //   maintainAspectRatio: false,
  //   plugins: {
  //     legend: {
  //       display: false,
  //     },
  //     tooltip: {
  //       callbacks: {
  //         label: (tooltipItem: any) => `${tooltipItem.raw}%`,
  //       },
  //     },
  //     datalabels: {
  //       display: true,
  //       color: "#000",
  //       font: {
  //         weight: "bold",
  //       },
  //       formatter: (value: any) => `${value}%`,
  //     },
  //   },
  // };

  // Initial data fetch
  useEffect(() => {
    fetchBrowsersData();
    fetchTLang();
    fetchTopCities();
  }, []);

  return (
    <>
      {checkPermission("audience-insights", "aView") ? (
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
                      onClick: ({ key }) => setBrowserTimeRange(key),
                    }}
                  >
                    <Button className="flex items-center border border-gray-300 font-medium">
                      <Space>
                        {browserTimeRange === "custom"
                          ? "Custom Range"
                          : `Last ${browserTimeRange} Days`}
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>

                  {browserTimeRange === "custom" && (
                    <div className="flex justify-end">
                      <RangePicker
                        value={
                          browserDateFrom && browserDateTo
                            ? [dayjs(browserDateFrom), dayjs(browserDateTo)]
                            : null
                        }
                        onChange={handleBrowserDateChange}
                        className="!w-full max-w-[15rem] hover:border-red-600"
                        disabledDate={(current) => {
                          return current && current > dayjs().endOf("day");
                        }}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="h-[260px] flex justify-center mt-6 mb-4">
                {browserLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <Spin tip="Loading browsers data..." />
                  </div>
                ) : browsersData.labels.length > 0 ? (
                  <Pie data={browsersData} options={browsersOptions} />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    No data available
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-center gap-2 mt-4">
                {browsersData.labels.map((label, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 px-2 py-1"
                  >
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{
                        backgroundColor:
                          browsersData.datasets[0].backgroundColor[index],
                      }}
                    ></span>
                    <span className="text-gray-700">{`${label} (${browsersData.datasets[0].data[index]}%)`}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Languages
                </h2>
                <div className="flex justify-end gap-2">
                  <Dropdown
                    menu={{
                      items: timeRangeItems,
                      onClick: ({ key }) => setLangTimeRange(key),
                    }}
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
                  <div
                    className={langTimeRange === "custom" ? "block" : "hidden"}
                  >
                    <RangePicker
                      className="max-w-[15rem] hover:border-red-600"
                      value={
                        langDateFrom && langDateTo
                          ? [dayjs(langDateFrom), dayjs(langDateTo)]
                          : null
                      }
                      onChange={handleLangDateChange}
                      disabledDate={(current) => {
                        return current && current > dayjs().endOf("day");
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="min-h-[400px] flex items-center justify-center">
                {langLoading ? (
                  <Spin tip="Loading language data..." />
                ) : Langdata.labels.length > 0 ? (
                  <Bar
                    data={Langdata}
                    options={Langoptions}
                    className="h-full w-full"
                  />
                ) : (
                  <div>No data available</div>
                )}
              </div>
            </Card>
          </div>

          <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Top Cities
                </h2>
                <div className="flex justify-end gap-2">
                  <Dropdown
                    menu={{
                      items: timeRangeItems,
                      onClick: ({ key }) => setCityTimeRange(key),
                    }}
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
                  <div
                    className={cityTimeRange === "custom" ? "block" : "hidden"}
                  >
                    <RangePicker
                      className="max-w-[16rem] hover:border-red-600"
                      value={
                        cityDateFrom && cityDateTo
                          ? [dayjs(cityDateFrom), dayjs(cityDateTo)]
                          : null
                      }
                      onChange={handleCityDateChange}
                      disabledDate={(current) => {
                        return current && current > dayjs().endOf("day");
                      }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ height: 380, marginBottom: 20 }}>
                {cityLoading ? (
                  <div className="flex items-center justify-center h-full">
                    <Spin tip="Loading city data..." />
                  </div>
                ) : CityData.labels.length > 0 ? (
                  <Bar data={CityData} options={CityOptions} />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    No data available
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* <div className="flex flex-wrap lg:flex-nowrap gap-6 mt-8">
            
            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Gender</h2>
                <div className="flex justify-end gap-2">
                  <Dropdown
                    menu={{
                      items: timeRangeItems,
                    }}
                  >
                    <Button className="flex items-center border border-gray-300 font-medium">
                      <Space>
                        Last 7 Days
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>
                </div>
              </div>

              <div className="h-[260px] flex justify-center mt-8">
                <Pie data={genderData} options={genderOptions} />
              </div>

              <div className="flex justify-center gap-2 mt-4">
                {genderData.labels.map((label, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{
                        backgroundColor:
                          genderData.datasets[0].backgroundColor[index],
                      }}
                    ></span>
                    <span className="text-gray-700">{`${label} (${genderData.datasets[0].data[index]}%)`}</span>
                  </div>
                ))}
              </div>
            </Card>

          
            <Card className="flex-1 min-w-[300px]">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800">
                  Age Group
                </h2>
                <div className="flex justify-end gap-2">
                  <Dropdown
                    menu={{
                      items: timeRangeItems,
                    }}
                  >
                    <Button className="flex items-center border border-gray-300 font-medium">
                      <Space>
                        Last 7 Days
                        <DownOutlined />
                      </Space>
                    </Button>
                  </Dropdown>
                </div>
              </div>
              <div className="h-[300px] flex justify-center">
                <Bar data={Agedata} options={Ageoptions} />
              </div>
            </Card>
          </div> */}
        </div>
      ) : (
        <Permissiondenied />
      )}
    </>
  );
}
