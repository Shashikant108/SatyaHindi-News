


import { Table, Checkbox, Form, Spin } from "antd";
import { useState, useEffect } from "react";
import featuredFetch from "../../../utils/featured-fetch";
// import React from "react";

// Define interfaces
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
  aView?: number;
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
  moduleId: string;
  aAdd: number;
  aEdit: number;
  aDelete: number;
  aView: number;
  priority: number;
}

const Module = ({ roleIds, setIsOpen = () => {}, Userid }: ModuleProps) => {
  const [selectedPermissions, setSelectedPermissions] = useState<Permissions>({});
  const [modules, setModules] = useState<TransformedModule[]>([]);
  console.log("modules",modules)
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchModules(roleIds);
  }, [roleIds]);

  const fetchModules = async (roleIdsInput: number[]) => {
    try {
      setLoading(true);
      if (!Array.isArray(roleIdsInput) || roleIdsInput.length === 0) {
        setLoading(false);
        return;
      }

      const queryString = roleIdsInput.map((id) => `roleIds[]=${id}`).join("&") + `&userId=${Userid}`;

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

      if (response && response.status === 1 && response.payload.length > 0) {
        const modulesData: Module[] = response.payload
          .flatMap((item:any) => item.modules)
          .filter((module:any, index:any, self:any) => index === self.findIndex((m:any) => m.moduleId === module.moduleId));

        const transformedModules = modulesData.map((module) => ({
          key: module.moduleId.toString(),
          name: module.moduleName.trim(),
          permissions: {
            View: module.aView ?? 0,
            Add: module.aAdd,
            Edit: module.aEdit,
            Delete: module.aDelete,
          },
          priority: module.priority || 10,
        }));

        setModules(transformedModules);

        // Auto-select modules where at least one permission is set
        const preSelectedPermissions: Permissions = {};
        transformedModules.forEach((module) => {
          const hasPermission = Object.values(module.permissions).some((value) => value === 1);
          if (hasPermission) {
            preSelectedPermissions[module.key] = module.permissions;
          }
        });

        setSelectedPermissions(preSelectedPermissions);
      } else {
        setModules([]);
      }
    } catch (error) {
      console.error("Error fetching modules:", error);
    } finally {
      setLoading(false);
    }
  };

  // const handleCheckboxChange = (key: string, permission: keyof Permission) => {
  //   setSelectedPermissions((prev) => {
  //     const updatedPermissions = {
  //       ...prev,
  //       [key]: {
  //         ...prev[key],
  //         [permission]: prev[key]?.[permission] === 1 ? 0 : 1,
  //       },
  //     };

  //     // Check if any permission is enabled, and auto-check module
  //     const hasAnyPermission = Object.values(updatedPermissions[key]).some((val) => val === 1);
  //     if (!hasAnyPermission) {
  //       delete updatedPermissions[key];
  //     }

  //     return updatedPermissions;
  //   });
  // };

  const handleModuleCheckboxChange = (key: string) => {
    setSelectedPermissions((prev) => {
      const newPermissions = { ...prev };
  
      if (newPermissions[key]) {
        delete newPermissions[key]; // Uncheck module and remove all permissions
      } else {
        newPermissions[key] = { View: 1, Add: 0, Edit: 0, Delete: 0 }; // Select module with View checked
      }
  
      return newPermissions;
    });
  };
  
  const handleCheckboxChange = (key: string, permission: keyof Permission) => {
    setSelectedPermissions((prev) => {
      const updatedPermissions = {
        ...prev,
        [key]: {
          ...prev[key],
          [permission]: prev[key]?.[permission] === 1 ? 0 : 1,
        },
      };
  
      // **Agar "View" ko uncheck karein, toh module bhi uncheck ho jaye aur sabhi permissions bhi**
      if (permission === "View" && updatedPermissions[key].View === 0) {
        delete updatedPermissions[key]; // Poora module remove kar diya
      }
  
      // **Agar koi bhi (Add, Edit, Delete) select ho, to "View" aur module bhi check ho**
      if (permission !== "View") {
        updatedPermissions[key].View = 1;
      }
  
      return updatedPermissions;
    });
  };
  
  
  // const handleCheckboxChange = (key: string, permission: keyof Permission) => {
  //   setSelectedPermissions((prev) => {
  //     const updatedPermissions = {
  //       ...prev,
  //       [key]: {
  //         ...prev[key],
  //         [permission]: prev[key]?.[permission] === 1 ? 0 : 1,
  //       },
  //     };
  
  //     // **Agar "View" ko uncheck karein, toh sabhi permissions bhi uncheck ho jayein**
  //     if (permission === "View" && updatedPermissions[key].View === 0) {
  //       updatedPermissions[key] = { View: 0, Add: 0, Edit: 0, Delete: 0 };
  //     }
  
  //     // **Agar koi bhi (Add, Edit, Delete) select ho, to "View" aur module bhi check ho**
  //     if (permission !== "View") {
  //       updatedPermissions[key].View = 1;
  //     }
  
  //     return updatedPermissions;
  //   });
  // };
  
  
  // const handleCheckboxChange = (key: string, permission: keyof Permission) => {
  //   setSelectedPermissions((prev) => {
  //     const updatedPermissions = {
  //       ...prev,
  //       [key]: {
  //         ...prev[key],
  //         [permission]: prev[key]?.[permission] === 1 ? 0 : 1,
  //       },
  //     };
  
  //     // Agar koi bhi (Add, Edit, Delete) select ho, to Module aur View dono check ho jayein
  //     if (permission !== "View") {
  //       updatedPermissions[key].View = 1;
  //     }
  
  //     return updatedPermissions;
  //   });
  // };
  
  // const handleModuleCheckboxChange = (key: string) => {
  //   setSelectedPermissions((prev) => {
  //     const newPermissions = { ...prev };

  //     if (newPermissions[key]) {
  //       delete newPermissions[key]; // Uncheck module and remove permissions
  //     } else {
  //       const module = modules.find((m) => m.key === key);
  //       if (module) {
  //         newPermissions[key] = { ...module.permissions }; // Check module and add permissions
  //       }
  //     }

  //     return newPermissions;
  //   });
  // };

  const handleSubmit = () => {
    const modulesToSave: ModuleToSave[] = Object.keys(selectedPermissions).map((key) => ({
      moduleId: key,
      aView: selectedPermissions[key].View,
      aAdd: selectedPermissions[key].Add,
      aEdit: selectedPermissions[key].Edit,
      aDelete: selectedPermissions[key].Delete,
      priority: modules.find((m) => m.key === key)?.priority || 10,
    }));

    localStorage.setItem("modulePermissions", JSON.stringify(modulesToSave));
    setIsOpen(false);
    console.log("Modules to save:", modulesToSave);
  };

  const columns = [
    {
      title: "Module Name",
      dataIndex: "name",
      key: "name",
      render: (text: any, record: any) => (
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Checkbox
            checked={!!selectedPermissions[record.key]}
            onChange={() => handleModuleCheckboxChange(record.key)}
          />
          {text}
        </div>
      ),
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
      <h3 className="text-lg font-bold mb-4">Modules Permissions</h3>
      <Form name="module-permissions" layout="vertical" onFinish={handleSubmit}>
        {loading ? (
          <Spin />
        ) : (
          <Table columns={columns} dataSource={modules} pagination={false} bordered
           className="border rounded-md "
          rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
          />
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
