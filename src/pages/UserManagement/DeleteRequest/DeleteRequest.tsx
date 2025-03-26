import React, { useState, useEffect } from "react";
import { Table, message } from "antd";
import featuredFetch from "../../../utils/featured-fetch";
import { ApiResult } from "../../../utils/api-common";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";
import { FaBuildingUser } from "react-icons/fa6";
import Permissiondenied from "../../notFound/Permissiondenied";
import { usePermissions } from "../../../utils/helpers";

// interface AddRoleProps {
//   // onSubmit: (values: { name: string; modules: string[] }) => void;
//   editingRole?: { name: string; modules: string[] };
//   setOpen: (open: boolean) => void;
//   fetchRoles: any
// }

const DeleteRequest: React.FC<any> = () => {
  // const [selectedModules, setSelectedModules] = useState<{ [key: string]: boolean }>({});
  const [modulesData, setModulesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { checkPermission } = usePermissions();

  useEffect(() => {
    fetchModules();
  }, []);

  const fetchModules = async () => {
    setLoading(true);
    try {
      const response = await featuredFetch<ApiResult<any> | null>({
        input: "modules/parentChild/list",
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
        setModulesData(response?.payload || []);
      } else {
        message.error(response?.message || "Failed to fetch modules.");
      }
    } catch (error: any) {
      error
        ?.split(",")
        .map((e: string) => e.trim())
        .forEach((err: string) => message.error(err));
    } finally {
      setLoading(false);
    }
  };

  // Recursive function to get all child module IDs
  const getAllChildrenIds = (moduleData: any[]): string[] => {
    let childrenIds: string[] = [];
    moduleData.forEach((module) => {
      childrenIds.push(module.moduleId);
      if (module.children && module.children.length > 0) {
        childrenIds = [...childrenIds, ...getAllChildrenIds(module.children)];
      }
    });
    return childrenIds;
  };

  const columns = [
    {
      title: "Module",
      dataIndex: "moduleName",
      key: "moduleId",
      render: (_: any, record: any) => (
        <div
          style={{ display: "flex", alignItems: "center", gap: "10px" }}
          className="font-semibold text-grey-500"
        >
          <span>{record.moduleName}</span>
        </div>
      ),
    },
  ];

  return (
    <div>
      {checkPermission("modules", "aView") ? (
        <div className="bg-gray-100">
          <h1 className="text-lg font-bold mb-4 flex">
            {" "}
            <FaBuildingUser className="mr-1 mt-[6px] text-[15px]" /> Modules{" "}
          </h1>

          <div className="bg-white p-5 rounded-md shadow-md">
            <div className="flex justify-between items-center mb-4 ">
              {/* Search */}
              {/* <Space>
                <Input
                  placeholder="Search Role"
                  prefix={<SearchOutlined />}
                  className="w-[290px] "
                  // onChange={(e) => setSearchTerm(e.target.value)}
                  allowClear
                />
              </Space> */}
            </div>

            <Table
              // columns={columns}
              columns={columns.map((col: any) => ({
                ...col,
                render: (text: any, record: any) => (
                  <span
                    style={{
                      marginLeft:
                        !record.children || record.children.length === 0
                          ? "24px"
                          : "0px",
                      display: "inline-block",
                    }}
                  >
                    {text}
                  </span>
                ),
              }))}
              dataSource={modulesData}
              pagination={false}
              bordered
              rowKey="moduleId"
              loading={loading}
              expandable={{
                expandRowByClick: true,
                rowExpandable: (record) =>
                  record.children && record.children.length > 0,
                expandIcon: ({ expanded, onExpand, record }) =>
                  record.children && record.children.length > 0 ? (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        onExpand(record, e);
                      }}
                      className="cursor-pointer float-start mr-2"
                    >
                      {expanded ? (
                        <button
                          // icon={<MinusOutlined />}
                          className="text-[10px] !size-4 border-none"
                          style={{
                            background: "transparent",
                            boxShadow: "none",
                            border: "none",
                            outline: "none",
                          }}
                        >
                          {" "}
                          <MinusOutlined />
                        </button>
                      ) : (
                        <button
                          // icon={<PlusOutlined />}
                          className="text-[10px] !size-4 border-none"
                          style={{
                            background: "transparent",
                            boxShadow: "none",
                            border: "none",
                            outline: "none",
                          }}
                        >
                          <PlusOutlined />
                        </button>
                      )}
                    </span>
                  ) : null,
              }}
            />
          </div>
        </div>
      ) : (
        // <p>You do not have permission to view this page.</p>
        <div className="h-full flex justify-center items-center">
          <Permissiondenied />
        </div>
      )}
    </div>
  );
};

export default DeleteRequest;
