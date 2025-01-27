import React, { useState } from "react";
import { Table, Checkbox } from "antd";

const RoleName: React.FC = () => {
  const [allowAllModules, setAllowAllModules] = useState(false);

  const data = [
    { key: "1", module: "Dashboard", subModule: "Dashboard" },
    { key: "2", module: "Contacts", subModule: "Contacts" },
    { key: "3", module: "Companies", subModule: "Companies" },
    { key: "4", module: "Leads", subModule: "Leads" },
    { key: "5", module: "Deals", subModule: "Deals" },
    { key: "6", module: "Pipelines", subModule: "Pipelines" },
    { key: "7", module: "Campaign", subModule: "Campaign" },
    { key: "8", module: "Projects", subModule: "Projects" },
    { key: "9", module: "Tasks", subModule: "Tasks" },
  ];

  const columns = [
    {
      title: <Checkbox />,
      dataIndex: "select",
      render: () => <Checkbox />,
      width: 50,
    },
    {
      title: "Modules",
      dataIndex: "module",
      key: "module",
      render: (text: string) => <span className="font-medium">{text}</span>,
    },
    {
      title: "Sub Modules",
      dataIndex: "subModule",
      key: "subModule",
      render: (text: string) => <span className="text-gray-500">{text}</span>,
    },
    {
      title: "Create",
      dataIndex: "create",
      key: "create",
      render: () => <Checkbox />,
      width: 100,
    },
    {
      title: "Edit",
      dataIndex: "edit",
      key: "edit",
      render: () => <Checkbox />,
      width: 100,
    },
    {
      title: "View",
      dataIndex: "view",
      key: "view",
      render: () => <Checkbox />,
      width: 100,
    },
    {
      title: "Delete",
      dataIndex: "delete",
      key: "delete",
      render: () => <Checkbox />,
      width: 100,
    },
    {
      title: "Allow All",
      dataIndex: "allowAll",
      key: "allowAll",
      render: () => <Checkbox />,
      width: 100,
    },
  ];

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">
          Role Name: <span className="text-red-500">Admin</span>
        </h2>
        <Checkbox
          checked={allowAllModules}
          onChange={(e) => setAllowAllModules(e.target.checked)}
        >
          Allow All Modules
        </Checkbox>
      </div>
      <Table
        dataSource={data}
        columns={columns}
        pagination={false}
        className="ant-table-custom"
      />
    </div>
  );
};

export default RoleName;
