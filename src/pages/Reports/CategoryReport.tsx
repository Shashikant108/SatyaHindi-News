import React, { useState, useEffect } from "react";
import { Table, Input, Space, DatePicker } from "antd";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
// import * as XLSX from "xlsx";
import dayjs from "dayjs";

// import { AiOutlineGift } from "react-icons/ai";
import Permissiondenied from "../notFound/Permissiondenied";
import { BiCategory } from "react-icons/bi";

const staticData: ContributorData[] = [
  {
    key: "1",
    nameLng: "खेलकूद", // Hindi for "Sports"
    name: "Sports",
    storyCount: 25,
    views: 1245,
  },
  {
    key: "2",
    nameLng: "मनोरंजन", // Hindi for "Entertainment"
    name: "Entertainment",
    storyCount: 18,
    views: 2360,
  },
  {
    key: "3",
    nameLng: "राजनीति", // Hindi for "Politics"
    name: "Politics",
    storyCount: 32,
    views: 3050,
  },
  {
    key: "4",
    nameLng: "तकनीक", // Hindi for "Technology"
    name: "Technology",
    storyCount: 15,
    views: 1890,
  },
  {
    key: "5",
    nameLng: "स्वास्थ्य", // Hindi for "Health"
    name: "Health",
    storyCount: 28,
    views: 2750,
  },
];

interface ContributorData {
  key: string;
  views: number;
  name: string;
  nameLng: string;
  storyCount: number;
}

const CategoryReport: React.FC = () => {
  const [dataa] = useState<ContributorData[]>(staticData);
  //   const [loading, setLoading] = useState<boolean>(false);
  const [searchText, setSearchText] = useQueryState(
    "search",
    parseAsString.withDefault("")
  );
  const [inputSearchText, setInputSearchText] = useState("");
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [totalRecords] = useState<number>(0);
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

  const storedPermissions = JSON.parse(localStorage.getItem("Module") || "[]");
  const checkPermission = (
    moduleId: number,
    permissionType: "aAdd" | "aEdit" | "aDelete" | "aView"
  ): boolean => {
    const findModule = (modules: any[]): any | null => {
      for (const mod of modules) {
        if (mod.moduleId === moduleId) {
          return mod;
        }
        if (mod.children && mod.children.length > 0) {
          const foundInChildren = findModule(mod.children);
          if (foundInChildren) {
            return foundInChildren;
          }
        }
      }
      return null;
    };

    const module = findModule(storedPermissions);
    return module ? module[permissionType] === 1 : false;
  };

  // Initialize dateRange properly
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

  const columns: ColumnsType<ContributorData> = [
    {
      title: "S.No.",
      dataIndex: "key",
      key: "key",
      width: "7%",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: "Category Name",
      dataIndex: "details",
      width: "440px",
      render: (_text, record) => {
        return (
          <div className="flex flex-col">
            <span className="text-gray-500 font-semibold">
              {record.nameLng}
            </span>
            <span className="text-gray-500">{record.name}</span>
          </div>
        );
      },
    },
    {
      title: "Story Count",
      dataIndex: "storyCount",
      align: "center",
    },
    {
      title: "Views",
      dataIndex: "views",
      align: "center",
    },
  ];

  return (
    <div>
      {checkPermission(1000024, "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex">
            <BiCategory className="mr-1 mt-[6px] text-[16px]" />
            Category Report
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
                    {/* <DatePicker.RangePicker
                      className="hover:border-red-600 w-60 mb-3"
                      value={
                        dateRange[0] && dateRange[1]
                          ? [dateRange[0], dateRange[1]]
                          : null
                      }
                      format="DD/MM/YYYY"
                      onChange={handleDateChange}
                      allowClear
                    /> */}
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
                      disabledDate={(current) =>
                        current && current > dayjs().endOf("day")
                      }
                    />
                  </Space>
                </div>
                <Space>
                  <button className="btn">
                    <DownloadOutlined /> Download
                  </button>
                </Space>
              </div>
            </div>

            <Table
              columns={columns}
              dataSource={dataa}
              className="border rounded-md "
              // pagination={{ pageSize: 10 }}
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
              //   loading={loading}
              rowClassName={(_, index) =>
                index % 2 !== 0 ? "bg-gray-100" : "bg-white"
              }
            />
          </div>
        </div>
      ) : (
        // <p>You do not have permission to view this page.</p>
        <Permissiondenied />
      )}
    </div>
  );
};

export default CategoryReport;
