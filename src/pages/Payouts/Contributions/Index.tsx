import React, { useState, useEffect } from 'react';
import { Table,  Input, Space } from 'antd';
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';

import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';

interface ContributorData {
    key: string;
    id: string;
    name: string;
    nameInNative?: string;
    storiesCount: number;
    rate: number;
    amount: number;
    bankDetails: string;
}

const Index: React.FC = () => {
    const [data, setData] = useState<ContributorData[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [searchText, setSearchText] = useState<string>("");
    
    const fetchContributors = async () => {
        setLoading(true);
        try {
            const response = await featuredFetch<ApiResult<ContributorData[]> | null>({
                input: 'contributor/list',
                init: {
                  method: 'GET',
                  headers: {
                    source: 'web-admin',
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
                  },
                },
              });
              console.log("response")
            if (response && response.status === 1) {
                const formattedData = response.payload.map((item: any, index: number) => ({
                    key: String(index + 1),
                    id: String(item.ID),
                    name: item.writerName,
                    nameInNative: item.writerNameLng,
                    storiesCount: item.storyCount,
                    rate: item.rate,
                    amount: Number(item.amount) || 0,
                    bankDetails: item.beneficiary ? `${item.beneficiary} | ${item.accountNumber} | ${item.ifsc}` : '',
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
    }, []);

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
            render: (text: string, record: ContributorData) => (
                <div>
                    <div>
                        <span style={{ fontWeight: 'bold' }}>{record.id}</span>
                    </div>
                    <div>
                        {record.nameInNative && <span>{record.nameInNative} | </span>}
                        {text}
                    </div>
                    <div style={{ color: '#666', fontSize: '12px' }}>
                        Bank Details
                    </div>
                    <div style={{ color: '#666', fontSize: '12px' }}>
                        {record.bankDetails}
                    </div>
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
            render: (value: number) => `₹ ${value}`,
        },
        {
            title: 'Amount (₹)',
            dataIndex: 'amount',
            align: 'center',
            render: (value: number) => `₹ ${value}`,
        },
    ];

    return (
        <div>
        <h2 className="text-xl font-semibold text-gray-700 mb-5">Contributors</h2>
        <div className="p-5 bg-white rounded-lg shadow-sm">
            {/* <h2 className="text-xl font-semibold text-gray-700 mb-5">Contributors</h2> */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div>
                    <Space>
                        <button className='btn'>
                            <DownloadOutlined />  Download Contribution Report
                        </button>
                    </Space>
                </div>
                <Space>
                    <Input
                        placeholder="Search here"
                        prefix={<SearchOutlined />}
                        className="w-[250px] h-10 hover:border-red-600 font-semibold"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                    />
                </Space>
            </div>
            <Table
                columns={columns}
                dataSource={data.filter(item => item.name.toLowerCase().includes(searchText.toLowerCase()))}
                pagination={{ pageSize: 4 }}
                loading={loading}
            />
        </div>
        </div>
    );
};

export default Index;