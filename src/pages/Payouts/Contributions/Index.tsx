import React, { useState, useEffect } from 'react';
import { Table, Input, Space, message } from 'antd';
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { parseAsString, useQueryState } from 'nuqs';
import * as XLSX from 'xlsx';

interface ContributorData {
    ifsc: any;
    accountNumber: any;
    beneficiary: any;
    key: string;
    id: string;
    name: string;
    nameInNative?: string;
    storiesCount: number;
    rate: number;
    amount: number;
    bankDetails: string;
    writerName: string;
    writerNameLng: string;
    storyCount: number;

}

const Index: React.FC = () => {
    const [data, setData] = useState<ContributorData[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [queryParams, setQueryParams] = useState('');
    const [searchTerm, setSearchTerm] = useQueryState('search', parseAsString.withDefault(''));
    // const [page, setPage] = useQueryState('page', parseAsInteger.withDefault(1));

    const fetchContributors = async () => {
        setLoading(true);
        const queryStr = new URLSearchParams({
            searchKey: searchTerm,
            dateFrom: "",
            dateTo: ""
          }).toString();

          setQueryParams(queryStr)
          
        try {
            
          
            const response = await featuredFetch<ApiResult<ContributorData[]> | null>({
                // input: queryParams ? `contributor/list?${queryParams}$reportType=summary` : `contributor/list?reportType=summary`,
                input:queryParams ? `contributor/list?reportType=summary&${queryParams}` : `contributor/list?reportType=summary`,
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
                const formattedData :any = response.payload.map((item, index) => ({
                    key: String(index + 1),
                    // id: String(item.ID), 
                    name: item.writerName,
                    nameInNative: item.writerNameLng,
                    storiesCount: item.storyCount,
                    rate: item.rate,
                    amount: Number(item.amount) || 0,
                    bankDetails: item.beneficiary ? `${item.beneficiary} | ${item.accountNumber} | ${item.ifsc}` : 'N/A',
                }));
                setData(formattedData);
            }
        } catch (error) {
            console.error("Error fetching contributors:", error);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchContributors();
    }, [searchTerm,queryParams]);

    const handleDownload = async () => {
        try {
        //   const queryParams = new URLSearchParams({
        //     page: page.toString(),
        //     recPerPage: recPerPage.toString(),
        //     q: searchTerm,
        //     seasonID,
        //   }).toString();
      
          const response: any = await featuredFetch({
            // input: `contest/viktorianz/download?${queryParams}`,
            input: `contributor/list/download`,
            init: {
              method: 'GET',
              headers: {
                source: 'web-admin',
                'Content-Type': 'application/json',
              },
            },
          });
          const data = Array.isArray(response.payload) ? response.payload : [];
          if (data.length === 0) {
            message.warning('No data available to download.');
            return;
          }

          // Convert JSON data to worksheet
          const worksheet = XLSX.utils.json_to_sheet(data);
          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Contribution Report');
      
          // Create a Blob from workbook data
          const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
          const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });
      
          // Create download link
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', 'Contribution_report.xlsx');
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      
          message.success('Contribution Report downloaded successfully.');
        } catch (error) {
          // console.error('Error downloading the report:', error);
          message.error('Failed to download the report. Please try again.');
        }}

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
            render: (text, record) => (
                <div>
                    <div><span style={{ fontWeight: 'bold' }}>{record.id}</span></div>
                    <div>{record.nameInNative && <span>{record.nameInNative} | </span>}{text}</div>
                    <div style={{ color: '#666', fontSize: '12px' }}>Bank Details</div>
                    <div style={{ color: '#666', fontSize: '12px' }}>{record.bankDetails}</div>
                </div>
            ),
        },
        {
            title: 'No. Of Stories',
            dataIndex: 'storiesCount',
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
                        <button className='btn' onClick={handleDownload}>
                            <DownloadOutlined /> Download Contribution Report
                            
                        </button>
                    </Space>
                    <Space>
                        <Input
                            placeholder="Search here"
                            prefix={<SearchOutlined />}
                            className="w-[250px] h-10 hover:border-red-600 font-semibold"
                            value={searchTerm}
                            onKeyDown={(e) => setSearchTerm(e.target.value)}
                        />
                    </Space>
                </div>
                <Table
                    columns={columns}
                    dataSource={data}
                    pagination={{ pageSize: 10 }}
                    loading={loading}
                />
            </div>
        </div>
    );
};

export default Index;
