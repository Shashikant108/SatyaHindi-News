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
// import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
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
      startDate: formattedStartDate,
      endDate: formattedEndDate,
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

    if (response.status === 1 && response.payload?.length > 0) {
      const data = response.payload;
      console.log("data",data)
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Member Report");

      // Define columns
      worksheet.columns = [
        { header: "S.No", key: "sNo", width: 5, alignment: { horizontal: "center" } },
        { header: "Member Name", key: "name", width: 20 },
        { header: "Mobile", key: "mobile", width: 15 },
        { header: "Email", key: "email", width: 30 },
        { header: "Place", key: "place", width: 20 },
        { header: "City", key: "city", width: 20 },
        { header: "PinCode", key: "pinCode", width: 10 },
        { header: "Address", key: "address", width: 30 },
        { header: "Amount", key: "amount", width: 15 },
        { header: "SGST", key: "sgst", width: 10 },
        { header: "SGST Amount", key: "sgstAmt", width: 15 },
        { header: "CGST", key: "cgst", width: 10 },
        { header: "CGST Amount", key: "cgstAmt", width: 15 },
        { header: "IGST", key: "igst", width: 10 },
        { header: "IGST Amount", key: "igstAmt", width: 15 },
        { header: "Taxable Amount", key: "taxableAmt", width: 15 },
        { header: "Created On", key: "createdOn", width: 20 },
        { header: "PG Name", key: "pgName", width: 20 },
        { header: "PG OrderId", key: "pgOrderId", width: 20 },
        { header: "Transaction Id", key: "transactionId", width: 20 },
        { header: "Transaction Date", key: "transactedOn", width: 20 },
        { header: "InvoiceNo", key: "invoiceNo", width: 20 },
        { header: "Invoice Sent Date", key: "invoiceSentOn", width: 20 },
        { header: "Certificate Sent Date", key: "certificateSentOn", width: 20 },
        { header: "Email Failed", key: "isEmailFailed", width: 15 },
      ];

      // Style header row
      const headerRow = worksheet.getRow(1);
      headerRow.eachCell((cell) => {
        cell.font = { bold: true };
      });

      // Add data rows
      data.forEach((item: any, index: number) => {
        const row = worksheet.addRow({
          sNo: index + 1,
          name: item.fullName || "-",
          mobile: item.mobile || "-",
          email: item.email || "-",
          place: item.place || "-",
          city: item.city || "-",
          pinCode: item.pinCode || "-",
          address: item.address || "-",
          amount: item.amount || 0,
          sgst: item.sgst || 0,
          sgstAmt: item.sgstAmt || 0,
          cgst: item.cgst || 0,
          cgstAmt: item.cgstAmt || 0,
          igst: item.igst || 0,
          igstAmt: item.igstAmt || 0,
          taxableAmt: item.taxableAmt || 0,
          createdOn: item.createdOn ? new Date(item.createdOn).toLocaleString() : "-",
          pgName: item.pgName || "-",
          pgOrderId: item.pgOrderId || "-",
          transactionId: item.transactionId || "-",
          transactedOn: item.transactedOn ? new Date(item.transactedOn).toLocaleString() : "-",
          invoiceNo: item.invoiceNo || "-",
          invoiceSentOn: item.invoiceSentOn ? new Date(item.invoiceSentOn).toLocaleString() : "-",
          certificateSentOn: item.certificateSentOn ? new Date(item.certificateSentOn).toLocaleString() : "-",
          isEmailFailed: item.isEmailFailed ? "Yes" : "No",
        });

        // Center-align numeric and ID columns
        const centerCols = ["sNo", "amount", "sgst", "sgstAmt", "cgst", "cgstAmt", "igst", "igstAmt", "taxableAmt"];
        centerCols.forEach(col => {
          const cell = row.getCell(col);
          cell.alignment = { horizontal: "center" };
        });
      });

      // Generate and download the file
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Member_Report.xlsx");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } else {
      message.warning("No data available to download");
    }
  } catch (error) {
    console.error("Download failed:", error);
    message.error("Failed to download the report. Please try again.");
  }
};

//   const handleDownload = async () => {
//     try {
//       // Format dates in DD-MM-YYYY format for API
//       const formattedStartDate = dateRange[0]
//         ? dateRange[0].format("DD-MM-YYYY")
//         : undefined;

//       const formattedEndDate = dateRange[1]
//         ? dateRange[1].format("DD-MM-YYYY")
//         : undefined;

//       const query = createQueryString({
//         page: page,
//         recPerPage: pageSize,
//         searchKey: searchText,
//         nationality: filterResidence,
//         place: filterPlace,
//         status: filterStatus,
//         startDate: formattedStartDate, // Changed from unix timestamp to DD-MM-YYYY
//         endDate: formattedEndDate, // Changed from unix timestamp to DD-MM-YYYY
//       });

//       const response: any = await featuredFetch({
//         input: `members/download/list?${query}`,
//         init: {
//           method: "GET",
//           headers: {
//             source: "web-admin",
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
//           },
//         },
//       });
// if(response.status===1){
//       const data = response.payload || [];
//       if (data.length === 0) {
//         message.warning("No data available to download.");
//         return;
//       }

//       const worksheet = XLSX.utils.json_to_sheet(data);
//       const workbook = XLSX.utils.book_new();
//       XLSX.utils.book_append_sheet(workbook, worksheet, "Member Report");

//       const excelBuffer = XLSX.write(workbook, {
//         bookType: "xlsx",
//         type: "array",
//       });
//       const blob = new Blob([excelBuffer], {
//         type: "application/octet-stream",
//       });

//       const url = window.URL.createObjectURL(blob);
//       const link = document.createElement("a");
//       link.href = url;
//       link.setAttribute("download", "Member_report.xlsx");
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//       message.success("Report downloaded successfully.");
//     }
//     else{
//       message.warning("No data available to download");
//     }
//     } catch (error) {
//       message.warning("No data available to download");
//       // message.error("Failed to download the report. Please try again.");
//     }
//   };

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
