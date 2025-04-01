import React, { useState, useEffect } from "react";
import { Table, Input, Space, DatePicker, message } from "antd";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
// import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import dayjs from "dayjs";
import { createQueryString, usePermissions } from "../../utils/helpers";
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
  const [dateRange, setDateRange] = useState< [dayjs.Dayjs | null, dayjs.Dayjs | null]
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
          key: user.ID || '',  
          userId: user.ID,  
          name: `${user.personalDetails.firstName || ""} ${user.personalDetails.lastName || ""}`.trim(),
          fullName: `${user.personalDetails.firstNameLng || ""} ${user.personalDetails.lastNameLng || ""}`.trim(),
          storyCount: user.profileDetails?.storyCount || 0,
          views: user.views || 0,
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
         message.error(response.message);
      }
      
    } catch (error: any) {
      message.error(error);
    }
  };

  // const handleDownload = async () => {
  //   const formattedStartDate = dateRange[0]
  //   ? dateRange[0].format("DD-MM-YYYY")
  //   : undefined;

  // const formattedEndDate = dateRange[1]
  //   ? dateRange[1].format("DD-MM-YYYY")
  //   : undefined;
  //   try {
  //     const queryParams = createQueryString({
  //       page: page,
  //       recPerPage: pageSize,
  //       q: searchText,
  //       startDate: formattedStartDate,
  //       endDate: formattedEndDate
  //     });
  //     const response: any = await featuredFetch({
  //       input: `/reports/users/download?${queryParams}`,
  //       init: {
  //         method: "GET",
  //         headers: {
  //           source: "web-admin",
  //           "Content-Type": "application/json",
  //         },
  //       },
  //     });
  //     if(response.status===1){
  //     const data = response.payload || [];  
  //     const headerMapping: Record<string, string> = {
  //       sNo: "S.No",
  //       nameLng: "Contributor Name (Hindi)",
  //       name: "Contributor Name",
        
  //       profileImage: "Profile",
  //       newsCount: "Story Count",
  //       views: "Views",
  //     };
  //     // Convert data and add S.No field
  //     const formattedData = data.map(
  //       (item: Record<string, any>, index: number) => {
  //         return {
  //           [headerMapping.sNo]: index + 1,
  //           [headerMapping.name]: item.fullName || "",
  //           [headerMapping.nameLng]: item.fullNameLng || "",
  //           [headerMapping.profileImage]: item.profileImage || 0,
  //           [headerMapping.newsCount]: item.newsCount || 0,
  //           [headerMapping.views]: item.views || 0, 
  //         };
  //       }
  //     );
  //     // Create worksheet with formatted data
  //     const worksheet = XLSX.utils.json_to_sheet(formattedData, {
  //       header: Object.values(headerMapping),
  //     });
  //     // Create workbook and append sheet
  //     const workbook = XLSX.utils.book_new();
  //     XLSX.utils.book_append_sheet(workbook, worksheet, "Contributor Report");

  //     // Convert to Excel buffer
  //     const excelBuffer = XLSX.write(workbook, {
  //       bookType: "xlsx",
  //       type: "array",
  //     });

  //     // Create blob and trigger download
  //     const blob = new Blob([excelBuffer], {
  //       type: "application/octet-stream",
  //     });

  //     const url = window.URL.createObjectURL(blob);
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.setAttribute("download", "Contributor_report.xlsx");
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);

  //     message.success("Report downloaded successfully.");
  //   }
  //   else{
  //      message.warning("No data available to download.");
  //   }
  //   } catch (error:any) {
  //      message.error(error);
  //     // message.error("Failed to download the report. Please try again.");
  //   }
  // };

  const handleDownload = async () => {
    const formattedStartDate = dateRange[0]
        ? dateRange[0].format("DD-MM-YYYY")
        : undefined;

    const formattedEndDate = dateRange[1]
        ? dateRange[1].format("DD-MM-YYYY")
        : undefined;
    try {
        const queryParams = createQueryString({
            page: page,
            recPerPage: pageSize,
            q: searchText,
            startDate: formattedStartDate,
            endDate: formattedEndDate
        });
        const response: any = await featuredFetch({
            input: `/reports/users/download?${queryParams}`,
            init: {
                method: "GET",
                headers: {
                    source: "web-admin",
                    "Content-Type": "application/json",
                },
            },
        });
        if (response.status === 1) {
            const data = response.payload || [];
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet("Contributor Report");

            // Define columns
            worksheet.columns = [
                {
                    header: "S.No",
                    key: "sNo",
                    width: 5,
                    alignment: { horizontal: "center" },
                },
                { header: "Contributor Name (Hindi)", key: "nameLng", width: 20 },
                { header: "Contributor Name", key: "name", width: 20 },
                { header: "Profile", key: "profileImage", width: 30 },
                {
                    header: "Story Count",
                    key: "newsCount",
                    width: 12,
                    alignment: { horizontal: "center" },
                },
                {
                    header: "Views",
                    key: "views",
                    width: 9,
                    alignment: { horizontal: "center" },
                },
            ];

            // Apply bold style ONLY to the header row (first row)
            const headerRow = worksheet.getRow(1);
            headerRow.eachCell((cell) => {
                cell.font = { bold: true };
            });

            // Add data rows and apply center alignment to specific columns
            data.forEach((item: any, index: number) => {
                const row = worksheet.addRow({
                    sNo: index + 1,
                    name: item.fullName || "",
                    nameLng: item.fullNameLng || "",
                    profileImage: item.profileImage || 0,
                    newsCount: item.newsCount || 0,
                    views: item.views || 0,
                });

                // Center-align specific columns (S.No, Story Count, Views)
                const centerAlignedCols = ["sNo", "newsCount", "views"];
                centerAlignedCols.forEach((col) => {
                    const cell = row.getCell(col);
                    cell.alignment = { horizontal: "center" };
                });
            });

            // Write to buffer
            const buffer = await workbook.xlsx.writeBuffer();

            // Create blob and trigger download
            const blob = new Blob([buffer], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "Contributor_report.xlsx");
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            message.success("Report downloaded successfully.");
        } else {
            message.warning("No data available to download.");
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
      title: "News Count",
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
                  <button className="btn" onClick={handleDownload}>
                    <DownloadOutlined /> Download
                  </button>
                </Space>
              </div>
            </div>

            <Table
              columns={columns}
              dataSource={dataa}
              className="border rounded-md "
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
          </div>
        </div>
      ) : (
        <Permissiondenied />
      )}
    </div>
  );
};
export default ContributorReport;
