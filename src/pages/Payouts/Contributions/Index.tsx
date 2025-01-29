import React, { useState } from 'react';
import { Table, DatePicker, Input, Space, Card } from 'antd';
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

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
    const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
        dayjs('2014-01-01'),
        dayjs('2025-01-29')
    ]);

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

    const data: ContributorData[] = [
        {
            key: '1',
            id: '10012',
            name: 'Ashutosh',
            nameInNative: 'अशुतोष',
            storiesCount: 797,
            rate: 2000,
            amount: 4000,
            bankDetails: '',
        },
        {
            key: '2',
            id: '10215',
            name: 'Fazal Imam Mallick',
            nameInNative: 'फजल इमाम मल्लिक',
            storiesCount: 0,
            rate: 2000,
            amount: 0,
            bankDetails: '',
        },
        {
            key: '3',
            id: '10312',
            name: 'shailendra chauhan',
            nameInNative: 'शैलेंद्र चौहान',
            storiesCount: 6,
            rate: 1500,
            amount: 0,
            bankDetails: '',
        },
        {
            key: '4',
            id: '10013',
            name: 'Apoorvanand',
            nameInNative: 'अपूर्वानंद',
            storiesCount: 203,
            rate: 1000,
            amount: 1000,
            bankDetails: 'Apoorvanand | 09876543219 | KKBK0002215\nVASANT KUNJ BRANCH | Kotak Mahindra Bank',
        },
        {
            key: '5',
            id: '10011',
            name: 'Dr. Ved Pratap Vaidik',
            nameInNative: 'डॉ वेद प्रताप वैदिक',
            storiesCount: 255,
            rate: 1000,
            amount: 3850,
            bankDetails: 'Dr. Ved Pratap Vaidik | 785635473839 | KKBK0002215',
        },
    ];

    const { RangePicker } = DatePicker;

    return (
        <div className="p-5 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-700 mb-5">Contributors</h2>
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
                    //   onChange={(e) => handleSearch(e.target.value)}
                    />
                </Space>

                {/* <Space>
            <Button icon={<UploadOutlined />}>
              Upload Payment Details
            </Button>
          </Space> */}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex', marginBottom: '16px' }}>
                <RangePicker
                    value={dateRange}
                    className='h-9  hover:border-red-600 font-semibold'
                // onChange={(dates) => dates && setDateRange(dates)}
                />
            </div>
            <Table
                columns={columns}
                dataSource={data}
                pagination={{ pageSize: 4 }}
            //   bordered
            //   size="middle"
            />
        </div>
    );
};

export default Index;