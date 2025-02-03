import React from "react";
import { Table, Select, DatePicker, Input, Tag, Space } from "antd";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";

const { RangePicker } = DatePicker;
const { Option } = Select;

const getPlanDetails = (amount: any) => {
    if (amount.includes("₹500")) return { name: "Satya Anuyayi", color: "green" };
    if (amount.includes("₹1000")) return { name: "Satya Sahyogi", color: "blue" };
    if (amount.includes("₹2000")) return { name: "Satya Sahyogi", color: "darkred" };
    if (amount.includes("₹5000")) return { name: "Vishisht Mitra", color: "orange" };
    if (amount.includes("₹25000")) return { name: "Ati Vishisht Mitra", color: "red" };
    return { name: "Unknown", color: "gray" };
};

// Sample data
interface Member {
    key: number;
    name: string;
    mobile: string;
    email: string;
    place: string;
    invoice: string;
    amount: string;
    certificateDate: string;
    invoiceDate: string;
    paidDate: string;
}

// const members: Member[] = [
//   {
//     key: 1,
//     name: "Sameer",
//     mobile: "9507638217",
//     email: "syed.sh@bytesbrick.com",
//     place: "Bihar",
//     invoice: "MSI/24-25/0001",
//     amount: "₹500.00",
//     certificateDate: "01 Jan, 1970 05:30AM",
//     invoiceDate: "01 Jan, 1970 05:30AM",
//     paidDate: "03 Aug, 2024 05:31PM",
//   },
//   {
//     key: 2,
//     name: "Harjeet Singh Randhawa",
//     mobile: "0017172446",
//     email: "Swtl1992@gmail.com",
//     place: "USA",
//     invoice: "MSI/21-22/0023",
//     amount: "$100.00",
//     certificateDate: "12 Dec, 2021 08:55PM",
//     invoiceDate: "12 Dec, 2021 08:55PM",
//     paidDate: "12 Dec, 2021 08:50PM",
//   },
//   {
//     key: 3,
//     name: "Jagrut Bhatt",
//     mobile: "9427202721",
//     email: "realtechsynergy@gmail.com",
//     place: "Gujarat",
//     invoice: "MSI/21-22/1060",
//     amount: "₹500.00",
//     certificateDate: "12 Dec, 2021 02:45PM",
//     invoiceDate: "12 Dec, 2021 02:45PM",
//     paidDate: "12 Dec, 2021 02:40PM",
//   },
// ];

// Table Columns

const members: Member[] = [
    {
        key: 1,
        name: "Sameer",
        mobile: "9507638217",
        email: "syed.sh@bytesbrick.com",
        place: "Bihar",
        invoice: "MSI/24-25/0001",
        amount: "₹500.00",
        certificateDate: "01 Jan, 1970 05:30AM",
        invoiceDate: "01 Jan, 1970 05:30AM",
        paidDate: "03 Aug, 2024 05:31PM",
    },
    {
        key: 2,
        name: "Harjeet Singh Randhawa",
        mobile: "0017172446",
        email: "Swtl1992@gmail.com",
        place: "USA",
        invoice: "MSI/21-22/0023",
        amount: "₹25000.00",
        certificateDate: "12 Dec, 2021 08:55PM",
        invoiceDate: "12 Dec, 2021 08:55PM",
        paidDate: "12 Dec, 2021 08:50PM",
    },
    {
        key: 3,
        name: "Jagrut Bhatt",
        mobile: "9427202721",
        email: "realtechsynergy@gmail.com",
        place: "Gujarat",
        invoice: "MSI/21-22/1060",
        amount: "₹1000.00",
        certificateDate: "12 Dec, 2021 02:45PM",
        invoiceDate: "12 Dec, 2021 02:45PM",
        paidDate: "12 Dec, 2021 02:40PM",
    },
];

const columns: ColumnsType<Member> = [
    {
        title: "#",
        dataIndex: "key",
        key: "key",
    },
    {
        // title: "name",
        title: (
            <div>
                <span className="font-bold">Name</span>
                <br />
                <small>Mobile | Email | Place</small>
            </div>
        ),
        dataIndex: "name",
        key: "name",
        render: (text, record) => (
            <div>
                <strong>{text}</strong>
                <br />
                <small>{record.mobile} | {record.email} | {record.place}</small>
                <br />
                <Tag color="red">In the mailing list</Tag>
            </div>
        ),
    },
    {
        // title: "Invoice #",
        title: (
            <div>
                <span className="font-bold">Invoice #</span>
                <br />
                <small>Amount Breakup</small>
            </div>
        ),
        dataIndex: "invoice",
        key: "invoice",
        render: (text, record) => (
            <>
                <strong>{text}</strong>
                <br />
                {record.amount}
            </>
        ),
    },

    {
        // title: "Plan",
        title: (
            <div>
                <span className="font-bold">Plan</span>
            </div>
        ),
        key: "plan",
        render: (_, record) => {
            const { name, color } = getPlanDetails(record.amount);
            return <Tag color={color}>{name}</Tag>;
        },
    },
    {
        // title: "Important Dates",
        title: (
            <div>
                <span className="font-bold">Important Dates</span>
            </div>
        ),
        key: "dates",
        render: (_, record) => (
            <div className="p-0 rounded-sm w-72">
                <p><strong>Certificate:</strong> {record.certificateDate}</p>
                <p><strong>Invoice:</strong> {record.invoiceDate}</p>
                <p><strong>Paid:</strong> {record.paidDate}</p>
            </div>
        )
    },
];

const Membership: React.FC = () => {
    return (
        <div>
            <h2 className="text-xl font-semibold text-gray-700 mb-5">Membership List</h2>
        <div className="p-5 bg-white rounded-lg shadow-sm">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <Space>
                    <Input
                        placeholder="Search here"
                        prefix={<SearchOutlined />}
                        className="w-[250px] h-10 hover:border-red-600 font-semibold"
                    //   onChange={(e) => handleSearch(e.target.value)}
                    />
                </Space>

                <div>
                    <Space>
                        <button className='btn'>
                            <DownloadOutlined />  Download
                        </button>
                    </Space>
                </div>


            </div>
            <div className="flex gap-24 mb-4">

                <Select placeholder="All" style={{ width: 120, height: 40 }}>
                    <Option value="all">All</Option>
                    <Option value="all">Indian</Option>
                    <Option value="all">NRI</Option>
                </Select>
                <Select placeholder="Choose Place" style={{ width: 190, height: 40 }}>
                    <Option value="bihar">Bihar</Option>
                    <Option value="gujarat">Gujarat</Option>
                    <Option value="usa">USA</Option>
                </Select>
                <Select placeholder="All Status" style={{ width: 150, height: 40 }}>
                    <Option value="active">All Status</Option>
                    <Option value="inactive">Paid</Option>
                    <Option value="inactive">Unpaid</Option>
                    <Option value="inactive">Trashed</Option>
                </Select>
                <RangePicker className="btn2 " />
                <button className="btn2">Clear</button>
            </div>

            {/* Table */}
            <Table columns={columns} dataSource={members} pagination={{ pageSize: 5 }} />
        </div>
        </div>
    );
};

export default Membership;

