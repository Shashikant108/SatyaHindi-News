import React, { useState, useEffect } from "react";
import { Table, Input, Space, DatePicker, message, Card } from "antd";
import { DownloadOutlined, SearchOutlined, TeamOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
// import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import dayjs from "dayjs";
import { createQueryString, usePermissions } from "../../utils/helpers";

// import { AiOutlineGift } from "react-icons/ai";
import Permissiondenied from "../notFound/Permissiondenied";
import { BiCategory } from "react-icons/bi";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { FiEye } from "react-icons/fi";
import { GiNewspaper } from "react-icons/gi";

interface ContributorData {
  key: string;
  views: number;
  name: string;
  nameLng: string;
  storyCount: number;
}

const CategoryReport: React.FC = () => {
  const [totaldata, setTotalData] = useState<any>({})
  const [dataa, setDataa] = useState<ContributorData[]>([]);
  const [totalRecords, setTotalRecords] = useState();
  const [searchText, setSearchText] = useQueryState(
    "search",
    parseAsString.withDefault("")
  );
  const [inputSearchText, setInputSearchText] = useState("");
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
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
    fetchcategories();
  }, [page, pageSize, searchText, dateRange]);

  const fetchcategories = async () => {
    // Format dates in DD-MM-YYYY format for API
    setDataa([]);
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
      const response = await featuredFetch<ApiResult<{
        paginationInfo: any;
      }> | null>({
        input: `/reports/categories?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });
      if (response.status === 1) {
        const userList: any = response.payload.data.map((cat: any) => ({
          userId: cat.ID,
          name: cat.name || "",
          nameLng: cat.nameLng || "",
          storyCount: cat.storyCount.toLocaleString('en-IN'),
          views: cat.views.toLocaleString('en-IN'),
        }));

        setDataa(userList);
        setTotalData(response.payload.summary)
        const total = response.payload.paginationInfo?.total;
        if (total !== undefined) {
          setTotalRecords(total);
        } else {
          message.error(
            "Error `paginationInfo.total` is missing in API response"
          );
        }
      } else {
        message.error(response.message);
      }
    }
     catch (error: any) {
      message.error(error);
    }
  };

  // const handleDownload = async () => {
  //   const formattedStartDate = dateRange[0]
  //     ? dateRange[0].format("DD-MM-YYYY")
  //     : undefined;

  //   const formattedEndDate = dateRange[1]
  //     ? dateRange[1].format("DD-MM-YYYY")
  //     : undefined;
  //   try {
  //     const queryParams = createQueryString({
  //       page: page,
  //       recPerPage: pageSize,
  //       q: searchText,
  //       startDate: formattedStartDate,
  //       endDate: formattedEndDate,
  //     });

  //     const response: any = await featuredFetch({
  //       input: `/reports/categories/downlaod?${queryParams}`,
  //       init: {
  //         method: "GET",
  //         headers: {
  //           source: "web-admin",
  //           "Content-Type": "application/json",
  //         },
  //       },
  //     });

  //     if(response.status===1){
  //      message.success("Report downloaded successfully.");
  //     const data = response.payload || [];
  //     const headerMapping: Record<string, string> = {
  //       sNo: "S.No",
  //       nameLng: "Category Name (Hindi)",
  //       name: "Category Name",
 
  //       storyCount: "News Count",
  //       views: "Views",
  //     };
  //     // Convert data and add S.No field
  //     const formattedData = data.map(
  //       (item: Record<string, any>, index: number) => {
  //         return {
  //           [headerMapping.sNo]: index + 1,
  //           [headerMapping.name]: item.name || "",
  //           [headerMapping.nameLng]: item.nameLng || "",
  //           [headerMapping.storyCount]: item.storyCount || 0,
  //           [headerMapping.views]: item.views || 0, // Default value if missing
  //         };
  //       }
  //     );
  //     // Create worksheet with formatted data
  //     const worksheet = XLSX.utils.json_to_sheet(formattedData, {
  //       header: Object.values(headerMapping),
  //     });
  //     // Create workbook and append sheet
  //     const workbook = XLSX.utils.book_new();
  //     XLSX.utils.book_append_sheet(workbook, worksheet, "Category Report");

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
  //     link.setAttribute("download", "Category_report.xlsx");
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);

  //     // const data = response.payload || [];
  //     // const worksheet = XLSX.utils.json_to_sheet(data);
  //     // const workbook = XLSX.utils.book_new();
  //     // XLSX.utils.book_append_sheet(workbook, worksheet, "Category Report");

  //     // const excelBuffer = XLSX.write(workbook, {
  //     //   bookType: "xlsx",
  //     //   type: "array",
  //     // });
  //     // const blob = new Blob([excelBuffer], {
  //     //   type: "application/octet-stream",
  //     // });

  //     // const url = window.URL.createObjectURL(blob);
  //     // const link = document.createElement("a");
  //     // link.href = url;
  //     // link.setAttribute("download", "Category_report.xlsx");
  //     // document.body.appendChild(link);
  //     // link.click();
  //     // document.body.removeChild(link);

 
  //   }
  //   else{
  //     message.warning("No data available to download.");
  //   }
  //   } catch (error: any) {
  //     message.error(error);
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
          endDate: formattedEndDate,
        });
  
        const response: any = await featuredFetch({
          input: `/reports/categories/downlaod?${queryParams}`,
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
        const worksheet = workbook.addWorksheet("Category Report");
  
        // Define columns with same styling as Contributor Report
        worksheet.columns = [
          {
            header: "S.No",
            key: "sNo",
            width: 5,
            alignment: { horizontal: "center" },
          },
          { 
            header: "Category Name (Hindi)", 
            key: "nameLng", 
            width: 20 
          },
          { 
            header: "Category Name", 
            key: "name", 
            width: 20 
          },
          {
            header: "News Count",
            key: "storyCount",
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
  
        // Apply bold style to header row (same as Contributor Report)
        const headerRow = worksheet.getRow(1);
        headerRow.eachCell((cell) => {
          cell.font = { bold: true };
        });
  
        // Add data rows with same alignment as Contributor Report
        data.forEach((item: any, index: number) => {
          const row = worksheet.addRow({
            sNo: index + 1,
            name: item.name || "",
            nameLng: item.nameLng || "",
            storyCount: item.storyCount || 0,
            views: item.views || 0,
          });
  
          // Center-align specific columns (same as Contributor Report)
          const centerAlignedCols = ["sNo", "storyCount", "views"];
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
        link.setAttribute("download", "Category_report.xlsx");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
  
        message.success("Category report downloaded successfully.");
      } else {
        message.warning("No data available to download.");
      }
    } catch (error: any) {
      message.error(error.message || "Failed to download category report");
    }
  };

  const columns: ColumnsType<ContributorData> = [
    {
      title: "S.No.",
      dataIndex: "key",
      key: "key",
      width: "7%",
      // render: (_: any, __: any, index: number) => index + 1,
      render: (_: any, __: any, index: number) => {
        return (page - 1) * pageSize + index + 1;
      },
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
      {checkPermission("category-report", "aView") ? (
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
                  <h3 className="mt-1" style={{fontSize: '16px', fontWeight: 'bold'}}> Categories</h3>
                </div>
                <p style={{ color: '#dc3ecc', fontSize: '30px', fontWeight: 'bold' }}>{(totaldata.totalItems || 0).toLocaleString('en-IN')}</p>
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
                  <h1 className="mt-1"style={{fontSize: '16px', fontWeight: 'bold'}}> News Count</h1>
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
                  <h3 className="mt-1" style={{fontSize: '16px', fontWeight: 'bold'}}>Total Views</h3>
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
