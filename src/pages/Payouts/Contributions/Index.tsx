import React, { useState, useEffect } from "react";
import { Table, Input, Space, message, DatePicker, Modal } from "antd";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
// import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import dayjs from "dayjs";
import { createQueryString, usePermissions } from "../../../utils/helpers";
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

// interface SummaryItem {
//   paymentMode?: string;
//   transactionId?: string;
//   paymentDate?: string;
// }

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
  const { checkPermission } = usePermissions();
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

  const formattedDateFrom = dateRange[0]
    ? dateRange[0].format("DD-MM-YYYY")
    : "01-03-2025";
  const formattedDateTo = dateRange[1]
    ? dateRange[1].format("DD-MM-YYYY")
    : dayjs().format("DD-MM-YYYY");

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
  };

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
      startDate: formattedStartDate,
      endDate: formattedEndDate,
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
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
    setLoading(false);
  };

  // const handleDownload = async () => {
  //   try {

  //     const startDate = formattedDateFrom;
  //     const endDate = formattedDateTo;

  //     const response: any = await featuredFetch({
  //       input: "contributor/list/download",
  //       init: {
  //         method: "POST",
  //         headers: {
  //           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify({
  //           startDate,
  //           endDate,
  //         }),
  //       },
  //     });

  //     console.log('df',response);

  //     if (!response || response.status !== 1 || !response.payload) {
  //       message.error("Invalid response from the server.");
  //       return;
  //     }

  //     const { summary = [], detail = [] } = response.payload;

  //     if (summary.length === 0 && detail.length === 0) {
  //       message.warning("No data available to download.");
  //       return;
  //     }

  //     // const headerRows = [["Date From", startDate.format("DD/MM/YYYY")], ["Date To", endDate], []];
  //     const headerRows = [
  //       ["Date From", dayjs(startDate).format("DD/MM/YYYY")],
  //       ["Date To", dayjs(endDate).format("DD/MM/YYYY")],
  //     ];

  //     const workbook = XLSX.utils.book_new();

  //     const updatedDetails = summary.map((item: SummaryItem) => ({
  //       ...item,
  //       "Payment Mode": item.paymentMode || "",
  //       "Cheque/Transaction ID": item.transactionId || "",
  //       "Payment Date (DD/MM/YYYY)": item.paymentDate
  //         ? new Date(item.paymentDate).toLocaleDateString("en-GB")
  //         : "",
  //     }));

  //     // Compute grand total
  //     const totalAmount = summary.reduce(
  //       (acc: number, item: any) => acc + (item.amount || 0),
  //       0
  //     );
  //     const totalPaid = summary.reduce(
  //       (acc: number, item: any) => acc + (item.paidAmount || 0),
  //       0
  //     );

  //     // Grand total row
  //     const grandTotalRow = ["GRAND TOTAL", "", "", "", "", "", "", totalAmount, "0", totalPaid,"0","0","0","0",];

  //     // Create worksheet
  //     const worksheet = XLSX.utils.aoa_to_sheet(headerRows);

  //     // Add summary data
  //     XLSX.utils.sheet_add_json(worksheet, updatedDetails, {
  //       origin: headerRows.length,
  //       skipHeader: false,
  //     });

  //     // Add grand total row at the end
  //     const summaryEndRow = headerRows.length + summary.length;
  //     XLSX.utils.sheet_add_aoa(worksheet, [grandTotalRow], {
  //       origin: summaryEndRow + 1,
  //     });

  //     XLSX.utils.book_append_sheet(workbook, worksheet, "Contribution Summary");

  //     // Add detail sheet if exists
  //     if (detail.length > 0) {
  //       let detailSheet = XLSX.utils.json_to_sheet(detail);
  //       XLSX.utils.book_append_sheet(workbook, detailSheet, "Contribution Detail");
  //     }

  //     // Write workbook and trigger download
  //     const excelBuffer = XLSX.write(workbook, {
  //       bookType: "xlsx",
  //       type: "array",
  //     });

  //     const blob = new Blob([excelBuffer], {
  //       type: "application/octet-stream",
  //     });

  //     const url = window.URL.createObjectURL(blob);
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.setAttribute("download", "Contribution_Report.xlsx");
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);

  //     message.success("Contribution Report downloaded successfully.");
  //   }
  //  catch (error: any) {
  //     error
  //       ?.split(",")
  //       .map((e: string) => e.trim())
  //       .forEach((err: string) => message.error(err,2));
  //   }
  // };

  const handleDownload = async () => {
    try {
      // const startDate = formattedDateFrom;
      // const endDate = formattedDateTo;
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
      startDate: formattedStartDate,
      endDate: formattedEndDate,
      // orderBy: "asc",
    });

      const response: any = await featuredFetch({
        input: `contributor/list/download?${query}`,
        init: {
          method: "POST",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            // startDate,
            // endDate,
          }),
        },
      });

      if (!response || response.status !== 1 || !response.payload) {
        message.error("Invalid response from the server.");
        return;
      }

      const { summary = [], detail = [] } = response.payload;

      if (summary.length === 0 && detail.length === 0) {
        message.warning("No data available to download.");
        return;
      }

      // Create workbook
      const workbook = new ExcelJS.Workbook();

      // ==================== SUMMARY SHEET ====================
      const summaryWorksheet = workbook.addWorksheet("Summary Report");

      // Set summary worksheet columns
      summaryWorksheet.columns = [
        {
          header: "ID",
          key: "id",
          width: 15,
          alignment: { horizontal: "center" },
        },
        { header: "Writer Name", key: "writerName", width: 20 },
        { header: "Writer Name (Hindi)", key: "writerNameHindi", width: 20 },
        {
          header: "Story Count",
          key: "storyCount",
          width: 12,
          alignment: { horizontal: "center" },
        },
        {
          header: "Rate",
          key: "rate",
          width: 10,
          alignment: { horizontal: "center" },
        },
        {
          header: "Unit",
          key: "unit",
          width: 10,
          alignment: { horizontal: "center" },
        },
        { header: "Unit Name", key: "unitName", width: 15 },
        {
          header: "YTD Amount",
          key: "ytdAmount",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "YTD TDS Dues",
          key: "ytdTdsDues",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "YTD TDS Deducted",
          key: "ytdTdsDeducted",
          width: 18,
          alignment: { horizontal: "center" },
        },
        {
          header: "Amount",
          key: "amount",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "TDS",
          key: "tds",
          width: 10,
          alignment: { horizontal: "center" },
        },
        {
          header: "Payable Amount",
          key: "payable",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "Paid Amount",
          key: "paid",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "Beneficiary",
          key: "beneficiary",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "Account Number",
          key: "account",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "IFSC",
          key: "ifsc",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "Branch Name",
          key: "branchname",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "Bank Name",
          key: "bankname",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "PAN",
          key: "pan",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "Payment Mode",
          key: "paymentmode",
          width: 15,
          alignment: { horizontal: "center" },
        },
        {
          header: "Cheque/transaction ID",
          key: "cheque",
          width: 20,
          alignment: { horizontal: "center" },
        },
        {
          header: "Payment Date(DD/MM/YYYY)",
          key: "paymentdate",
          width: 30,
          alignment: { horizontal: "center" },
        },
      ];

      // Style summary header row
      const summaryHeaderRow = summaryWorksheet.getRow(1);
      summaryHeaderRow.eachCell((cell) => {
        cell.font = { bold: true };
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFD9D9D9" },
        };
      });

      // Calculate totals
      let totalStoryCount = 0;
      let totalAmount = 0;
      let totalTDS = 0;
      let totalPayable = 0;
      let totalPaid = 0;

      // Add summary data rows
      summary.forEach((item: any) => {
        const row = summaryWorksheet.addRow({
          id: item.ID || "",
          writerName: item["Writer Name"] || "",
          writerNameHindi: item["Writer Name (Hindi)"] || "",
          storyCount: item["Story Count"] || 0,
          rate: item.Rate || 0,
          unit: item.Unit || "",
          unitName: item["Unit Name"] || "",
          ytdAmount: item["YTD Amount"] || 0,
          ytdTdsDues: item["YTD TDS Dues"] || 0,
          ytdTdsDeducted: item["YTD TDS Deducted"] || 0,
          amount: item.Amount || 0,
          tds: item.TDS || 0,
          payable: item["Payable Amount"] || 0,
          paid: item["Paid Amount"] || 0,
          beneficiary: item.Beneficiary || "",
          account: item["Account Number"] || "",
          ifsc: item.IFSC || "",
          branchname: item["Branch Name"] || "",
          bankname: item["Bank Name"] || "",
          pan: item.PAN || "",
          paymentmode: item["Payment Mode"] || "",
          cheque: item["Cheque/transaction ID"] || "",
          paymentdate: item["Payment Date"] || "",
        });

        // Accumulate totals
        totalStoryCount += Number(item["Story Count"]) || 0;
        totalAmount += Number(item.Amount) || 0;
        totalTDS += Number(item.TDS) || 0;
        totalPayable += Number(item["Payable Amount"]) || 0;
        totalPaid += Number(item["Paid Amount"]) || 0;

        const centerAlignedCols = [
          "storyCount",
          "unitName",
          "unit",
          "payable",
          "paid",
          "beneficiary",
          "account",
          "pan",
          "bankname",
          "ytdAmount",
          "ytdTdsDues",
          "ytdTdsDeducted",
          "amount",
          "tds",
          "paid",
          "id",
          "rate",
        ];
        centerAlignedCols.forEach((col) => {
          const cell = row.getCell(col);
          cell.alignment = { horizontal: "center" };
          cell.alignment = { horizontal: "center" };
        });
      });

      // Add grand total row
      const grandTotalRow = summaryWorksheet.addRow([
        "GRAND TOTAL",
        "",
        "",
        totalStoryCount,
        "",
        "",
        "",
        "",
        "",
        "",
        totalAmount,
        totalTDS,
        totalPayable,
        totalPaid,
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      // Style grand total row
      grandTotalRow.eachCell((cell, colNumber) => {
        cell.font = { bold: true };
        // cell.fill = {
        //   type: "pattern",
        //   pattern: "solid",
        //   fgColor: { argb: "FFF2F2F2" },
        // };

        // Center-align numeric columns (4, 11-14)
        if ([4, 11, 12, 13, 14].includes(colNumber)) {
          cell.alignment = {
            horizontal: "center",
            vertical: "middle",
          };
        }

        // Format numeric cells
        if ([11, 12, 13, 14].includes(colNumber)) {
          cell.numFmt = "#,##0.00";
        }
      });

      // Special center alignment for story count (column 4)
      grandTotalRow.getCell(4).alignment = {
        horizontal: "center",
        vertical: "middle",
      };

      // Format numeric cells in grand total row
      [
        summaryWorksheet.getColumn("amount"),
        summaryWorksheet.getColumn("tds"),
        summaryWorksheet.getColumn("payable"),
        summaryWorksheet.getColumn("paid"),
      ].forEach((col) => {
        if (col.key) {
          // Add type guard to ensure key exists
          const cell = grandTotalRow.getCell(col.key);
          cell.numFmt = "#,##0.00";
        }
      });

      // Add date information at the top of summary sheet
      // summaryWorksheet.insertRow(1, ["Date From", dayjs(startDate).format("DD/MM/YYYY")]);
      // summaryWorksheet.insertRow(2, ["Date To", dayjs(endDate).format("DD/MM/YYYY")]);
      // summaryWorksheet.insertRow(3, []);

      // Add date information at the top
      const dateFromRow = summaryWorksheet.insertRow(1, [
        "Date From",
        dateRange[0] ? dateRange[0].format("DD/MM/YYYY") : "",
      ]);
      const dateToRow = summaryWorksheet.insertRow(2, [
        "Date To",
        dateRange[1] ? dateRange[1].format("DD/MM/YYYY") : "",
      ]);
      summaryWorksheet.insertRow(3, []);

      // Style only the "Date From" and "Date To" labels (column A) to be bold
      dateFromRow.getCell(1).font = { bold: true };
      dateToRow.getCell(1).font = { bold: true };

      // Align the merged content
      dateFromRow.getCell(1).alignment = { horizontal: "left" };
      dateToRow.getCell(1).alignment = { horizontal: "left" };

      // ==================== DETAIL SHEET ====================
      if (detail.length > 0) {
        const detailWorksheet = workbook.addWorksheet("Detail Report");

        // Set detail worksheet columns
        detailWorksheet.columns = [
          {
            header: "ID",
            key: "id",
            width: 10,
            alignment: { horizontal: "center" },
          },
          { header: "Writer Name", key: "writerName", width: 20 },
          { header: "Writer Name (Hindi)", key: "writerNameHindi", width: 20 },
          {
            header: "Contributor Type",
            key: "contributorType",
            width: 20,
            alignment: { horizontal: "center" },
          },
          {
            header: "Date",
            key: "date",
            width: 12,
            alignment: { horizontal: "center" },
          },
          { header: "Story Title", key: "storyTitle", width: 40 },
          {
            header: "Amount",
            key: "amount",
            width: 15,
            alignment: { horizontal: "center" },
          },
        ];

        // Style detail header row
        const detailHeaderRow = detailWorksheet.getRow(1);
        detailHeaderRow.eachCell((cell) => {
          cell.font = { bold: true };
          // cell.fill = {
          //   type: "pattern",
          //   pattern: "solid",
          //   fgColor: { argb: "FFD9D9D9" },
          // };
        });

        // Add detail data rows
        detail.forEach((item: any) => {
          const row = detailWorksheet.addRow({
            id: item.ID || "",
            writerName: item["Writer Name"] || "",
            writerNameHindi: item["Writer Name (Hindi)"] || "",
            contributorType: item["Contributor Type"] || "",
            date: item.Date || "",
            storyTitle: item.Story || "",
            amount: item.Amount || 0,
          });

          const centerAlignedCols = ["amount", "id"];
          centerAlignedCols.forEach((col) => {
            const cell = row.getCell(col);
            cell.alignment = { horizontal: "center" };
            cell.alignment = { horizontal: "center" };
          });

          // Format numeric cells
          const cell = row.getCell("amount");
          cell.numFmt = "#,##0.00";
        });

        // Add total for detail sheet
        // const detailTotalAmount = detail.reduce((sum, item) => sum + (Number(item.Amount) || 0), 0);
        // const detailTotalRow = detailWorksheet.addRow([
        //   "",
        //   "",
        //   "",
        //   "",
        //   "",
        //   "TOTAL",
        //   detailTotalAmount
        // ]);

        // Style detail total row
        // detailTotalRow.eachCell((cell) => {
        //   if (cell.value) {
        //     cell.font = { bold: true };
        //     cell.fill = {
        //       type: 'pattern',
        //       pattern: 'solid',
        //       fgColor: { argb: 'FFF2F2F2' }
        //     };
        //   }
        // });
      }

      // Generate Excel file
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      // Trigger download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `Contributor_Report_${dayjs().format("YYYYMMDD_HHmmss")}.xlsx`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      message.success("Report downloaded successfully.");
    } catch (error: any) {
      if (typeof error === "string") {
        error
          .split(",")
          .map((e: string) => e.trim())
          .forEach((err: string) => message.error(err, 2));
      } else {
        message.error("Failed to download report");
      }
    }
  };

  // const handleDownload = async () => {
  //   try {
  //     const startDate = formattedDateFrom;
  //     const endDate = formattedDateTo;

  //     const response: any = await featuredFetch({
  //       input: "contributor/list/download",
  //       init: {
  //         method: "POST",
  //         headers: {
  //           Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify({ startDate, endDate }),
  //       },
  //     });

  //     if (!response || response.status !== 1 || !response.payload) {
  //       message.error("Invalid response from the server.");
  //       return;
  //     }

  //     const { summary = [], detail = [] } = response.payload;

  //     if (summary.length === 0 && detail.length === 0) {
  //       message.warning("No data available to download.");
  //       return;
  //     }

  //     const workbook = new ExcelJS.Workbook();
  //     const sheet = workbook.addWorksheet("Contribution Report");

  //     // **Step 1: Add Metadata**
  //     sheet.addRow(["Date From", dayjs(startDate).format("DD/MM/YYYY")]);
  //     sheet.addRow(["Date To", dayjs(endDate).format("DD/MM/YYYY")]);
  //     sheet.addRow([]); // Separation row

  //     // **Step 2: Define Headers using the column configuration approach**
  //     sheet.columns = [
  //       { header: "ID", key: "id", width: 10, alignment: { horizontal: "center" } },
  //       { header: "Writer Name", key: "writerName", width: 20 },
  //       { header: "Writer Name (Hindi)", key: "writerNameHindi", width: 20 },
  //       { header: "Story Count", key: "storyCount", width: 12, alignment: { horizontal: "center" } },
  //       { header: "Rate", key: "rate", width: 10, alignment: { horizontal: "center" } },
  //       { header: "Unit", key: "unit", width: 10, alignment: { horizontal: "center" } },
  //       { header: "Unit Name", key: "unitName", width: 15 },
  //       { header: "YTD Amount", key: "ytdAmount", width: 15, alignment: { horizontal: "center" } },
  //       { header: "YTD TDS Dues", key: "ytdTdsDues", width: 15, alignment: { horizontal: "center" } },
  //       { header: "YTD TDS Deducted", key: "ytdTdsDeducted", width: 18, alignment: { horizontal: "center" } },
  //       { header: "Amount", key: "amount", width: 15, alignment: { horizontal: "center" } },
  //       { header: "TDS", key: "tds", width: 10, alignment: { horizontal: "center" } },
  //       { header: "Payable", key: "payable", width: 15, alignment: { horizontal: "center" } }
  //     ];

  //     // Apply styling to the header row
  //     const headerRow = sheet.getRow(4); // Row 4 is the header (after date metadata)
  //     headerRow.eachCell((cell) => {
  //       cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
  //       cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF4F81BD" } };
  //       cell.alignment = { vertical: "middle", horizontal: "center" };
  //       cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
  //     });

  //     // **Step 3: Add Data Rows**
  //     let storyCountTotal = 0;
  //     let amountTotal = 0;
  //     let tdsTotal = 0;
  //     let payableTotal = 0;

  //     summary.forEach((row, index) => {
  //       // Convert values to appropriate types
  //       const storyCount = Number(row.storyCount || 0);
  //       const rate = Number(row.rate || 0);
  //       const ytdAmount = Number(row.ytdAmount || 0);
  //       const ytdTdsDues = Number(row.ytdTdsDues || 0);
  //       const ytdTdsDeducted = Number(row.ytdTdsDeducted || 0);
  //       const amount = Number(row.amount || 0);
  //       const tds = Number(row.tds || 0);
  //       const payable = Number(row.payable || 0);

  //       // Update totals
  //       storyCountTotal += storyCount;
  //       amountTotal += amount;
  //       tdsTotal += tds;
  //       payableTotal += payable;

  //       // Add data row using key-value pairs
  //       const dataRow = sheet.addRow({
  //         id: row.id || "-",
  //         writerName: row.writerName || "-",
  //         writerNameHindi: row.writerNameHindi || "-",
  //         storyCount: storyCount,
  //         rate: rate,
  //         unit: row.unit || "-",
  //         unitName: row.unitName || "-",
  //         ytdAmount: ytdAmount,
  //         ytdTdsDues: ytdTdsDues,
  //         ytdTdsDeducted: ytdTdsDeducted,
  //         amount: amount,
  //         tds: tds,
  //         payable: payable
  //       });

  //       // Apply number formats to numeric cells
  //       dataRow.getCell("storyCount").numFmt = '0'; // Story Count as whole number
  //       dataRow.getCell("rate").numFmt = '0.00'; // Rate as decimal
  //       dataRow.getCell("ytdAmount").numFmt = '0.00'; // YTD Amount as decimal
  //       dataRow.getCell("ytdTdsDues").numFmt = '0.00'; // YTD TDS Dues as decimal
  //       dataRow.getCell("ytdTdsDeducted").numFmt = '0.00'; // YTD TDS Deducted as decimal
  //       dataRow.getCell("amount").numFmt = '0.00'; // Amount as decimal
  //       dataRow.getCell("tds").numFmt = '0.00'; // TDS as decimal
  //       dataRow.getCell("payable").numFmt = '0.00'; // Payable as decimal

  //       // Apply borders to all cells
  //       dataRow.eachCell((cell) => {
  //         cell.border = {
  //           top: { style: "thin" },
  //           left: { style: "thin" },
  //           bottom: { style: "thin" },
  //           right: { style: "thin" }
  //         };
  //       });

  //       // Apply alternating row colors
  //       if (index % 2 === 0) {
  //         dataRow.eachCell((cell) => {
  //           cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF2F2F2" } };
  //         });
  //       }
  //     });

  //     // **Step 4: Add GRAND TOTAL Row at the Bottom**
  //     const totalRowData = {
  //       id: "GRAND TOTAL",
  //       writerName: "",
  //       writerNameHindi: "",
  //       storyCount: storyCountTotal,
  //       rate: "",
  //       unit: "",
  //       unitName: "",
  //       ytdAmount: "",
  //       ytdTdsDues: "",
  //       ytdTdsDeducted: "",
  //       amount: amountTotal,
  //       tds: tdsTotal,
  //       payable: payableTotal
  //     };

  //     const totalRow = sheet.addRow(totalRowData);

  //     // Apply formatting to grand total row
  //     totalRow.eachCell((cell) => {
  //       cell.font = { bold: true };
  //       cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD9D9D9" } };
  //       cell.border = {
  //         top: { style: "thin" },
  //         left: { style: "thin" },
  //         bottom: { style: "thin" },
  //         right: { style: "thin" }
  //       };
  //     });

  //     // Apply number formats to numeric cells in total row
  //     totalRow.getCell("storyCount").numFmt = '0'; // Story Count total
  //     totalRow.getCell("amount").numFmt = '0.00'; // Amount total
  //     totalRow.getCell("tds").numFmt = '0.00'; // TDS total
  //     totalRow.getCell("payable").numFmt = '0.00'; // Payable total

  //     // **Step 5: Generate and Download File**
  //     const buffer = await workbook.xlsx.writeBuffer();
  //     const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  //     const url = window.URL.createObjectURL(blob);
  //     const link = document.createElement("a");
  //     link.href = url;
  //     link.setAttribute("download", `Contribution_Report_${dayjs(startDate).format("DDMMYYYY")}_to_${dayjs(endDate).format("DDMMYYYY")}.xlsx`);
  //     document.body.appendChild(link);
  //     link.click();
  //     document.body.removeChild(link);
  //     window.URL.revokeObjectURL(url); // Clean up

  //     message.success("Contribution Report downloaded successfully.");
  //   } catch (error: any) {
  //     console.error("Error generating report:", error);
  //     message.error(`Error generating report: ${error.message || "Unknown error"}`);
  //   }
  // };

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
      {checkPermission("contributions  ", "aView") ? (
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
                      disabledDate={(current) => {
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
                  {/* <button className="btn" onClick={handleDownload}>
              <DownloadOutlined /> Download Contribution Report
            </button> */}
                  <button className="btn" onClick={showDownloadConfirmation}>
                    <DownloadOutlined /> Download Contribution Report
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
