import React, { useState, useEffect } from "react";
import { Table, Input, Space, DatePicker, message } from "antd";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
// import * as XLSX from "xlsx";
import dayjs from "dayjs";
import { createQueryString, usePermissions } from "../../utils/helpers";

// import { AiOutlineGift } from "react-icons/ai";
import Permissiondenied from "../notFound/Permissiondenied";
import { RiUserSearchLine } from "react-icons/ri";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";

interface ContributorData {
  key: string;
  views: number;
  name: string;
  writerName: string;
  writerNameLng: string;
  storyCount: number;
  userImage: string;
  fullName: string;
}

const ContributorReport: React.FC = () => {
  const [dataa, setDataa] = useState<ContributorData[]>();
  //   const [loading, setLoading] = useState<boolean>(false);
  const [searchText, setSearchText] = useQueryState(
    "search",
    parseAsString.withDefault("")
  );
  const [inputSearchText, setInputSearchText] = useState("");
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [totalRecords, setTotalRecords] = useState<number>(0);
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

 const { checkPermission } = usePermissions();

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

  useEffect(() => {
    fetchUsers();
  }, [page, pageSize, searchText,dateRange]);

  const fetchUsers = async () => {
    setDataa([])
    const formattedStartDate = dateRange[0]
      ? dateRange[0].format("DD-MM-YYYY")
      : undefined;

    const formattedEndDate = dateRange[1]
      ? dateRange[1].format("DD-MM-YYYY")
      : undefined;

    const query = createQueryString({
      page: page,
      recPerPage: pageSize,
      q: searchText,
      startDate: formattedStartDate,
      endDate: formattedEndDate,
    });

    try {
      const response = await featuredFetch<ApiResult<{paginationInfo: any; }> | null>({
        input: `writer/list?${query}`,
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
        const userList: any = response.payload.data.map((user: any) => ({
          key: user.ID || '',  // Use ID as the key
          userId: user.ID,  // Use ID instead of userId
          name: `${user.personalDetails.firstName || ""} ${user.personalDetails.lastName || ""}`.trim(),
          fullName: `${user.personalDetails.firstNameLng || ""} ${user.personalDetails.lastNameLng || ""}`.trim(),
          storyCount: user.profileDetails?.newsItems || 0,  // Extract story count
          views: user.views || 0,  // Ensure views is handled correctly
          userImage:
            user.personalDetails.picture ||
            "https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png",
        }));
      
        setDataa(userList);
        const total = response.payload.paginationInfo?.total;
        if (total !== undefined) {
          setTotalRecords(total);
        } else {
          message.error("Error: `paginationInfo.total` is missing in API response");
        }
      } else {
        message.error("Failed to fetch users or invalid status");
      }
      
    } catch (error: any) {
      message.error(error);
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
      title: "Contributor Name",
      dataIndex: "name",
      width: "440px",
      render: (_text, record) => (
        <div className="flex gap-3 items-center">
          <img
            src={record.userImage}
            alt="User Avatar"
            className="w-10 h-10 rounded-md object-cover"
            // crossOrigin='anonymous'
          />
          <div className="flex flex-col">
          <span className="text-gray-500 font-semibold">{record.fullName}</span>
          <span className="text-gray-500">{record.name}</span>
            
           
          </div>
        </div>
      ),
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
      {checkPermission("contributor-report", "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex">
            <RiUserSearchLine className="mr-1 mt-[6px] text-[16px]" />
            Contributor Report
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
                      disabledDate={(current) => {
                        // Sirf future dates disable hongi, past and current dates allow honge
                        return current > dayjs().endOf("day");
                      }}
                      defaultPickerValue={[
                        dayjs().subtract(1, "month"),
                        dayjs(),
                      ]}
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
        <Permissiondenied />
      )}
    </div>
  );
};

export default ContributorReport;
