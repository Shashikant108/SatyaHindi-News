import { useEffect, useState } from "react";
import {
  Table,
  Space,
  Drawer,
  Button,
  Switch,
  Dropdown,
  Tooltip,
  Popconfirm,
  Menu,
} from "antd";
import AddMembership from "./AddMembership";
import EditMembership from "./EditMembership";
import {
  DeleteOutlined,
  EditOutlined,
  EllipsisOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { parseAsInteger, useQueryState } from "nuqs";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
// import featuredFetch from "../utils/featuredFetch";

interface Membership {
  ID: number;
  name: string;
  nameLng: string;
  type: string;
  description: string;
  price: number;
  status: number;
}

const MembershipPage = () => {
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<Membership | null>(null);
  const [membershipData, setMembershipData] = useState<Membership[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);

  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(10)
  );
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  // const [searchTerm, setSearchTerm] = useQueryState(
  //   "search",
  //   parseAsString.withDefault("")
  // );

  useEffect(() => {
    fetchMemberships();
  }, [page, pageSize]);

  const fetchMemberships = async () => {
    setLoading(true);
    // const query = `page=${page}&limit=${pageSize}${searchTerm ? `&searchKey=${searchTerm}` : ""}`;
    const response = await featuredFetch<{
    }>({
      input: `membership/list`,
      init: {
        method: "GET",
        headers: {
          source: "web-admin",
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
        },
      },
    });

    if (response?.status === 1) {
      setMembershipData(response.payload);
      setTotalRecords(response.payload.length);
    }
    setLoading(false);
  };

  const handleDelete = async (ID: number) => {
    console.log("fghj", ID);
    try {
      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `membership/delete/${ID}`,
        init: {
          method: "DELETE",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response?.status === 1) {
        fetchMemberships();
      } else {
        console.error("Failed to delete user:", response?.payload?.message);
      }
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleStatusChange = async (ID: number) => {
    setMembershipData((prevData) =>
      prevData.map((item) =>
        item.ID === ID ? { ...item, status: item.status === 1 ? 0 : 1 } : item
      )
    );
    // Here, you can also send an API request to update status
  };

  const columns = [
    {
      title: 'S.No.',
      dataIndex: 'key',
      key: 'key',
      width: "7%",
      render: (_: any, __: any, index: number) => index + 1,
    },
    { title: "Name", dataIndex: "name", key: "name",
      render: (_: string, record: Membership) => (
        <div>
          <p className="font-semibold text-gray-500">{record.nameLng}</p>
          <p  className="text-sm text-gray-500">{record.name}</p>
        </div>
      ),
    },

    { title: "Type", dataIndex: "type", key: "type" },
    {
      title: "Price",
      dataIndex: "price",
      key: "price",
      render: (price: number) => `₹${price}`,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status: number, record: Membership) => (
        <Switch
          checked={status === 1}
          onChange={() => handleStatusChange(record.ID)}
        />
      ),
    },
    {
      title: "Action",
      key: "action",
      render: (_: any, record: Membership) => (
        <Dropdown
          overlay={
            <Menu>
              <Menu.Item
                key="edit"
                icon={<EditOutlined />}
                onClick={() => {
                  setEditRecord(record);
                  setIsEditDrawerOpen(true);
                }}
              >
                Edit
              </Menu.Item>
              <Menu.Item>
                <Tooltip title="Delete">
                  <Popconfirm
                    title="Are you sure you want to delete this role?"
                    onConfirm={() => handleDelete(record.ID)}
                    okButtonProps={{ danger: true }}
                    cancelText="No"
                  >
                    <Button
                      type="link"
                      icon={<DeleteOutlined />}
                      style={{ color: "#FF4D4F" }}
                    >
                      Delete
                    </Button>
                  </Popconfirm>
                </Tooltip>
              </Menu.Item>
            </Menu>
          }
          trigger={["click"]}
        >
          <Button type="text" icon={<EllipsisOutlined rotate={90} />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <div className="bg-gray-100">
      <h1 className="text-lg font-bold mb-4">Membership</h1>
      <div className="bg-white p-5 rounded-md shadow-md">
        <div className="flex justify-end items-center mb-4">
          <Space>
            <button className="btn" onClick={() => setIsAddDrawerOpen(true)}>
            <PlusOutlined />  Add 
            </button>
          </Space>
        </div>
        <Table
          columns={columns}
          dataSource={membershipData}
           className="border rounded-md "
          loading={loading}
          pagination={{
            current: page,
            pageSize: pageSize,
            total: totalRecords,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
            onChange: (newPage, newSize) => {
              setPage(newPage);
              setPageSize(newSize);
            },
            
          }}
          rowKey="ID"
        />
      </div>
      <Drawer
        title="Add Membership"
        width={700}
        onClose={() => setIsAddDrawerOpen(false)}
        open={isAddDrawerOpen}
      >
        <AddMembership setOpen={setIsAddDrawerOpen} fetchMemberships={undefined} />
      </Drawer>
      <Drawer
        title="Edit Membership"
        width={700}
        onClose={() => setIsEditDrawerOpen(false)}
        open={isEditDrawerOpen}
      >
        {editRecord && (
          <EditMembership record={editRecord} setOpen={setIsEditDrawerOpen} fetchMemberships={fetchMemberships} name={""} nameLng={""} type={""} descriptionTitle={""} descriptionPoints={""} price={0} status={false} />
        )}
      </Drawer>
    </div>
  );
};

export default MembershipPage;
