import { useEffect, useState } from "react";
import type { ColumnsType } from "antd/es/table";

import {
  Table,
  Space,
  Drawer,
  Button,
  Switch,
  Dropdown,
  Popconfirm,
  Menu,
  message,
  Input,
} from "antd";
import AddMembership from "./AddMembership";
import EditMembership from "./EditMembership";
import {
  DeleteOutlined,
  EditOutlined,
  EllipsisOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import { usePermissions } from "../../../utils/helpers";
import Permissiondenied from "../../notFound/Permissiondenied";
import { FaUserPlus } from "react-icons/fa6";

interface Membership {
  ID: number;
  name: string;
  nameLng: string;
  type: string;
  description: string;
  price: number;
  status: number;
  icon: string;
}

const MembershipPage = () => {
  const [isAddDrawerOpen, setIsAddDrawerOpen] = useState(false);
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<Membership | null>(null);
  const [membershipData, setMembershipData] = useState<Membership[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(false);
  const { checkPermission } = usePermissions();

  const [pageSize, setPageSize] = useQueryState(
    "pageSize",
    parseAsInteger.withDefault(10)
  );
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [searchTerm, setSearchTerm] = useQueryState(
    "search",
    parseAsString.withDefault("")
  );
  console.log(searchTerm);

  useEffect(() => {
    fetchMemberships();
  }, [page, pageSize]);

  const fetchMemberships = async () => {
    setLoading(true);
    const response = await featuredFetch<{}>({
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
        message.error(response?.payload?.message, 2);
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err, 2));
    }
  };

  const PinnedToggleStatus = async (pageId: number, currentStatus: number) => {
    try {
      // Optimistically update UI
      setMembershipData((prev) =>
        prev.map((user) =>
          user.ID === pageId
            ? { ...user, userStatus: currentStatus === 1 ? 0 : 1 }
            : user
        )
      );

      const response = await featuredFetch<ApiResult<{ message: string }>>({
        input: `/membership/status/${pageId}`,
        init: {
          method: "PUT",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
          body: JSON.stringify({
            status: currentStatus === 1 ? 0 : 1,
          }),
        },
      });

      if (response?.status === 1) {
        message.success("Membership status updated successfully.");
        fetchMemberships();
      } else {
        message.error(
          response?.payload?.message || "Failed to update membership status",
          2
        );
        // Revert local state on failure
        setMembershipData((prev) =>
          prev.map((user) =>
            user.ID === pageId ? { ...user, userStatus: currentStatus } : user
          )
        );
      }
    } catch (error: any) {
      message.error(error);
      setMembershipData((prev) =>
        prev.map((user) =>
          user.ID === pageId ? { ...user, userStatus: currentStatus } : user
        )
      );
    }
  };

  const canEdit = checkPermission("membership-plan", "aEdit");
  const canDelete = checkPermission("membership-plan", "aDelete");
  const hasPermission = canEdit || canDelete;

  const columns: ColumnsType<Membership> = [
    {
      title: "S.No.",
      dataIndex: "key",
      key: "key",
      width: "7%",
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (_: string, record: Membership) => (
        <div className="flex items-center gap-4">
        <img
        src={
          record.icon ||
          "https://www.shutterstock.com/image-vector/vector-illustration-ayushman-bharat-diwas-600nw-2269896795.jpg"
        }
        alt="User Avatar"
        className="w-9 h-9 rounded-md object-cover"
        // crossOrigin="anonymous"
      />
        <div>
          <p className="font-semibold text-gray-500">{record.nameLng}</p>
          <p className="text-sm text-gray-500">{record.name}</p>
        </div>
        </div>
      ),
    },

    // { title: "Type", dataIndex: "type", key: "type" },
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
      render: (value: number, record: any) => (
        <Popconfirm
          title={`Are you sure you want to ${
            value === 1 ? "deactivate" : "activate"
          } this user?`}
          okText="YES"
          okButtonProps={{ danger: true }}
          cancelText="No"
          onConfirm={() => PinnedToggleStatus(record.ID, value)}
        >
          <Switch checked={value === 1} />
        </Popconfirm>
      ),
    },
  ];

  if (hasPermission) {
    columns.push({
      title: "Action",
      key: "action",
      width: 100,
      render: (_: any, record: Membership) => {
        const menu = (
          <Menu>
            {canEdit && (
              <Menu.Item
                key="edit"
                icon={<EditOutlined />}
                // onClick={() => handleEdit(record.title)}
                //  onClick={() => handleDrawerOpen("EditUser", record)}
                onClick={() => {
                  setEditRecord(record);
                  setIsEditDrawerOpen(true);
                }}
              >
                Edit
              </Menu.Item>
            )}
            {canDelete && (
              <Popconfirm
                title="Are you sure you want to delete this plan?"
                onConfirm={() => handleDelete(record.ID)}
                okText="YES"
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
            )}
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={["click"]} placement="bottomLeft">
            <Button
              type="text"
              icon={<EllipsisOutlined rotate={90} />}
              className="bg-gray-100 hover:bg-gray-200"
            />
          </Dropdown>
        );
      },
    });
  }

  return (
    <>
      {checkPermission("membership-plan", "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4  flex">
            <FaUserPlus className="mr-1 mt-[8px] text-[15px]" />
            Membership Plan
          </h1>
          <div className="bg-white p-5 rounded-md shadow-md">
            <div className="flex justify-between items-center mb-4 ">
              {/* Search */}
              <Space>
                <Input
                  placeholder="Search Role"
                  prefix={<SearchOutlined />}
                  className="w-[290px] "
                  onChange={(e) => setSearchTerm(e.target.value)}
                  allowClear
                />
              </Space>

              <Space>
                {checkPermission("membership-plan", "aAdd") && (
                  <button
                    className="btn"
                    onClick={() => setIsAddDrawerOpen(true)}
                    //  disabled={!checkPermission(1000102, "aAdd")}
                  >
                    <PlusOutlined /> Add
                  </button>
                )}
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
                showTotal: (total, range) =>
                  `Showing ${range[0]}-${range[1]} of ${total} records`,
                onChange: (newPage, newSize) => {
                  setPage(newPage);
                  setPageSize(newSize);
                },
              }}
              rowKey="ID"
            />
          </div>
          <Drawer
            // title="Add Membership"
            width={700}
            onClose={() => setIsAddDrawerOpen(false)}
            open={isAddDrawerOpen}
          >
            <AddMembership
              setOpen={setIsAddDrawerOpen}
              fetchMemberships={fetchMemberships}
              open={isAddDrawerOpen}
            />
          </Drawer>
          <Drawer
            // title="Edit Membership"
            width={700}
            onClose={() => setIsEditDrawerOpen(false)}
            open={isEditDrawerOpen}
            maskClosable={false}
          >
            {editRecord && (
              <EditMembership
                record={editRecord}
                setOpen={setIsEditDrawerOpen}
                fetchMemberships={fetchMemberships}
                name={""}
                nameLng={""}
                type={""}
                descriptionTitle={""}
                descriptionPoints={""}
                price={0}
                status={false}
              />
            )}
          </Drawer>
        </div>
      ) : (
        // <p>You do not have permission to view this page.</p>
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )}
    </>
  );
};

export default MembershipPage;
