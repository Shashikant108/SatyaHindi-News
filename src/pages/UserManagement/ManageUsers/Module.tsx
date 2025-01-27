import { Table, Checkbox, Button, Form } from "antd";
import { useState } from "react";

type Permissions = {
  [key: string]: {
    [permission: string]: boolean;
  };
};

function Module() {
  const [selectedPermissions, setSelectedPermissions] = useState<Permissions>(
    {}
  );

  // Handles checkbox change for a specific key and permission
  const handleCheckboxChange = (key: string, permission: string) => {
    setSelectedPermissions((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [permission]: !prev[key]?.[permission], // Toggle the permission state
      },
    }));
  };

  // Handles form submission to log the selected permissions
  const handleSubmit = () => {
    console.log("Selected Permissions:", selectedPermissions);
  };

  // Define the table columns
  const columns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Permission",
      dataIndex: "permission",
      key: "permission",
      render: (_: any, record: any) => (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
          {["Upload", "Download", "Delete", "Update", "Create", "Read"].map(
            (perm) => (
              <Checkbox
                key={perm}
                onChange={() => handleCheckboxChange(record.key, perm)} // Update specific permission for the record
                checked={selectedPermissions[record.key]?.[perm] || false} // Check if permission is selected for this key
              >
                {perm}
              </Checkbox>
            )
          )}
        </div>
      ),
    },
  ];

  // Sample data to populate the table
  const data = [
    {
      key: "1",
      name: "Website Content",
      permission: "",
      children: [
        {
          key: "1-1",
          name: "Dashboard",
          permission: "",
        },
        {
          key: "1-2",
          name: "Roles",
          permission: "",
        },
        {
          key: "1-3",
          name: "Pages",
          permission: "",
        },
      ],
    },
    {
      key: "2",
      name: "User Management",
      permission: "",
      children: [
        {
          key: "2-1",
          name: "Add User",
          permission: "",
        },
        {
          key: "2-2",
          name: "Manage Users",
          permission: "",
        },
      ],
    },
  ];

  return (
    <div>
      <div className="mt-5">
        <h3 className="text-lg font-bold mb-4">Module Permissions</h3>
        <Form
          name="module-permissions"
          layout="vertical"
          onFinish={handleSubmit} // Submit the form
        >
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            bordered
          />
          <div className="flex justify-end gap-2 mt-4">
            <Button
              type="primary"
              htmlType="submit"
              className="bg-red-700 hover:bg-red-800 focus:bg-red-800 text-white rounded-md px-4 py-2"
            >
              Save
            </Button>
            <Button htmlType="button" className="h-10">
              Cancel
            </Button>
          </div>
        </Form>
      </div>
    </div>
  );
}

export default Module;
