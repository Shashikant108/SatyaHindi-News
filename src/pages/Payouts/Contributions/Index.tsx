import React, { useState, useEffect } from 'react';
import { Table, Input, Space, message, DatePicker } from 'antd';
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { parseAsInteger, parseAsString, useQueryState } from 'nuqs';
import * as XLSX from 'xlsx';
import dayjs from 'dayjs';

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
    const [queryParams, setQueryParams] = useState('');
    const [searchTerm, setSearchTerm] = useQueryState('search', parseAsString.withDefault(''));
    const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));
     const [totalRecords, setTotalRecords] = useState<number>(0);
       const [pageSize, setPageSize] = useQueryState("pageSize", {
         history: "push",
         defaultValue: 50,
         parse: Number,
       });
    const [dateFrom, setDateFrom] = useQueryState('dateFrom', parseAsString.withDefault('2025-01-01'));
    const [dateTo, setDateTo] = useQueryState('dateTo', parseAsString.withDefault('2025-12-31'));
    
    // Convert query state values to dayjs objects for DatePicker
    const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
        dayjs(dateFrom),
        dayjs(dateTo),
    ]);
    
    // Handle DatePicker change and update query state
    const handleDateChange = (dates:any) => {
        if (dates && dates[0] && dates[1]) {
            setDateRange([dates[0], dates[1]]);
            setDateFrom(dates[0].format('YYYY-MM-DD'));
            setDateTo(dates[1].format('YYYY-MM-DD'));
        } else {
            // setDateRange(null);
        }
    };
    

    const fetchContributors = async () => {
        setLoading(true);
        const queryStr = new URLSearchParams({
            searchKey: searchTerm,
            dateFrom: dateRange[0].format('YYYY-MM-DD'),
            dateTo: dateRange[1].format('YYYY-MM-DD'),  
        }).toString();

        setQueryParams(queryStr)

        try {


            const response = await featuredFetch<ApiResult<{
                paginationInfo: any;data:ContributorData[]
}> | null>({
                // input: queryParams ? `contributor/list?${queryParams}$reportType=summary` : `contributor/list?reportType=summary`,
                input: queryParams ? `contributor/list?reportType=summary&${queryParams}` : `contributor/list?reportType=summary`,
                init: {
                    method: 'GET',
                    headers: {
                        source: 'web-admin',
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
                    },
                },
            });

            if (response) {
                const formattedData: any = response.payload.data.map((item:ContributorData, index:number) => ({
                    key: String(index + 1),
                    name: item.beneficiary || 'N/A',
                    nameInNative: item.nameInNative || '',
                    storiesCount: item.storiesCount,
                    rate: item.rate,
                    amount: Number(item.amount) || 0,
                    accountNumber: item.accountNumber,
                    ifsc: item.ifsc,
                    branchName: item.branchName,
                    bankName: item.bankName,
                    writerNameLng: item.writerNameLng,
                    writerName: item.writerName,
                    storyCount: item.storyCount,
                }));
                setData(formattedData);
                setTotalRecords(response.payload.paginationInfo?.total || 0);
            }
        } catch (error) {
            console.error("Error fetching contributors:", error);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchContributors();
    }, [searchTerm, queryParams]);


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
                input: 'contributor/list/download',
                init: {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
                        'Content-Type': 'application/json',
                    },
                },
            });
    
            if (!response || response.status !== 1 || !response.payload) {
                message.error('Invalid response from the server.');
                return;
            }
    
            const { summary = [], detail = [], dateFrom = '', dateTo = '' } = response.payload;
    
            if (summary.length === 0 && detail.length === 0) {
                message.warning('No data available to download.');
                return;
            }
    
            const updatedDetails = summary.map((item: SummaryItem) => ({
                ...item,
                "Payment Mode": item.paymentMode || '',
                "Cheque/Transaction ID": item.transactionId || '',
                "Payment Date (DD/MM/YYYY)": item.paymentDate
                    ? new Date(item.paymentDate).toLocaleDateString('en-GB')
                    : '',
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
    
            XLSX.utils.book_append_sheet(workbook, dataSheet, 'Contribution Summary');
    
            if (detail.length > 0) {
                let detailSheet = XLSX.utils.json_to_sheet(detail);
                XLSX.utils.book_append_sheet(workbook, detailSheet, 'Contribution Detail');
            }
    
            // Write the workbook and trigger download
            const excelBuffer = XLSX.write(workbook, {
                bookType: 'xlsx',
                type: 'array',
            });
    
            const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    
            // Create and trigger the download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'Contribution_Report.xlsx');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
    
            message.success('Contribution Report downloaded successfully.');
        } catch (error) {
            console.error('Error downloading the report:', error);
            message.error('Failed to download the report. Please try again.');
        }
    };
    

    const columns: ColumnsType<ContributorData> = [
        {
            title: '#',
            dataIndex: 'key',
            width: 70,
        },
        {
            title: 'Name / Bank Details',
            dataIndex: 'name',
            width: "440px",
            render: (_text, record) => (
                <div>
                    <div><span style={{ fontWeight: 'bold' }}>{record.id}</span></div>
                    <div style={{ color: '#666', fontSize: '16px' }}>{record.writerNameLng} | {record.writerName}</div>

                    {/* Conditionally render Bank Details only if at least one bank-related field exists */}
                    {(record.accountNumber || record.ifsc || record.bankBranch || record.bankName) && (
                        <>
                            <div style={{ color: '#666', fontSize: '12px', fontWeight: 'bold' }}>Bank Details</div>
                            <div style={{ color: '#666', fontSize: '12px' }}>
                                {record.name} | {record.accountNumber} | {record.ifsc}
                            </div>
                            <div style={{ color: '#666', fontSize: '12px' }}>
                                {record.branchName} | {record.bankName}
                            </div>
                        </>
                    )}
                </div>

            ),
        },
        {
            title: 'No. Of Stories',
            dataIndex: 'storyCount',
            align: 'center',
        },
        {
            title: 'Rate (₹)',
            dataIndex: 'rate',
            align: 'center',
            render: value => `₹ ${value}`,
        },
        {
            title: 'Amount (₹)',
            dataIndex: 'amount',
            align: 'center',
            render: value => `₹ ${value}`,
        },
    ];

    return (
        <div>
            <h2 className="text-xl font-semibold text-gray-700 mb-5">Contributors</h2>
            <div className="p-5 bg-white rounded-lg shadow-sm">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <Space>
                        <button className='btn h-10' onClick={handleDownload}>
                            <DownloadOutlined /> Download Contribution Report

                        </button>
                    </Space>
                    <Space>
                        <Input
                            placeholder="Search here"
                            prefix={<SearchOutlined />}
                            className="w-[250px] h-10 hover:border-red-600 font-semibold"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </Space>

                </div>
                <DatePicker.RangePicker
                    className="h-10 hover:border-red-600 w-60 mb-3"
                    value={dateRange}
                    format="DD/MM/YYYY" 
                    // onChange={(dates) => setDateRange(dates as [dayjs.Dayjs, dayjs.Dayjs])}
                    onChange={handleDateChange}
                />


                {/* <DatePicker.RangePicker className='h-10 hover:border-red-600 w-60 mb-3' /> */}
                <Table
                    columns={columns}
                    dataSource={dataa}
                    // pagination={{ pageSize: 10 }}
                    pagination={{
                        current: page,
                        pageSize: pageSize,
                        total: totalRecords,
                        showSizeChanger: true,
                        pageSizeOptions: ["10", "20", "50", "100"],
                        showTotal: (total, range) =>
                          `Showing ${range[0]}-${range[1]} of ${total} records`, // ✅ Add this line
            
                        onChange: (newPage, newSize) => {
                          setPage(newPage);
                          setPageSize(newSize);
                        },
                      }}
                    loading={loading}
                    rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
                />
            </div>
        </div>
    );
};

export default Index;
