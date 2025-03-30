import React, { useEffect, useState } from "react";
import { Table, Select, DatePicker, Input, Tag, Space, message } from "antd";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import { usePermissions } from "../../../utils/helpers";
import Permissiondenied from "../../notFound/Permissiondenied";
import dayjs from "dayjs";
import featuredFetch from "../../../utils/featured-fetch";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { createQueryString } from "../../../utils/helpers";
import * as XLSX from "xlsx";
import { SlPeople } from "react-icons/sl";

const { Option } = Select;

// Helper function to format Unix timestamp to readable date
const formatDate = (timestamp: number | null) => {
  if (!timestamp) return "N/A";
  return dayjs.unix(timestamp).format("DD MMM, YYYY hh:mmA");
};

// Helper function to determine plan details based on amount
const getPlanDetails = (amount: number) => {
  if (amount === 500) return { name: "Satya Anuyayi", color: "green" };
  if (amount === 1000) return { name: "Satya Sahyogi", color: "blue" };
  if (amount === 2000) return { name: "Satya Mitra", color: "red" };
  if (amount === 5000) return { name: "Vishisht Mitra", color: "orange" };
  if (amount === 25000) return { name: "Ati Vishisht Mitra", color: "red" };
  return { name: "Unknown", color: "gray" };
};

// Define interface for API response
interface MemberData {
  uniqueId: number;
  fullName: string;
  mobile: string;
  email: string;
  place: string;
  city: string;
  address: string;
  pinCode: string;
  amount: number;
  taxableAmt: number;
  createdOn: number;
  pgName: string | null;
  pgOrderId: string | null;
  transactionId: string | null;
  transactedOn: number | null;
  isTrashed: number;
  invoiceNo: string | null;
  invoiceSentOn: number;
  certificateSentOn: number;
  isInMailingList: number;
  expirationNotifiedOn: number;
  // Other fields from API response
}

interface APIResponse {
  status: number;
  message: string;
  payload: {
    data: MemberData[];
    totalRecords: number;
  };
}

interface PlaceItem {
  placeId: number;
  name: string;
}

const Member: React.FC = () => {
  const { checkPermission } = usePermissions();
  const [members, setMembers] = useState<MemberData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [places, setPlaces] = useState<PlaceItem[]>([]);
  // Query state parameters for filtering
  const [filterPlace, setFilterPlace] = useQueryState(
    "filterPlace",
    parseAsString.withDefault("")
  );
  const [filterStatus, setFilterStatus] = useQueryState(
    "filterStatus",
    parseAsString.withDefault("")
  );
  const [filterResidence, setFilterResidence] = useQueryState(
    "filterResidence",
    parseAsString.withDefault("")
  );
  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(50)
  );
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [searchText, setSearchText] = useQueryState(
    "search",
    parseAsString.withDefault("")
  );
  const [totalRecords, setTotalRecords] = useState(0);
  const [inputSearchText, setInputSearchText] = useState("");

  const [dateFrom, setDateFrom] = useQueryState(
    "dateFrom",
    parseAsString.withDefault("")
  );
  const [dateTo, setDateTo] = useQueryState(
    "dateTo",
    parseAsString.withDefault("")
  );

  // Fetch unique places for the dropdown
  const fetchPlaces = async () => {
    try {
      const response = await featuredFetch<{
        status: number;
        payload: { data: any[] };
      }>({
        input: `master-data/list/indian-states`,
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
        const Listplace = response.payload.data.map((place: any) => ({
          placeId: place.ID,
          name: place.name,
        }));
        setPlaces(Listplace);
      }
    }
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    }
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

  // Fetch data from API
  const fetchMembers = async () => {
    try {
      setLoading(true);

      // Format dates in DD-MM-YYYY format for API
      const formattedStartDate = dateRange[0]
        ? dateRange[0].format("DD-MM-YYYY")
        : undefined;

      const formattedEndDate = dateRange[1]
        ? dateRange[1].format("DD-MM-YYYY")
        : undefined;

      const query = createQueryString({
        page: page,
        recPerPage: pageSize,
        searchKey: searchText,
        nationality: filterResidence,
        place: filterPlace,
        status: filterStatus,
        startDate: formattedStartDate, // Changed from unix timestamp to DD-MM-YYYY
        endDate: formattedEndDate, // Changed from unix timestamp to DD-MM-YYYY
      });

      const response = await featuredFetch<APIResponse>({
        input: `members/list?${query}`,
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
        setMembers(response.payload.data);
        setTotalRecords(response.payload.paginationInfo?.total);
      } else {
        message.error(response.message || "Failed to fetch members data", 2);
      }
    } 
   catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err,2));
    } 
    finally {
      setLoading(false);
    }
  };

  // Fetch places on initial load
  useEffect(() => {
    fetchPlaces();
  }, []);

  // Fetch members when filters change
  useEffect(() => {
    fetchMembers();
  }, [
    page,
    pageSize,
    searchText,
    filterPlace,
    filterStatus,
    filterResidence,
    dateFrom,
    dateTo,
  ]);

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

  const handleDownload = async () => {
    try {
      // Format dates in DD-MM-YYYY format for API
      const formattedStartDate = dateRange[0]
        ? dateRange[0].format("DD-MM-YYYY")
        : undefined;

      const formattedEndDate = dateRange[1]
        ? dateRange[1].format("DD-MM-YYYY")
        : undefined;

      const query = createQueryString({
        page: page,
        recPerPage: pageSize,
        searchKey: searchText,
        nationality: filterResidence,
        place: filterPlace,
        status: filterStatus,
        startDate: formattedStartDate, // Changed from unix timestamp to DD-MM-YYYY
        endDate: formattedEndDate, // Changed from unix timestamp to DD-MM-YYYY
      });

      const response: any = await featuredFetch({
        input: `members/download/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });
if(response.status===1){
      const data = response.payload || [];
      if (data.length === 0) {
        message.warning("No data available to download.");
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Member Report");

      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });
      const blob = new Blob([excelBuffer], {
        type: "application/octet-stream",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Member_report.xlsx");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      message.success("Report downloaded successfully.");
    }
    else{
      message.warning("No data available to download");
    }
    } catch (error) {
      message.warning("No data available to download");
      // message.error("Failed to download the report. Please try again.");
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchText("");
    setInputSearchText("");
    setFilterPlace("");
    setFilterStatus("");
    setFilterResidence("");
    setDateFrom("");
    setDateTo("");
    setDateRange([null, null]);
    setPage(1);
  };

  // Define table columns
  const columns: ColumnsType<MemberData> = [
    {
      title: "S.No.",
      dataIndex: "key",
      key: "key",
      width: "7%",
      render: (_: any, __: any, index: number) =>
        (page - 1) * pageSize + index + 1,
    },
    {
      title: "Details",
      dataIndex: "fullName",
      key: "fullName",
      render: (text, record) => (
        <div>
          <strong style={{ color: "#666", fontSize: "15px" }}>{text}</strong>
          <br />
          <div style={{ fontSize: "12px" }}>
            {record.mobile} | {record.email} | {record.place}
          </div>
          <br />
          {record.isInMailingList === 1 && (
            <Tag color="red">In the mailing list</Tag>
          )}
        </div>
      ),
    },
    {
      title: "Invoice #",
      dataIndex: "invoiceNo",
      key: "invoiceNo",
      width: "200px",
      render: (text, record) => (
        <>
          <strong className="text-gray-500 font-semibold">
            {text || "Not Generated"}
          </strong>
          <br />₹{record.amount.toFixed(2)}
          {record.taxableAmt && (
            <>
              <br />
              <small>Taxable: ₹{record.taxableAmt.toFixed(2)}</small>
            </>
          )}
        </>
      ),
    },
    {
      title: "Plan",
      key: "plan",
      width: "150px",
      render: (_, record) => {
        const { name, color } = getPlanDetails(record.amount);
        return <Tag color={color}>{name}</Tag>;
      },
    },
    {
      title: "Important Dates",
      key: "dates",
      width: "200px",
      render: (_, record) => (
        <div className="p-0 rounded-sm w-72">
          <p>
            <strong className="text-gray-500 font-semibold">
              Certificate:
            </strong>{" "}
            {formatDate(record.certificateSentOn)}
          </p>
          <p>
            <strong className="text-gray-500 font-semibold">Invoice:</strong>{" "}
            {formatDate(record.invoiceSentOn)}
          </p>
          <p>
            <strong className="text-gray-500 font-semibold">Paid:</strong>{" "}
            {formatDate(record.transactedOn)}
          </p>
        </div>
      ),
    },
  ];

  return (
    <>
      {checkPermission("member", "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex">
            <SlPeople className="mr-1 mt-[6px] text-[15px]" />
            Member List
          </h1>
          <div className="bg-white p-5 rounded-md shadow-md">
            <div className="">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "16px",
                }}
              >
                <Space>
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

                <div>
                  <Space>
                    <button className="btn" onClick={handleDownload}>
                      <DownloadOutlined /> Download
                    </button>
                  </Space>
                </div>
              </div>
              <div className="flex justify-between">
                <div className="flex gap-5 mb-4">
                  <Select
                    placeholder="Residence Status"
                    style={{ width: 150 }}
                    value={filterResidence || undefined}
                    onChange={(value) => {
                      setFilterResidence(value);
                      setPage(1);
                    }}
                    allowClear
                  >
                    <Option value="1">Indian</Option>
                    <Option value="0">NRI</Option>
                  </Select>
                  <Select
                    placeholder="Choose Place"
                    style={{ width: 150 }}
                    value={filterPlace || undefined}
                    onChange={(value) => {
                      setFilterPlace(value);
                      setPage(1);
                    }}
                    allowClear
                  >
                    {places.map((place) => (
                      <Select.Option key={place.placeId} value={place.name}>
                        {place.name}
                      </Select.Option>
                    ))}
                  </Select>

                  <Select
                    placeholder="Payment Status"
                    style={{ width: 150 }}
                    value={filterStatus || undefined}
                    allowClear
                    onChange={(value) => {
                      setFilterStatus(value);
                      setPage(1);
                    }}
                  >
                    <Select.Option value="Paid">Paid</Select.Option>
                    <Select.Option value="Unpaid">Unpaid</Select.Option>
                    <Select.Option value="Trashed">Trashed</Select.Option>
                  </Select>
                </div>
                <div className="flex">
                  <div>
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
                    />
                  </div>
                  <div>
                    <button onClick={clearFilters} className="btn2 ml-2">
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <Table
              columns={columns}
              dataSource={members.map((member) => ({
                ...member,
                key: member.uniqueId,
              }))}
              className="border rounded-md"
              pagination={{
                current: page,
                pageSize: pageSize,
                total: totalRecords,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                showTotal: (total, range) =>
                  `Showing ${range[0]}-${range[1]} of ${total} records`,
                onChange: (newPage, newPageSize) => {
                  setPage(newPage);
                  if (newPageSize !== pageSize) {
                    setPageSize(newPageSize);
                  }
                },
              }}
              rowClassName={(_, index) =>
                index % 2 !== 0 ? "bg-gray-100" : "bg-white"
              }
              bordered={false}
              loading={loading}
            />
          </div>
        </div>
      ) : (
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )}
    </>
  );
};

export default Member;

// import React from "react";
// import { Table, Select, DatePicker, Input, Tag, Space, Button } from "antd";
// import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
// import type { ColumnsType } from "antd/es/table";
// import { usePermissions } from "../../../utils/helpers";
// import Permissiondenied from "../../notFound/Permissiondenied";

// // const { RangePicker } = DatePicker;
// const { Option } = Select;

// const getPlanDetails = (amount: any) => {
//     if (amount.includes("₹500")) return { name: "Satya Anuyayi", color: "green" };
//     if (amount.includes("₹1000")) return { name: "Satya Sahyogi", color: "blue" };
//     if (amount.includes("₹2000")) return { name: "Satya Sahyogi", color: "darkred" };
//     if (amount.includes("₹5000")) return { name: "Vishisht Mitra", color: "orange" };
//     if (amount.includes("₹25000")) return { name: "Ati Vishisht Mitra", color: "red" };
//     return { name: "Unknown", color: "gray" };
// };

// // Sample data
// interface Member {
//     key: number;
//     name: string;
//     mobile: string;
//     email: string;
//     place: string;
//     invoice: string;
//     amount: string;
//     certificateDate: string;
//     invoiceDate: string;
//     paidDate: string;
// }

// const members: Member[] = [
//     {
//         key: 1,
//         name: "Sameer",
//         mobile: "9507638217",
//         email: "syed.sh@bytesbrick.com",
//         place: "Bihar",
//         invoice: "MSI/24-25/0001",
//         amount: "₹500.00",
//         certificateDate: "01 Jan, 1970 05:30AM",
//         invoiceDate: "01 Jan, 1970 05:30AM",
//         paidDate: "03 Aug, 2024 05:31PM",
//     },
//     {
//         key: 2,
//         name: "Harjeet Singh Randhawa",
//         mobile: "0017172446",
//         email: "Swtl1992@gmail.com",
//         place: "USA",
//         invoice: "MSI/21-22/0023",
//         amount: "₹25000.00",
//         certificateDate: "12 Dec, 2021 08:55PM",
//         invoiceDate: "12 Dec, 2021 08:55PM",
//         paidDate: "12 Dec, 2021 08:50PM",
//     },
//     {
//         key: 3,
//         name: "Jagrut Bhatt",
//         mobile: "9427202721",
//         email: "realtechsynergy@gmail.com",
//         place: "Gujarat",
//         invoice: "MSI/21-22/1060",
//         amount: "₹1000.00",
//         certificateDate: "12 Dec, 2021 02:45PM",
//         invoiceDate: "12 Dec, 2021 02:45PM",
//         paidDate: "12 Dec, 2021 02:40PM",
//     },
// ];

// const columns: ColumnsType<Member> = [
//     {
//         title: "#",
//         dataIndex: "key",
//         key: "key",
//         width: "7%",
//     },
//     {
//         // title: "name",
//         title: (
//             <div>
//                 <span className="font-bold">Name</span>
//                 <br />
//                 <small>Mobile | Email | Place</small>
//             </div>
//         ),
//         dataIndex: "name",
//         key: "name",
//         render: (text, record) => (
//             <div>
//                 <strong>{text}</strong>
//                 <br />
//                 <small>{record.mobile} | {record.email} | {record.place}</small>
//                 <br />
//                 <Tag color="red">In the mailing list</Tag>
//             </div>
//         ),
//     },
//     {
//         // title: "Invoice #",
//         title: (
//             <div>
//                 <span className="font-bold">Invoice #</span>
//                 <br />
//                 <small>Amount Breakup</small>
//             </div>
//         ),
//         dataIndex: "invoice",
//         key: "invoice",
//         render: (text, record) => (
//             <>
//                 <strong>{text}</strong>
//                 <br />
//                 {record.amount}
//             </>
//         ),
//     },

//     {
//         // title: "Plan",
//         title: (
//             <div>
//                 <span className="font-bold">Plan</span>
//             </div>
//         ),
//         key: "plan",
//         render: (_, record) => {
//             const { name, color } = getPlanDetails(record.amount);
//             return <Tag color={color}>{name}</Tag>;
//         },
//     },
//     {
//         // title: "Important Dates",
//         title: (
//             <div>
//                 <span className="font-bold">Important Dates</span>
//             </div>
//         ),
//         key: "dates",
//         render: (_, record) => (
//             <div className="p-0 rounded-sm w-72">
//                 <p><strong>Certificate:</strong> {record.certificateDate}</p>
//                 <p><strong>Invoice:</strong> {record.invoiceDate}</p>
//                 <p><strong>Paid:</strong> {record.paidDate}</p>
//             </div>
//         )
//     },
// ];

// const Member: React.FC = () => {
//     const { checkPermission } = usePermissions();
//     return (
//         <>
//          {checkPermission(1000118, "aView") ? (
//         <div className="bg-gray-100">
//             <h1 className="text-lg font-bold mb-4">Membership List</h1>
//         <div className=" bg-white p-5 rounded-md shadow-md">
//             <div className="mb-4">
//             <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
//                 <Space>
//                     <Input
//                         placeholder="Search here"
//                         prefix={<SearchOutlined />}
//                         className="w-[250px]  hover:border-red-600 font-semibold"
//                     //   onChange={(e) => handleSearch(e.target.value)}
//                     />
//                 </Space>

//                 <div>
//                     <Space>
//                         <button className='btn'>
//                             <DownloadOutlined />  Download
//                         </button>
//                     </Space>
//                 </div>

//             </div>
//             <div className="flex justify-between">
//             <div className="flex gap-5 mb-4">
//                 <Select placeholder="All" style={{ width: 150 }}>
//                     <Option value="all">All</Option>
//                     <Option value="all">Indian</Option>
//                     <Option value="all">NRI</Option>
//                 </Select>
//                 <Select placeholder="Choose Place" style={{ width: 150}}>
//                     <Option value="bihar">Bihar</Option>
//                     <Option value="gujarat">Gujarat</Option>
//                     <Option value="usa">USA</Option>
//                 </Select>
//                 <Select placeholder="All Status" style={{ width: 150}}>
//                     <Option value="active">All Status</Option>
//                     <Option value="inactive">Paid</Option>
//                     <Option value="inactive">Unpaid</Option>
//                     <Option value="inactive">Trashed</Option>
//                 </Select>
//                 </div>
//                 <div className="flex">
//                     <div>
//                    <DatePicker.RangePicker
//                               className=" hover:border-red-600 w-60 mb-3"
//                             //   value={dateRange}
//                               format="DD/MM/YYYY"
//                               // onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs])}
//                             //   onChange={handleDateChange}
//                             />
//                             </div>
//                 <Button className="">Clear</Button>
//                 </div>
//                 </div>
//             </div>

//             {/* Table */}
//             <Table columns={columns} dataSource={members} pagination={{ pageSize: 5 }} className="border rounded-md " />
//         </div>
//         </div>
//           ) :  (
//                 // <p>You do not have permission to view this page.</p>
//                 <div className="h-full flex justify-center items-center">
//                 <Permissiondenied/>
//                 </div>
//               )}
//               </>
//     );
// };

// export default Member;
