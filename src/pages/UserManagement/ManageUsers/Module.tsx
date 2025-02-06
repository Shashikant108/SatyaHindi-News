import { Table, Checkbox, Form, Spin } from "antd";
import { useState, useEffect } from "react";
import featuredFetch from "../../../utils/featured-fetch";


type Permissions = {
  [key: string]: {
    [permission: string]: boolean;
  };
};

interface ModuleProps {
  roleIds: number[];
  setIsOpen?: (open: boolean) => void; // Optional function prop
  Userid: number;
}

const Module = ({ roleIds, setIsOpen, Userid }: ModuleProps) => {

  const [selectedPermissions, setSelectedPermissions] = useState<Permissions>({});
  const [modules, setModules] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  // const [permission, setPermission] = useState()
  // console.log("permission",permission)

  useEffect(() => {
    fetchModules(roleIds);
  }, [roleIds]);




const fetchModules = async (roleIdsInput: { roleids: number[] } | number[] | undefined) => {
  try {
      setLoading(true);
      const roleIds = Array.isArray(roleIdsInput) ? roleIdsInput : roleIdsInput?.roleids;

      if (!Array.isArray(roleIds) || roleIds.length === 0) {
          setLoading(false);
          return;
      }

      // const queryString = roleIds.map((id) => `roleIds[]=${id}`).join("&");
      const queryString = roleIds.map((id) => `roleIds[]=${id}`).join("&") + `&userId=${Userid}`;
      const response = await featuredFetch<{ status: number; payload: any[] } | null>({
          input: `user/role/modules?${queryString}`,
          init: {
              method: "GET",
              headers: {
                  source: "web-admin",
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
              },
          },
      });

      if (response && response.status === 1) {
          const transformModules = response.payload.map((module: any) => ({
              key: module.moduleId.toString(),
              name: module.moduleName,
              permissions: {
                  View: module.isView,
                  Add: module.isAdd,
                  Edit: module.isEdit,
                  Delete: module.isDelete,
              },
              children: module.children ? module.children.map((child: any) => ({
                  key: child.moduleId.toString(),
                  name: child.moduleName,
                  permissions: {
                      View: child.isView,
                      Add: child.isAdd,
                      Edit: child.isEdit,
                      Delete: child.isDelete,
                  },
              })) : [],
          }));

          setModules(transformModules);

          // Initialize selectedPermissions state
          const initialPermissions = transformModules.reduce((acc: any, module: any) => {
              acc[module.key] = { ...module.permissions };
              if (module.children) {
                  module.children.forEach((child: any) => {
                      acc[child.key] = { ...child.permissions };
                  });
              }
              return acc;
          }, {});

          setSelectedPermissions(initialPermissions);
      }
  } catch (error) {
      console.error("Error fetching modules:", error);
  } finally {
      setLoading(false);
  }
};

const handleCheckboxChange = (key: string, permission: string) => {
  setSelectedPermissions((prev:any) => ({
      ...prev,
      [key]: {
          ...prev[key],
          [permission]: prev[key]?.[permission] === 1 ? 0 : 1,  // Toggle between 0 and 1
      },
  }));
};
const handleSubmit = () => {
  const modulesToSave = Object.keys(selectedPermissions).map((key) => {
      const modulePermissions = selectedPermissions[key];
      const module = modules.find((m) => m.key === key); // Find the module by key

      return {
          moduleId: module?.key,
          aAdd: modulePermissions?.Add || 0,
          aEdit: modulePermissions?.Edit || 0,
          aDelete: modulePermissions?.Delete || 0,
          aView: modulePermissions?.View || 0,
          aFull: modulePermissions?.Add && modulePermissions?.Edit && modulePermissions?.Delete && modulePermissions?.View ? 1 : 0, // Set aFull to 1 if all permissions are 1
          priority: module?.priority || 10, // Default to 10 if no priority is set
      };
  });
  localStorage.setItem("modulePermissions", JSON.stringify(modulesToSave));
  setIsOpen(false)
  // setPermission(modulesToSave)

  console.log("Modules to save:", modulesToSave);
};


  const columns = [
    {
        title: "Module Name",
        dataIndex: "name",
        key: "name",
    },
    {
        title: "Permissions",
        key: "permissions",
        render: (_: any, record: any) => (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                {["View", "Add", "Edit", "Delete"].map((perm) => (
                    <Checkbox
                        key={perm}
                        onChange={() => handleCheckboxChange(record.key, perm)}
                        checked={selectedPermissions[record.key]?.[perm] === 1} 
                    >
                        {perm}
                    </Checkbox>
                ))}
            </div>
        ),
    },
];
  return (
    <div>
      <h3 className="text-lg font-bold mb-4">Module Permissions</h3>
      <Form name="module-permissions" layout="vertical" onFinish={handleSubmit}>
        {loading ? (
          <Spin />
        ) : (
          <Table columns={columns} dataSource={modules} pagination={false} bordered />
        )}
        <div className="flex justify-end gap-2 mt-4">
          <button className="btn">Save</button>
        </div>
      </Form>
    </div>
  );
};

export default Module;
