import React, { useState, useEffect } from "react";
import { Table, Input, Space, message, DatePicker, Modal } from "antd";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import * as XLSX from "xlsx";
import dayjs from "dayjs";
import { createQueryString } from "../../../utils/helpers";
import Permissiondenied from "../../notFound/Permissiondenied";
import { AiOutlineGift } from "react-icons/ai";

interface ContributorData {
  key: string;
  id: string;
  name: string;
  nameInNative?: string;
  storiesCount: number;
  rate: number;
  amount: number;
  accountNumber?: string;
  ifsc?: string;
  beneficiary?: string;
  bankBranch?: string;
  bankName?: string;
  writerName?: string;
  branchName: string;
  storyCount: number;
  writerNameLng?: string;
}

interface SummaryItem {
  paymentMode?: string;
  transactionId?: string;
  paymentDate?: string;
}

const Index: React.FC = () => {
  const [dataa, setData] = useState<ContributorData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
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
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  // const [includeVolunteer, setIncludeVolunteer] = useState<boolean>(false);
  // const [dateFrom, setDateFrom] = useQueryState(
  //   "dateFrom",
  //   parseAsString.withDefault("2025-01-01")
  // );
  // const [dateTo, setDateTo] = useQueryState(
  //   "dateTo",
  //   parseAsString.withDefault("2025-12-31")
  // );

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

  const showDownloadConfirmation = () => {
    setIsModalVisible(true);
  };

  const handleConfirmDownload = async () => {
    setIsModalVisible(false);
    handleDownload();
    // Your existing download logic goes here
    // ...
  };

  const formattedDateFrom = dateRange[0]
    ? dateRange[0].format("DD-MM-YYYY")
    : "01-03-2025";
  const formattedDateTo = dateRange[1]
    ? dateRange[1].format("DD-MM-YYYY")
    : dayjs().format("DD-MM-YYYY");

  // Handle Enter key press for search
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  useEffect(() => {
    fetchContributors();
  }, [searchText, page, pageSize, dateFrom, dateTo]);

  const fetchContributors = async () => {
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
      startDate: formattedStartDate, // Changed from unix timestamp to DD-MM-YYYY
      endDate: formattedEndDate, // Changed from unix timestamp to DD-MM-YYYY
      // orderBy: "asc",
    });

    try {
      const response = await featuredFetch<ApiResult<{
        paginationInfo: any;
        data: ContributorData[];
      }> | null>({
        input: `contributor/list?${query}&reportType=summary`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response) {
        const formattedData = response.payload.data.map((item: any) => ({
          key: String(item.ID), // Unique identifier instead of index
          name: item.Beneficiary || "N/A",
          writerNameLng: item["Writer Name (Hindi)"] || "",
          writerName: item["Writer Name"] || "",
          storyCount: item["Story Count"] || 0,
          rate: item["Rate"] || 0,
          amount: Number(item["Amount"]) || 0,
          accountNumber: item["Account Number"] || null,
          ifsc: item.IFSC || null,
          branchName: item["Branch Name"] || null,
          bankName: item["Bank Name"] || null,
        }));

        setData(formattedData);
        setTotalRecords(response.payload.paginationInfo?.total || 0);
      }
    } catch (error) {
      console.error("Error fetching contributors:", error);
    }
    setLoading(false);
  };

  // const handleDownload = async () => {
  //     try {
  //         const response: any = await featuredFetch({
  //             input: 'contributor/list/download',
  //             init: {
  //                 method: 'POST',
  //                 headers: {
  //                     Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
  //                     'Content-Type': 'application/json',
  //                 },
  //             },
  //         });

  //         if (!response || response.status !== 1 || !response.payload) {
  //             message.error('Invalid response from the server.');
  //             return;
  //         }

  //         const { summary = [], detail = [], dateFrom = '', dateTo = '' } = response.payload;

  //         if (summary.length === 0 && detail.length === 0) {
  //             message.warning('No data available to download.');
  //             return;
  //         }

  //         const updatedDetails = summary.map((item:SummaryItem) => ({
  //             ...item,
  //             "Payment Mode": item.paymentMode || '',
  //             "Cheque/Transaction ID": item.transactionId || '',
  //             "Payment Date (DD/MM/YYYY)": item.paymentDate
  //                 ? new Date(item.paymentDate).toLocaleDateString('en-GB')
  //                 : '',
  //         }));

  //         // Create a new workbook
  //         const workbook = XLSX.utils.book_new();

  //         // // Create an empty sheet
  //         // let sheet = XLSX.utils.aoa_to_sheet([
  //         //     ['Date From:', dateFrom],
  //         //     ['Date To:', dateTo],
  //         //     [], // Empty row for spacing
  //         // ]);

  //         // // Convert JSON data to worksheet and append it
  //         // let dataSheet = XLSX.utils.json_to_sheet(updatedDetails);
  //         // XLSX.utils.sheet_add_json(dataSheet, updatedDetails, { origin: 3 });

  //         // // Merge the date fields and table data
  //         // Object.assign(sheet, dataSheet);

  //         let sheet = XLSX.utils.aoa_to_sheet([
  //             ['Date From:', dateFrom],
  //             ['Date To:', dateTo],
  //             [], // Empty row for spacing
  //         ]);

  //         // Convert JSON data to worksheet and append it
  //         let dataSheet = XLSX.utils.json_to_sheet(updatedDetails, { origin: 3 });

  //         // Merge the date fields and table data
  //         Object.assign(sheet, dataSheet);

  //         // Apply bold formatting to the header row
  //         const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1');
  //         for (let col = range.s.c; col <= range.e.c; col++) {
  //             const cellAddress = XLSX.utils.encode_cell({ r: 3, c: col }); // Header row is now at index 3
  //             if (!sheet[cellAddress]) continue;
  //             sheet[cellAddress].s = {
  //                 font: { bold: true },
  //                 alignment: { horizontal: 'center' },
  //             };
  //         }

  //         XLSX.utils.book_append_sheet(workbook, sheet, 'Contribution Summary');

  //         if (detail.length > 0) {
  //             let detailSheet = XLSX.utils.json_to_sheet(detail);
  //             XLSX.utils.book_append_sheet(workbook, detailSheet, 'Contribution Detail');
  //         }

  //         // Write the workbook and trigger download
  //         const excelBuffer = XLSX.write(workbook, {
  //             bookType: 'xlsx',
  //             type: 'array',
  //         });

  //         const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

  //         // Create and trigger the download link
  //         const url = window.URL.createObjectURL(blob);
  //         const link = document.createElement('a');
  //         link.href = url;
  //         link.setAttribute('download', 'Contribution_Report.xlsx');
  //         document.body.appendChild(link);
  //         link.click();
  //         document.body.removeChild(link);

  //         message.success('Contribution Report downloaded successfully.');
  //     } catch (error) {
  //         console.error('Error downloading the report:', error);
  //         message.error('Failed to download the report. Please try again.');
  //     }
  // };

  const handleDownload = async () => {
    try {
      const response: any = await featuredFetch({
        input: "contributor/list/download",
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
            "Content-Type": "application/json",
          },
        },
      });

      if (!response || response.status !== 1 || !response.payload) {
        message.error("Invalid response from the server.");
        return;
      }

      const {
        summary = [],
        detail = [],
        dateFrom = "",
        dateTo = "",
      } = response.payload;

      if (summary.length === 0 && detail.length === 0) {
        message.warning("No data available to download.");
        return;
      }

      const updatedDetails = summary.map((item: SummaryItem) => ({
        ...item,
        "Payment Mode": item.paymentMode || "",
        "Cheque/Transaction ID": item.transactionId || "",
        "Payment Date (DD/MM/YYYY)": item.paymentDate
          ? new Date(item.paymentDate).toLocaleDateString("en-GB")
          : "",
      }));

      // Append date information at the bottom
      updatedDetails.push(
        {}, // Empty row for spacing
        { "Payment Mode": `Date From: ${dateFrom}` },
        { "Payment Mode": `Date To: ${dateTo}` }
      );

      // Create a new workbook
      const workbook = XLSX.utils.book_new();

      // Convert JSON data to worksheet
      let dataSheet = XLSX.utils.json_to_sheet(updatedDetails);

      XLSX.utils.book_append_sheet(workbook, dataSheet, "Contribution Summary");

      if (detail.length > 0) {
        let detailSheet = XLSX.utils.json_to_sheet(detail);
        XLSX.utils.book_append_sheet(
          workbook,
          detailSheet,
          "Contribution Detail"
        );
      }

      // Write the workbook and trigger download
      const excelBuffer = XLSX.write(workbook, {
        bookType: "xlsx",
        type: "array",
      });

      const blob = new Blob([excelBuffer], {
        type: "application/octet-stream",
      });

      // Create and trigger the download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "Contribution_Report.xlsx");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      message.success("Contribution Report downloaded successfully.");
    } catch (error) {
      console.error("Error downloading the report:", error);
      message.error("Failed to download the report. Please try again.");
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
      title: "Name / Bank Details",
      dataIndex: "name",
      width: "440px",
      render: (_text, record) => (
        <div>
          <div>
            <span style={{ fontWeight: "bold" }}>{record.id}</span>
          </div>
          <div style={{ color: "#666", fontSize: "16px" }}>
            <span>{record.writerNameLng}</span> <br />{" "}
            <span className="text-sm text-gray-500">{record.writerName}</span>
          </div>

          {/* Conditionally render Bank Details only if at least one bank-related field exists */}
          {(record.accountNumber ||
            record.ifsc ||
            record.bankBranch ||
            record.bankName) && (
            <>
              <div
                style={{ color: "#666", fontSize: "12px", fontWeight: "bold" }}
              >
                Bank Details
              </div>
              <div style={{ color: "#666", fontSize: "12px" }}>
                {record.name} | {record.accountNumber} | {record.ifsc}
              </div>
              <div style={{ color: "#666", fontSize: "12px" }}>
                {record.branchName} | {record.bankName}
              </div>
            </>
          )}
        </div>
      ),
    },
    {
      title: "No. Of Stories",
      dataIndex: "storyCount",
      align: "center",
    },
    {
      title: "Rate (₹)",
      dataIndex: "rate",
      align: "center",
      render: (value) => `₹ ${value}`,
    },
    {
      title: "Amount (₹)",
      dataIndex: "amount",
      align: "center",
      render: (value) => `₹ ${value}`,
    },
  ];

  return (
    <div>
      {checkPermission(1000086, "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex">
            <AiOutlineGift className="mr-1 mt-[6px] text-[16px]" />
            Contributors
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
                    />
                  </Space>
                </div>
                <Space>
                  {/* <button className="btn" onClick={handleDownload}>
              <DownloadOutlined /> Download Contribution Report
            </button> */}
                  <button className="btn" onClick={showDownloadConfirmation}>
                    <DownloadOutlined /> Download Contribution Report
                  </button>
                </Space>
              </div>
              {/* <div className="flex justify-end">
        <DatePicker.RangePicker
          className=" hover:border-red-600 w-60 mb-3"
          value={dateRange}
          format="DD/MM/YYYY"
          // onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs])}
          onChange={handleDateChange}
        />
        </div> */}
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
              loading={loading}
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
      <Modal
        title="Download Confirmation"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        closable={true}
        closeIcon={<span className="text-gray-400 text-xl">&times;</span>}
        className="custom-modal"
        width={460}
        style={{ top: 20 }}
      >
        <div className="py-3">
          <p className="text-lg mb-1">
            Date Range: {formattedDateFrom} To {formattedDateTo}
          </p>
          <div className="mb-4">
            <label className="flex items-center cursor-pointer">
              {/* <input 
          type="checkbox" 
          checked={includeVolunteer} 
          onChange={e => setIncludeVolunteer(e.target.checked)}
          className="mr-2"
        /> */}
              <span>Include Volunteer:</span>
            </label>
          </div>

          <p className="text-lg my-3">
            Are you sure you want to download{" "}
            <span className="font-medium">Contribution Report</span> based on
            above criteria?
          </p>

          <div className="flex justify-end gap-3 mt-0">
            <button onClick={handleConfirmDownload} className="btn">
              Confirm
            </button>
            <button onClick={() => setIsModalVisible(false)} className="btn2">
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Index;
