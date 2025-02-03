import React, { useState, useEffect } from 'react';
import { Form, Input, Table, Checkbox, message } from 'antd';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';

interface ModuleData {
  moduleId: string;
  moduleName: string;
  children?: ModuleData[];
}

interface AddRoleProps {
  onSubmit: (values: { name: string; modules: string[] }) => void;
  editData?: {
    roleId: number; // Added roleId for updating the role
    roleFullName: string;
    modules: string[];
  } | null;
}

const EditRole: React.FC<AddRoleProps> = ({ onSubmit, editData }) => {
  const [form] = Form.useForm();
  const [selectedModules, setSelectedModules] = useState<{ [key: string]: boolean }>({});
  const [modulesData, setModulesData] = useState<ModuleData[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch modules on mount
  useEffect(() => {
    fetchModules();
  }, []);

  // Set form values and selected modules when editData is available
  useEffect(() => {
    if (editData) {
      form.setFieldsValue({
        name: editData.roleFullName,
      });

      // Safely handle undefined modules
      const initialSelectedModules = (editData.modules || []).reduce(
        (acc, moduleId) => {
          acc[moduleId] = true;
          return acc;
        },
        {} as { [key: string]: boolean }
      );

      setSelectedModules(initialSelectedModules);
    }
  }, [editData, form]);

  const fetchModules = async () => {
    setLoading(true);
    try {
      const response = await featuredFetch<ApiResult<ModuleData[]> | null>({
        input: 'modules/parentChild/list',
        init: {
          method: 'GET',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
        },
      });

      if (response?.status === 1) {
        setModulesData(response.payload || []);
      } else {
        message.error(response?.message || 'Failed to fetch modules.');
      }
    } catch (error) {
      message.error('Failed to fetch modules. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckboxChange = (key: string, checked: boolean, childrenKeys?: string[]) => {
    setSelectedModules((prev) => {
      const updatedModules = { ...prev, [key]: checked };
      if (childrenKeys?.length) {
        childrenKeys.forEach((childKey) => {
          updatedModules[childKey] = checked;
        });
      }
      return updatedModules;
    });
  };

  const handleSubmit = async (values: { name: string }) => {
    const selectedModuleIds = Object.keys(selectedModules).filter((key) => selectedModules[key]);
    const payload = {
      roleFullName: values.name,
      parent: 0,
      roleName: 'copy Editor Pro',
      moduleId: selectedModuleIds.map(Number),
    };

    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: `role/update/${editData?.roleId}`, // Added '/' to ensure correct endpoint formatting
        init: {
          method: 'PUT',
          headers: {
            source: 'web-admin',
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('CMS_TOKEN')}`,
          },
          body: JSON.stringify(payload),
        },
      });

      if (response?.status === 1) {
        message.success('Role updated successfully.');
        onSubmit({ name: values.name, modules: selectedModuleIds });
      } else {
        message.error(response?.message || 'Failed to update role.');
      }
    } catch (error) {
      message.error('Failed to update role. Please try again.');
    }
  };

  const columns = [
    {
      title: 'Module',
      dataIndex: 'moduleName',
      key: 'moduleId',
      render: (_: any, record: ModuleData) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} className="font-semibold text-grey-500">
          <Checkbox
            checked={selectedModules[record.moduleId] || false}
            onChange={(e) =>
              handleCheckboxChange(
                record.moduleId,
                e.target.checked,
                record.children?.map((child) => child.moduleId)
              )
            }
          />
          <span>{record.moduleName}</span>
        </div>
      ),
    },
  ];

  return (
    <div>
      <Form form={form} onFinish={handleSubmit} layout="vertical">
        <Form.Item
          name="name"
          label="Role Name"
          className="font-semibold text-grey-500"
          rules={[{ required: true, message: 'Please input a role name!' }]}
        >
          <Input placeholder="Enter role name" className="font-normal" />
        </Form.Item>

        <Table columns={columns} dataSource={modulesData} pagination={false} bordered rowKey="moduleId" loading={loading} />

        <div className="flex justify-end gap-2 mt-4">
          <button
            type="submit"
            className="h-10 bg-red-700 text-white hover:bg-red-800 focus:bg-red-800 py-2 px-4 rounded-md font-semibold"
          >
            Save
          </button>
          {/* <Button className="h-10 font-semibold" onClick={() => console.log('Cancel')}>
            Cancel
          </Button> */}
        </div>
      </Form>
    </div>
  );
};

export default EditRole;
