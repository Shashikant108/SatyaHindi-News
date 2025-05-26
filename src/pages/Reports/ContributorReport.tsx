import React, { useState, useEffect } from "react";
import { Table, Input, Space, DatePicker, message, Card } from "antd";
import { DownloadOutlined, SearchOutlined, TeamOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
// import ExcelJS from "exceljs";
import dayjs from "dayjs";
import { createQueryString, usePermissions } from "../../utils/helpers";
import Permissiondenied from "../notFound/Permissiondenied";
import { RiUserSearchLine } from "react-icons/ri";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { FiEye } from "react-icons/fi";
import { GiNewspaper } from "react-icons/gi";
import { UserImageWithFallback } from "../../components/ImageWithFallback";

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
  const [totaldata, setTotalData] = useState<any>({})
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
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null]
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
  }, [page, pageSize, searchText, dateRange]);

  const fetchUsers = async () => {
    setDataa([])
    setTotalData({
      totalItems: 0,
      totalStories: 0,
      totalViews: 0
    })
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
      const response = await featuredFetch<ApiResult<{ paginationInfo: any; }> | null>({
        // input: `writer/list?${query}`,
        input: `/reports/contributor?${query}`,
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
          name: user.WriterName || "",
          fullName: user.WriterNameLng || "",
          storyCount: (user.StoryCount || 0).toLocaleString('en-IN'),
          views: (user.views || 0),
          userImage:
            user.userImage ||
            "https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png",
        }));

        setTotalData(response.payload.summary)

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


  //   const handleDownload = async () => {
  //     const formattedStartDate = dateRange[0]
  //         ? dateRange[0].format("DD-MM-YYYY")
  //         : undefined;

  //     const formattedEndDate = dateRange[1]
  //         ? dateRange[1].format("DD-MM-YYYY")
  //         : undefined;
  //     try {
  //         const queryParams = createQueryString({
  //             page: page,
  //             recPerPage: pageSize,
  //             q: searchText,
  //             startDate: formattedStartDate,
  //             endDate: formattedEndDate
  //         });
  //         const response: any = await featuredFetch({
  //             input: `/reports/contributor/download?${queryParams}`,
  //             init: {
  //                 method: "GET",
  //                 headers: {
  //                     source: "web-admin",
  //                     "Content-Type": "application/json",
  //                 },
  //             },
  //         });

  //         console.log("response",response)
  //         if (response.status === 1) {
  //             const data = response.payload || [];
  //             const workbook = new ExcelJS.Workbook();
  //             const worksheet = workbook.addWorksheet("Contributor Report");

  //             // Define columns
  //             worksheet.columns = [
  //                 {
  //                     header: "S.No",
  //                     key: "sNo",
  //                     width: 5,
  //                     alignment: { horizontal: "center" },
  //                 },
  //                 { header: "Contributor Name (Hindi)", key: "WriterNameLng", width: 20 },
  //                 { header: "Contributor Name", key: "WriterName", width: 20 },
  //                 { header: "Profile", key: "userImage", width: 30 },
  //                 {
  //                     header: "Story Count",
  //                     key: "StoryCount",
  //                     width: 12,
  //                     alignment: { horizontal: "center" },
  //                 },
  //                 {
  //                     header: "Views",
  //                     key: "views",
  //                     width: 9,
  //                     alignment: { horizontal: "center" },
  //                 },
  //             ];

  //             // Apply bold style ONLY to the header row (first row)
  //             const headerRow = worksheet.getRow(1);
  //             headerRow.eachCell((cell) => {
  //                 cell.font = { bold: true };
  //             });


  //             // Add data rows and apply center alignment to specific columns
  //             data.forEach((item: any, index: number) => {
  //                 const row = worksheet.addRow({
  //                     sNo: index + 1,
  //                     name: item.WriterName || "",
  //                     nameLng: item.WriterNameLng || "",
  //                     profileImage: item.userImage || 0,
  //                     newsCount: item.StoryCount || 0,
  //                     views: item.views || 0,
  //                 });

  //                 // Center-align specific columns (S.No, Story Count, Views)
  //                 const centerAlignedCols = ["sNo", "StoryCount", "views"];
  //                 centerAlignedCols.forEach((col) => {
  //                     const cell = row.getCell(col);
  //                     cell.alignment = { horizontal: "center" };
  //                 });
  //             });

  //             // Write to buffer
  //             const buffer = await workbook.xlsx.writeBuffer();

  //             // Create blob and trigger download
  //             const blob = new Blob([buffer], {
  //                 type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  //             });
  //             const url = window.URL.createObjectURL(blob);
  //             const link = document.createElement("a");
  //             link.href = url;
  //             link.setAttribute("download", "Contributor_report.xlsx");
  //             document.body.appendChild(link);
  //             link.click();
  //             document.body.removeChild(link);

  //             message.success("Report downloaded successfully.");
  //         } else {
  //             message.warning("No data available to download.");
  //         }
  //     } catch (error: any) {
  //         message.error(error);
  //     }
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
        endDate: formattedEndDate,
      });

      const response: any = await featuredFetch({
        input: `/reports/contributor/download?${queryParams}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
          },
        },
      });

      console.log("response", response);
      if (response.status === 1) {
        const data = response.payload?.data || [];

        const ExcelJS = await import("exceljs"); // Import if needed dynamically
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Contributor Report");

        // Define columns
        worksheet.columns = [
          { header: "S.No", key: "sNo", width: 6 },
          { header: "Contributor Name (Hindi)", key: "WriterNameLng", width: 25 },
          { header: "Contributor Name", key: "WriterName", width: 25 },
          { header: "Profile", key: "userImage", width: 50 },
          { header: "Story Count", key: "StoryCount", width: 15 },
          { header: "Views", key: "views", width: 10 },
        ];

        // Make header bold
        const headerRow = worksheet.getRow(1);
        headerRow.eachCell((cell) => {
          cell.font = { bold: true };
        });

        // Add data rows
        data.forEach((item: any, index: number) => {
          const row = worksheet.addRow({
            sNo: index + 1,
            WriterNameLng: item.WriterNameLng || "",
            WriterName: item.WriterName || "",
            userImage: item.userImage || "",
            StoryCount: item.StoryCount || 0,
            views: (item.views || 0),
          });

          // Center-align S.No (1), Story Count (5), Views (6)
          [row.getCell(1), row.getCell(5), row.getCell(6)].forEach((cell) => {
            cell.alignment = { horizontal: "center" };
          });
        });

        // Optional: Auto-resize columns based on content
        worksheet.columns.forEach((column: any) => {
          let maxLength = 10;
          column.eachCell({ includeEmpty: true }, (cell: any) => {
            const cellLength = cell.value ? cell.value.toString().length : 0;
            if (cellLength > maxLength) {
              maxLength = cellLength;
            }
          });
          column.width = maxLength + 2;
        });

        // Write to buffer
        const buffer = await workbook.xlsx.writeBuffer();

        // Trigger file download
        const blob = new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "Contributor_Report.xlsx");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        message.success("Report downloaded successfully.");
      } else {
        message.warning("No data available to download.");
      }
    } catch (error: any) {
      console.error(error);
      message.error("Failed to download report.");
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
             <UserImageWithFallback src={record.userImage} alt={'Contributor'}  />
          {/* <img   
            src={record.userImage}
            alt="User Avatar"
            className="w-10 h-10 rounded-md object-cover"
          // crossOrigin='anonymous'
          /> */}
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
      render: (views: number | string) => (
        <div>{(Number(views) || 0).toLocaleString('en-IN')}</div>
      )
    }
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

            <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6'>
              <div className='flex h-full flex-col'>
                <Card
                  className='flex h-full flex-col justify-start'
                  style={{
                    borderLeft: '6px solid #dc3ecc',
                    borderRadius: '8px',
                  }}
                >
                  <Space direction='vertical' size='small' className='h-full'>
                    <div className='flex items-start'>
                      <TeamOutlined className='mr-2 text-[30px] text-[#dc3ecc]' />
                      <h3 className="mt-1" style={{ fontSize: '16px', fontWeight: 'bold' }}> Contributors</h3>
                    </div>
                    <p style={{ color: '#dc3ecc', fontSize: '30px', fontWeight: 'bold' }}>{(totaldata?.totalItems || 0).toLocaleString('en-IN')}</p>
                    {/* <p className='m-0 text-balance text-gray-500'>Total Contributor till date</p> */}
                  </Space>
                </Card>
              </div>

              <div className='flex h-full flex-col'>
                <Card
                  className='flex h-full flex-col justify-start'
                  style={{
                    borderLeft: '6px solid #ffc918',
                    borderRadius: '8px',
                  }}
                >
                  <Space direction='vertical' size='small' className='h-full'>
                    <div className='flex items-start'>
                      <GiNewspaper className='mr-2 text-[30px] text-[#ffc918]' />
                      <h1 className="mt-1" style={{ fontSize: '16px', fontWeight: 'bold' }}> News Count</h1>
                    </div>
                    {/* <Title >
                  {filterdata.leadsCount || 0}
                </Title> */}
                    <p style={{ color: '#ffc918', fontSize: '30px', fontWeight: 'bold' }}>{(totaldata.totalStories || 0).toLocaleString('en-IN')}</p>
                    {/* <p className='m-0 text-balance text-gray-500'>Total News Count till date</p> */}
                  </Space>
                </Card>
              </div>

              <div className='flex h-full flex-col'>
                <Card
                  className='flex h-full flex-col justify-start'
                  style={{
                    borderLeft: '6px solid #6767e4',
                    borderRadius: '8px',
                  }}
                >
                  <Space direction='vertical' size='small' className='h-full'>
                    <div className='flex items-start'>
                      <FiEye className='mr-2 text-[30px] text-[#6767e4]' />
                      <h3 className="mt-1" style={{ fontSize: '16px', fontWeight: 'bold' }}>Total Views</h3>
                    </div>
                    <p style={{ color: '#6767e4', fontSize: '30px', fontWeight: 'bold' }}>{(totaldata.totalViews || 0).toLocaleString('en-IN')}</p>
                    {/* <p className='m-0 text-balance text-gray-500'>Total Views till date</p> */}
                  </Space>
                </Card>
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
