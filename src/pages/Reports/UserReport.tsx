import React, { useState, useEffect } from "react";
import { Table, Input, Space, DatePicker, message, Card } from "antd";
import { DownloadOutlined, SearchOutlined, TeamOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
// import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import dayjs from "dayjs";

// import { AiOutlineGift } from "react-icons/ai";
import Permissiondenied from "../notFound/Permissiondenied";
import { HiOutlineUsers } from "react-icons/hi";
import { createQueryString, usePermissions } from "../../utils/helpers";
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { FiEye } from "react-icons/fi";
import { GiNewspaper } from "react-icons/gi";
import { CiImageOn, CiVideoOn } from "react-icons/ci";
import { IoDocumentsOutline } from "react-icons/io5";
import { UserImageWithFallback } from "../../components/ImageWithFallback";

interface ContributorData {
  key: string;
  views: number;
  name: string;
  nameLng: string;
  storyCount: number;
  fullName: string;
  userImage: string;
}

const UserReport: React.FC = () => {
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
    fetchUsers();
  }, [page, pageSize, searchText, dateRange]);

  const fetchUsers = async () => {
    setDataa([]);
    setTotalData({
      totalItems: 0,
      totalNewsCount: 0,
      totalImageCount: 0,
      totalVideoCount: 0,
      totalDocxCount: 0,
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
        input: `/reports/users?${query}`,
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
          // key: user.id || '',
          userId: user.userId,
          name: user.fullName || "",
          fullName: user.fullNameLng || "",
          storyCount: 0,
          views: (user.views).toLocaleString('en-IN'),
          imageCount: user.imageCount.toLocaleString('en-IN'),
          userImage:
            user.profileImage ||
            "https://img.freepik.com/premium-vector/default-avatar-profile-icon-social-media-user-image-gray-avatar-icon-blank-profile-silhouette-vector-illustration_561158-3383.jpg?semt=ais_hybrid",
          userName: user.userName || "",
          newsCount: user.newsCount.toLocaleString('en-IN'),
          documents: user.docxCount.toLocaleString('en-IN'),
          videoCount: user.videoCount.toLocaleString('en-IN'),
        }));
        setDataa(userList);
        setTotalData(response.payload.summary)
        const total = response.payload.paginationInfo?.total;
         setTotalRecords(total);
        // if (total !== undefined) {
        //   setTotalRecords(total);
        // } else {
        //   message.error(
        //     "Error `paginationInfo.total` is missing in API response"
        //   );
        // }
      } else {
        message.error(response.message);
      }
    } 
    catch (error: any) {
      message.error(error);
    }
  };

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
        const worksheet = workbook.addWorksheet("User Report");

        // Define columns (without applying bold to data rows)
        worksheet.columns = [
          {
            header: "S.No",
            key: "sNo",
            width: 5,
            alignment: { horizontal: "center" },
          },
          { header: "User Name (Hindi)", key: "nameLng", width: 20 },
          { header: "User Name", key: "name", width: 20 },
          { header: "Profile", key: "profileImage", width: 30 },
          {
            header: "News Count",
            key: "newsCount",
            width: 12,
            alignment: { horizontal: "center" },
          },
          {
            header: "Images",
            key: "images",
            width: 9,
            alignment: { horizontal: "center" },
          },
          {
            header: "Videos",
            key: "videos",
            width: 9,
            alignment: { horizontal: "center" },
          },
          {
            header: "Documents",
            key: "documents",
            width: 9,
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
          // cell.fill = {
          //   type: "pattern",
          //   pattern: "solid",
          //   fgColor: { argb: "FFD9D9D9" },
          // };
        });

        // Add data rows and apply center alignment to specific columns
        data.forEach((item: any, index: number) => {
          const row = worksheet.addRow({
            sNo: index + 1,
            name: item.fullName || "",
            nameLng: item.fullNameLng || "",
            profileImage: item.profileImage || 0,
            newsCount: item.newsCount || 0,
            images: item.imageCount || 0,
            videos: item.videoCount || 0,
            documents: item.docxCount || 0,
            views: item.views || 0,
          });

          // Center-align specific columns (S.No, News Count, Images, Videos, Documents, Views)
          const centerAlignedCols = [
            "sNo",
            "newsCount",
            "images",
            "videos",
            "documents",
            "views",
          ];
          centerAlignedCols.forEach((col) => {
            const cell = row.getCell(col);
            cell.alignment = { horizontal: "center" };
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
        link.setAttribute("download", "User_report.xlsx");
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
      title: "S. No",
      dataIndex: "serial",
      key: "serial",
      width: "7%",
      render: (_: any, __: any, index: number) => {
        return (page - 1) * pageSize + index + 1;
      },
    },

    {
      title: <span className="font-semibold text-grey-500"> Name</span>,
      dataIndex: "name",
      key: "name",
      width: "330px",
      render: (text, record) => (
        <div className="flex items-center gap-4">
          {/* <p><StarOutlined /></p> */}
          <UserImageWithFallback src={record.userImage} alt={'user'}  />
          {/* <img
            src={
              record.userImage
              // "https://static.vecteezy.com/system/resources/thumbnails/000/439/863/small/Basic_Ui__28186_29.jpg"
            }
            alt="User Avatar"
            className="w-9 h-9 rounded-md object-cover"
            // crossOrigin="anonymous"
          /> */}
          <div className="flex flex-col">
            <span className="text-gray-500 font-semibold">
              {record.fullName}
            </span>
            <span className="text-gray-500">{text}</span>
          </div>
        </div>
      ),
    },

    {
      title: "News Count",
      dataIndex: "newsCount",
      align: "center",
    },
    {
      title: "Images",
      dataIndex: "imageCount",
      align: "center",
    },
    {
      title: "Videos",
      dataIndex: "videoCount",
      align: "center",
    },
    {
      title: "Documents",
      dataIndex: "documents",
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
      {checkPermission("user-report", "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex">
            <HiOutlineUsers className="mr-1 mt-[6px] text-[16px]" />
            User Report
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

            <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-6 mb-6'>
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
                  <h3 className="mt-1" style={{fontSize: '16px', fontWeight: 'bold'}}> Users</h3>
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
                  <h1 className="mt-1 whitespace-nowrap"style={{fontSize: '16px', fontWeight: 'bold'}}> News Count</h1>
                </div>
                {/* <Title >
                  {filterdata.leadsCount || 0}
                </Title> */}
                <p style={{ color: '#ffc918', fontSize: '30px', fontWeight: 'bold' }}>{(totaldata.totalNewsCount || 0).toLocaleString('en-IN')}</p>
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
                  <h3 className="mt-1" style={{fontSize: '16px', fontWeight: 'bold'}}> Views</h3>
                </div>
                <p style={{ color: '#6767e4', fontSize: '30px', fontWeight: 'bold' }}>{(totaldata.totalViews || 0).toLocaleString('en-IN')}</p>
                {/* <p className='m-0 text-balance text-gray-500'>Total Views till date</p> */}
              </Space>
            </Card>
          </div>

          <div className='flex h-full flex-col'>
            <Card
              className='flex h-full flex-col justify-start'
              style={{
                borderLeft: '6px solid #30b537',
                borderRadius: '8px',
              }}
            >
              <Space direction='vertical' size='small' className='h-full'>
                <div className='flex items-start'>
                  <CiImageOn className='mr-2 text-[30px] text-[#30b537]' />
                  <h3 className="mt-1" style={{fontSize: '16px', fontWeight: 'bold'}}> Images</h3>
                </div>
                <p style={{ color: '#30b537', fontSize: '30px', fontWeight: 'bold' }}>{(totaldata.totalImageCount || 0).toLocaleString('en-IN')}</p>
                {/* <p className='m-0 text-balance text-gray-500'>Total Views till date</p> */}
              </Space>
            </Card>
          </div>

          <div className='flex h-full flex-col'>
            <Card
              className='flex h-full flex-col justify-start'
              style={{
                borderLeft: '6px solid #a43a92',
                borderRadius: '8px',
              }}
            >
              <Space direction='vertical' size='small' className='h-full'>
                <div className='flex items-start'>
                  <CiVideoOn className='mr-2 text-[30px] text-[#a43a92]' />
                  <h3 className="mt-1" style={{fontSize: '16px', fontWeight: 'bold'}}> Videos</h3>
                </div>
                <p style={{ color: '#a43a92', fontSize: '30px', fontWeight: 'bold' }}>{(totaldata.totalVideoCount || 0).toLocaleString('en-IN')}</p>
                {/* <p className='m-0 text-balance text-gray-500'>Total Views till date</p> */}
              </Space>
            </Card>
          </div>

          <div className='flex h-full flex-col'>
            <Card
              className='flex h-full flex-col justify-start'
              style={{
                borderLeft: '6px solid #33130f',
                borderRadius: '8px',
              }}
            >
              <Space direction='vertical' size='small' className='h-full'>
                <div className='flex items-start'>
                  <IoDocumentsOutline className='mr-2 text-[30px] text-[#33130f]' />
                  <h3 className="mt-1" style={{fontSize: '16px', fontWeight: 'bold'}}> Documents</h3>
                </div>
                <p style={{ color: '#33130f', fontSize: '30px', fontWeight: 'bold' }}>{(totaldata.totalDocxCount || 0).toLocaleString('en-IN')}</p>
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
        <Permissiondenied />
      )}
    </div>
  );
};

export default UserReport;
