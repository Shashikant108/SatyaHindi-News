import { useState, useEffect } from "react";
import { Table, Input, Drawer, Spin, message } from "antd";
import {
  SearchOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import React from "react";
import { parseAsInteger, parseAsString, useQueryState } from "nuqs";
import { createQueryString } from "../../../../utils/helpers";
import featuredFetch from "../../../../utils/featured-fetch";
// import { ApiResult } from "../../../../utils/api-common";
import { SiNginxproxymanager } from "react-icons/si";
import ManageSeo from "./ManageSeo";
import { ImageWithFallback } from "../../../../components/ImageWithFallback";


interface BoardMember {
  key: string;
  id: number;
  name: string;
  nameLng: string;
  designation: string;
  shortExperience: string;
  media: string;
  slug: string;
  body: string;
  createdOn: string;
  createdBy: string;
}

const Board = () => {
  const [data, setData] = useState<BoardMember[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [pageSize, setPageSize] = useQueryState("pageSize",parseAsInteger.withDefault(50));
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));
  const [searchText, setSearchText] = useQueryState("search", parseAsString.withDefault("") );
  const [inputSearchText, setInputSearchText] = useState("");
        const [editdata, setEditData] = useState<any>(null);

  useEffect(() => {
    setInputSearchText(searchText);
  }, [searchText]);

  const handleSearch = () => {
    setSearchText(inputSearchText);
    setPage(1);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchText, page, pageSize]);

  const fetchData = async () => {
    const query = createQueryString({
      page: page,
      recPerPage: pageSize,
      q: searchText,
    });
    try {
      const response = await featuredFetch({
        input: `static/bod/list?${query}`,
        init: {
          method: "GET",
          headers: {
            source: "web-admin",
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
          },
        },
      });

      if (response.status === 1) {
        const boardMembers = response.payload.data.map((item: any) => ({
          key: item.ID.toString(),
          id: item.ID,
          name: item.name,
          nameLng: item.nameLng,
          designation: item.designation,
          shortExperience: item.shortExperience,
          media: item.media,
          slug: item.slug,
          body: item.body,
          createdOn: item.createdOn,
          createdBy: item.createdBy,
        }));

        setData(boardMembers);
        setTotalRecords(response.payload.paginationInfo.total);
      }
    } catch (error:any) {
      message.error("Error fetching board members:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Open drawer for Add or Edit
  const handleDrawerOpen = (content: "ManageSeo", record?: any) => {
    console.log(content, record);
    // setDrawerContent(content);
    setEditData(record || null);
    setOpen(true);
  };



  const columns: ColumnsType<BoardMember> = [
    {
      title: "S. No",
      dataIndex: "serial",
      key: "serial",
      width: "8%",
      render: (_: any, __: BoardMember, index: number) => (page - 1) * pageSize + index + 1,
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      width: "60%",
      render: (_text: string, record: BoardMember) => (
        <div className="flex items-center gap-4">
          {/* <img
            src={record.media || "https://upload.wikimedia.org/wikipedia/commons/9/99/Sample_User_Icon.png"}
            alt="Board Member"
            className="w-9 h-9 rounded-md object-cover"
          /> */}
          {/* <UserImageWithFallback src={record.media} alt={'Directors'}  />
          <div>
            <div className="text-gray-500 font-semibold">{record.nameLng}</div>
            <div className="text-gray-500 text-sm">{record.name}</div>
          </div>
        </div> */}
             <ImageWithFallback src={record.media} alt={'Editorial'} className="w-20 h-20 object-cover rounded-md" />
                             <div>
                               <div className="text-gray-500 font-semibold">{record.nameLng}</div>
                               <div className="text-gray-500 text-sm">{record.name}</div>
                               <div className="text-blue-600 text-xs">{record.designation}</div>
                               <div className="text-blue-600 text-xs">{record.shortExperience}</div>
                             </div>
                           </div>
      ),
    },
    {
      title: "Action",
      key: "action",
      width: "10%",
      align: "center",
      render: (_, record) => (
        <div className="flex justify-center">
          <SiNginxproxymanager
            size={20}
            className="text-gray-600 hover:text-red-500 cursor-pointer"
            onClick={() => handleDrawerOpen("ManageSeo", record)}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <h1 className="text-lg font-bold mb-4">Board of Directors Meta Tag</h1>

      <div className="bg-gray-100 p-5 rounded-md shadow-md">
        <div className="flex justify-between items-center mb-6">
          <Input
            placeholder="Search here"
            prefix={<SearchOutlined />}
            className="w-[302px]"
            value={inputSearchText}
            onChange={(e) => {
              setInputSearchText(e.target.value);
              if (!e.target.value) {
                setSearchText("");
                setPage(1);
              }
            }}
            onKeyPress={handleKeyPress}
            allowClear
          />
        </div>

        {loading ? (
          <Spin className="flex justify-center w-full" />
        ) : (
          <Table
            columns={columns}
            dataSource={data}
            pagination={{
              current: page,
              pageSize: pageSize,
              total: totalRecords,
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50", "100"],
              showTotal: (total, range) => `Showing ${range[0]}-${range[1]} of ${total} records`,
              onChange: (newPage, newSize) => {
                setPage(newPage);
                setPageSize(newSize!);
              },
            }}
            rowClassName={(_, index) => (index % 2 === 0 ? "bg-gray-50" : "bg-white")}
            className="border rounded-md"
          />
        )}
      </div>
      <Drawer width="52%" onClose={() => setOpen(false)} open={open}>
            <ManageSeo
              editdata={editdata}
              setOpen={setOpen}
              open={open}
              fetchPages={fetchData}
            />
          </Drawer>
    </div>
  );
};

export default Board;


