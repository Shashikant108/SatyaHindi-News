import React, { useState } from 'react';
import { Form, Input, Button, Table, Checkbox } from 'antd';

interface AddRoleProps {
  onSubmit: (values: { name: string; modules: string[] }) => void;
  editingRole?: { name: string; modules: string[] };
}

const EditRole: React.FC<AddRoleProps> = ({ onSubmit, editingRole }) => {
  const [selectedModules, setSelectedModules] = useState<{ [key: string]: boolean }>({});

  const handleCheckboxChange = (key: string, checked: boolean, childrenKeys?: string[]) => {
    setSelectedModules((prev) => {
      const updatedModules = { ...prev, [key]: checked };

      // If the module has children, toggle their selection as well
      if (childrenKeys && childrenKeys.length > 0) {
        childrenKeys.forEach((childKey) => {
          updatedModules[childKey] = checked;
        });
      }

      return updatedModules;
    });
  };

  const columns = [
    {
      title: 'Module',
      dataIndex: 'name',
      key: 'name',
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}  className='font-semibold text-grey-500'>
          <Checkbox
            checked={selectedModules[record.key] || false}
            onChange={(e) =>
              handleCheckboxChange(
                record.key,
                e.target.checked,
                record.children?.map((child: any) => child.key)
              )
            }
          />
          <span>{record.name}</span>
        </div>
      ),
    },
  ];

  // Sample data for the table
  const data = [
    {
      key: '1',
      name: 'Website Content',
      children: [
        {
          key: '1-1',
          name: 'Dashboard',
        },
        {
          key: '1-2',
          name: 'Roles',
        },
        {
          key: '1-3',
          name: 'Pages',
        },
      ],
    },
    {
      key: '2',
      name: 'User Management',
      children: [
        {
          key: '2-1',
          name: 'Add User',
        },
        {
          key: '2-2',
          name: 'Manage Users',
        },
      ],
    },
  ];

  return (
    <div>
      <Form
        onFinish={() =>
          onSubmit({
            name: editingRole?.name || '',
            modules: Object.keys(selectedModules).filter((key) => selectedModules[key]),
          })
        }
        initialValues={{
          name: editingRole?.name || '',
          modules: editingRole?.modules || [],
        }}
        layout="vertical"
      >
        {/* Role Name Input */}
        <Form.Item
          name="name"
          label="Role Name"
           className='font-semibold text-grey-500'
          rules={[{ required: true, message: 'Please input a role name!' }]}
        >
          <Input placeholder="Enter role name " className='font-normal' />
        </Form.Item>

        {/* Permissions Table */}
        <Table
          columns={columns}
          dataSource={data}
          pagination={false}
          bordered
          rowKey="key"
        />

        {/* Submit and Cancel Buttons */}
        <div className="flex justify-end gap-2 mt-4">
          <button
            type="submit"
            className="h-10 bg-red-700 text-white hover:bg-red-800 focus:bg-red-800 py-2 px-4 rounded-md font-semibold"
          >
            Save
          </button>
          <Button className="h-10 font-semibold" onClick={() => console.log('Cancel')} >
            Cancel
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default EditRole;
