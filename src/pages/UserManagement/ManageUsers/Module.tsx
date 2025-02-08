import { Table, Checkbox, Form, Spin } from "antd";
import { useState, useEffect } from "react";
import featuredFetch from "../../../utils/featured-fetch";

// Define interfaces for better type safety
interface Permission {
  View: number;
  Add: number;
  Edit: number;
  Delete: number;
}

interface Permissions {
  [key: string]: Permission;
}

interface ModuleProps {
  roleIds: number[];
  setIsOpen?: (open: boolean) => void;
  Userid: number;
}

interface Module {
  moduleId: number;
  moduleName: string;
  aView?: number; // Assuming this might exist
  aAdd: number;
  aEdit: number;
  aDelete: number;
  children?: Module[];
  priority?: number;
}

interface TransformedModule {
  key: string;
  name: string;
  permissions: Permission;
  children?: TransformedModule[];
  priority?: number;
}

interface ModuleToSave {
  moduleId: string | undefined;
  aAdd: number;
  aEdit: number;
  aDelete: number;
  aView: number;
  priority: number;
}

const Module = ({ roleIds, setIsOpen = () => {}, Userid }: ModuleProps) => {
  console.log("Userid",Userid)
  const [selectedPermissions, setSelectedPermissions] = useState<Permissions>({});
  const [modules, setModules] = useState<TransformedModule[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  console.log("roleIds", roleIds);

  useEffect(() => {
    fetchModules(roleIds);
  }, [roleIds]);

  const fetchModules = async (roleIdsInput: number[] | { roleids: number[] }) => {
    try {
      setLoading(true);
      const roleIds = Array.isArray(roleIdsInput) ? roleIdsInput : roleIdsInput.roleids;

      if (!Array.isArray(roleIds) || roleIds.length === 0) {
        setLoading(false);
        return;
      }

      const queryString = roleIds.map((id) => `roleIds[]=${id}`).join("&") + `&userId=${Userid}`;
      const response = await featuredFetch<{ status: number; payload: { modules: Module[] }[] }>({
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

      console.log("res", response);

      if (response && response.status === 1 && response.payload.length > 0) {
        const modulesData = response.payload[0].modules; // Extract modules from payload

        const transformedModules = modulesData.map((module: Module): TransformedModule => ({
          key: module.moduleId.toString(),
          name: module.moduleName.trim(), // Trim any extra spaces
          permissions: {
            View: module.aView ?? 0, // Ensure aView is mapped correctly
            Add: module.aAdd,
            Edit: module.aEdit,
            Delete: module.aDelete,
          },
          children: module.children
            ? module.children.map((child: Module): TransformedModule => ({
                key: child.moduleId.toString(),
                name: child.moduleName.trim(),
                permissions: {
                  View: child.aView ?? 0,
                  Add: child.aAdd,
                  Edit: child.aEdit,
                  Delete: child.aDelete,
                },
              }))
            : undefined,
        }));

        setModules(transformedModules);

        const initialPermissions = transformedModules.reduce<Permissions>((acc, module) => {
          acc[module.key] = { ...module.permissions };
          if (module.children) {
            module.children.forEach((child) => {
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

  const handleCheckboxChange = (key: string, permission: keyof Permission) => {
    setSelectedPermissions((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [permission]: prev[key]?.[permission] === 1 ? 0 : 1,
      },
    }));
  };

  const handleSubmit = () => {
    const modulesToSave: ModuleToSave[] = Object.keys(selectedPermissions).map((key) => {
      const modulePermissions = selectedPermissions[key];
      const module = modules.find((m) => m.key === key);

      return {
        moduleId: module?.key,
        aAdd: modulePermissions?.Add || 0,
        aEdit: modulePermissions?.Edit || 0,
        aDelete: modulePermissions?.Delete || 0,
        aView: modulePermissions?.View || 0,
        priority: module?.priority || 10,
      };
    });

    localStorage.setItem("modulePermissions", JSON.stringify(modulesToSave));
    setIsOpen(false);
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
      render: (_: unknown, record: TransformedModule) => (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "50px", marginLeft: "10px" }}>
          {(["View", "Add", "Edit", "Delete"] as const).map((perm) => (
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
          <button className="btn" type="submit">
            Save
          </button>
        </div>
      </Form>
    </div>
  );
};

export default Module;
