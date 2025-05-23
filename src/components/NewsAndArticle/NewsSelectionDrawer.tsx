import React from 'react';
import { Drawer, Input, Select, Space, DatePicker, Pagination, Table, } from 'antd';
import dayjs from 'dayjs';

interface NewsSelectionDrawerProps {
  drawerType: any;
  drawerVisible: boolean;
  activeDrawerFieldId: string | null;
  search: Record<string, string>;
  page: Record<string, number>;
  pageSize: Record<string, number>;
  category: Record<string, string>;
  author: Record<string, string>;
  startDate: Record<string, string>;
  endDate: Record<string, string>;
  storyTypeFilter: Record<any, any>;
  data: Record<string, any[]>;
  totalRecords: Record<string, number>;
  selectedVideosMap: Record<string, any[]>;
  categories: any[];
  writerDropdown: any[];
  storyType: any[];

  resetFilters: (fieldId: string) => void;
  setData: React.Dispatch<React.SetStateAction<Record<string, any[]>>>;
  setPage: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  setPageSize: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  setDrawerVisible: (visible: boolean) => void;
  setActiveDrawerFieldId: (id: string | null) => void;
  setDrawerType: (type: any) => void;
  setSearch: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setCategory: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setAuthor: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setStoryTypeFilter: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  setSelectedVideosMap: React.Dispatch<React.SetStateAction<Record<string, any[]>>>;

  fetchArticles: (
    fieldId: string,
    page: number,
    pageSize: number,
    search: string,
    category: string,
    author: string,
    startDate: string,
    endDate: string,
    storyType?: string
  ) => void;
  handleStoriesDateChange: (fieldId: string, dates: any, type: string | null) => void;
  getColumns: (fieldId: string) => any[];
  getEmbedUrl: (url: string) => string;
}

const NewsSelectionDrawer: React.FC<NewsSelectionDrawerProps> = ({
  drawerType,
  drawerVisible,
  activeDrawerFieldId,
  search,
  page,
  pageSize,
  category,
  author,
  startDate,
  endDate,
  storyTypeFilter,
  data,
  totalRecords,
  selectedVideosMap,
  categories,
  writerDropdown,
  storyType,
  resetFilters,
  setData,
  setPage,
  setPageSize,
  setDrawerVisible,
  setActiveDrawerFieldId,
  setDrawerType,
  setSearch,
  setCategory,
  setAuthor,
  setStoryTypeFilter,
  setSelectedVideosMap,
  fetchArticles,
  handleStoriesDateChange,
  getColumns,
  getEmbedUrl,
}) => {


  const handleCloseDrawer = (e: any) => {
    e.preventDefault();

    if (activeDrawerFieldId) {
      resetFilters(activeDrawerFieldId);

      setData(prev => {
        const newData = { ...prev };
        delete newData[activeDrawerFieldId];
        return newData;
      });

      setPage(prev => {
        const newPage = { ...prev };
        delete newPage[activeDrawerFieldId];
        return newPage;
      });

      setPageSize(prev => {
        const newPageSize = { ...prev };
        delete newPageSize[activeDrawerFieldId];
        return newPageSize;
      });
    }
    setDrawerVisible(false);
    setActiveDrawerFieldId(null);
    setDrawerType(null);
  };

  return (
    <Drawer
      title={drawerType === "video-news" ? "Select Video News" : "Select Related News"}
      placement="right"
      width="65%"
      // onClose={() => {
      //   if (activeDrawerFieldId) {
      //     resetFilters(activeDrawerFieldId);

      //     // Clear cached articles data for this field
      //     setData(prev => {
      //       const newData = { ...prev };
      //       delete newData[activeDrawerFieldId];
      //       return newData;
      //     });

      //     setPage(prev => {
      //       const newPage = { ...prev };
      //       delete newPage[activeDrawerFieldId];
      //       return newPage;
      //     });

      //     setPageSize(prev => {
      //       const newPageSize = { ...prev };
      //       delete newPageSize[activeDrawerFieldId];
      //       return newPageSize;
      //     });
      //   }
      //   setDrawerVisible(false);
      //   setActiveDrawerFieldId(null);
      //   setDrawerType(null);
      // }}

      onClose={handleCloseDrawer}

      open={drawerVisible}
      maskClosable={false}
    // closable={false}
    >
      {activeDrawerFieldId && (
        <>
          <div className="flex justify-between items-center mb-4">
            <Input
              className='w-[32%]'
              placeholder="Search here"
              value={search[activeDrawerFieldId] || ""}
              onChange={(e) => {
                const value = e.target.value;
                setSearch((prev) => ({ ...prev, [activeDrawerFieldId]: value }));
                setPage((prev) => ({ ...prev, [activeDrawerFieldId]: 1 }));
                if (value === "") {
                  fetchArticles(
                    activeDrawerFieldId,
                    1,
                    pageSize[activeDrawerFieldId] || 10,
                    "",
                    category[activeDrawerFieldId],
                    author[activeDrawerFieldId] || "",
                    startDate[activeDrawerFieldId] || "",
                    endDate[activeDrawerFieldId] || "",
                    drawerType === "video-news" ? 3 : storyTypeFilter[activeDrawerFieldId]
                  );
                }
              }}
              onPressEnter={() => {
                fetchArticles(
                  activeDrawerFieldId,
                  1,
                  pageSize[activeDrawerFieldId] || 10,
                  search[activeDrawerFieldId] || "",
                  category[activeDrawerFieldId],
                  author[activeDrawerFieldId] || "",
                  startDate[activeDrawerFieldId] || "",
                  endDate[activeDrawerFieldId] || "",
                  drawerType === "video-news" ? 3 : storyTypeFilter[activeDrawerFieldId]
                );
              }}
              allowClear
              onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
            />
            <DatePicker.RangePicker
              format="DD-MM-YYYY"
              onChange={(dates) => handleStoriesDateChange(activeDrawerFieldId, dates, drawerType)}
              value={
                startDate[activeDrawerFieldId] && endDate[activeDrawerFieldId]
                  ? [
                    dayjs(startDate[activeDrawerFieldId], "DD-MM-YYYY"),
                    dayjs(endDate[activeDrawerFieldId], "DD-MM-YYYY"),
                  ]
                  : null
              }
              allowClear
            />
          </div>

          {/* Filters */}
          <Space className="grid grid-cols-3 gap-4 mb-4">
            <Select
              placeholder="Choose Category"
              allowClear
              className="w-full"
              value={category[activeDrawerFieldId] || undefined}
              onChange={(newCategory) => {
                setCategory((prev) => ({ ...prev, [activeDrawerFieldId]: newCategory || "" }));
                setPage((prev) => ({ ...prev, [activeDrawerFieldId]: 1 }));
                fetchArticles(
                  activeDrawerFieldId,
                  1,
                  pageSize[activeDrawerFieldId] || 10,
                  search[activeDrawerFieldId] || "",
                  newCategory || "",
                  author[activeDrawerFieldId] || "",
                  startDate[activeDrawerFieldId] || "",
                  endDate[activeDrawerFieldId] || "",
                  drawerType === "video-news" ? 3 : storyTypeFilter[activeDrawerFieldId]
                );
              }}
              showSearch
              filterOption={(input: any, option: any) =>
                option?.children?.toString().toLowerCase().includes(input.toLowerCase())
              }
            >
              {categories.map((cat) => (
                <Select.Option key={cat.ID} value={cat.ID}>
                  {cat.name}
                </Select.Option>
              ))}
            </Select>

            <Select
              placeholder="Choose Author"
              allowClear
              className="w-full"
              value={author[activeDrawerFieldId] || undefined}
              onChange={(newAuthor) => {
                setAuthor((prev) => ({ ...prev, [activeDrawerFieldId]: newAuthor || "" }));
                setPage((prev) => ({ ...prev, [activeDrawerFieldId]: 1 }));
                fetchArticles(
                  activeDrawerFieldId,
                  1,
                  pageSize[activeDrawerFieldId] || 10,
                  search[activeDrawerFieldId] || "",
                  category[activeDrawerFieldId] || "",
                  newAuthor || "",
                  startDate[activeDrawerFieldId] || "",
                  endDate[activeDrawerFieldId] || "",
                  drawerType === "video-news" ? 3 : storyTypeFilter[activeDrawerFieldId]
                );
              }}
              showSearch
              filterOption={(input: any, option: any) =>
                option?.children?.toString().toLowerCase().includes(input.toLowerCase())
              }
            >
              {writerDropdown.map((writer) => (
                <Select.Option key={writer.ID} value={writer.ID}>
                  {writer.name}
                </Select.Option>
              ))}
            </Select>

            {drawerType !== "video-news" && (
              <Select
                placeholder="Choose Story Type"
                allowClear
                className="w-full"
                value={storyTypeFilter[activeDrawerFieldId] || undefined}
                onChange={(newStoryType) => {
                  setStoryTypeFilter((prev) => ({ ...prev, [activeDrawerFieldId]: newStoryType || "" }));
                  setPage((prev) => ({ ...prev, [activeDrawerFieldId]: 1 }));
                  fetchArticles(
                    activeDrawerFieldId,
                    1,
                    pageSize[activeDrawerFieldId] || 10,
                    search[activeDrawerFieldId] || "",
                    category[activeDrawerFieldId] || "",
                    author[activeDrawerFieldId] || "",
                    startDate[activeDrawerFieldId] || "",
                    endDate[activeDrawerFieldId] || "",
                    newStoryType
                  );
                }}
                showSearch
                filterOption={(input: any, option: any) =>
                  option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                }
              >
                {storyType?.map((strtype) => (
                  <Select.Option key={strtype.storyTypeID} value={strtype.storyTypeID}>
                    <span className="text-sm">{strtype.storyTypeNameHindi}</span>
                    <span className="text-xs ml-1 font-semibold">({strtype.storyTypeName})</span>
                  </Select.Option>
                ))}
              </Select>
            )}
          </Space>

          {drawerType === "video-news" ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {(data[activeDrawerFieldId] || []).map((articles) => (
                  <div
                    title={articles.titleLng}
                    key={articles.id}
                    className="relative rounded p-2 bg-white border shadow-sm flex flex-col"
                  >
                    <input
                      type="checkbox"
                      className="absolute top-3 left-3 z-10 w-4 h-4 cursor-pointer"
                      checked={
                        (selectedVideosMap[activeDrawerFieldId] || []).some(
                          (video) => video.id === articles.id.toString()
                        )
                      }
                      onChange={(e) => {
                        e.stopPropagation();
                        const checked = e.target.checked;

                        const videoObj = {
                          id: articles.id.toString(),
                          title: articles.titleLng,
                          url: articles.url,
                          video: articles.video,
                          image: articles.picture,
                          heroVideoHTML: articles.heroVideoHTML,
                          storyType: articles.storyType
                        };

                        setSelectedVideosMap((prev) => {
                          const currentList = prev[activeDrawerFieldId] || [];
                          const alreadySelected = currentList.some(
                            (video) => video.id === videoObj.id
                          );

                          const updatedList = checked
                            ? alreadySelected
                              ? currentList
                              : [...currentList, videoObj]
                            : currentList.filter((video) => video.id !== videoObj.id);

                          return {
                            ...prev,
                            [activeDrawerFieldId]: updatedList,
                          };
                        });
                      }}
                    />

                    {articles.video ? (
                      <div className="relative w-full pt-[56%] rounded overflow-hidden bg-black">
                        <iframe
                          src={getEmbedUrl(articles.video)}
                          title="Video player"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          className="absolute top-0 left-0 w-full h-full"
                        />
                      </div>
                    ) : null}

                    <div
                      className="mt-2 text-sm text-gray-800 font-semibold truncate"
                      title={articles.titleLng}
                    >
                      {articles.titleLng}
                    </div>

                    <div className="text-xs text-gray-600 mt-1 flex justify-between">
                      <span>{articles.categoryNameLng}</span>
                      <span>{articles.publishedDate}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className='mt-10 flex justify-center items-center'>
                <Pagination
                  className=""
                  current={page[activeDrawerFieldId] || 1}
                  pageSize={pageSize[activeDrawerFieldId] || 10}
                  total={totalRecords[activeDrawerFieldId] || 0}
                  showSizeChanger
                  onChange={(newPage, newSize) => {
                    setPage((prev) => ({ ...prev, [activeDrawerFieldId]: newPage }));
                    setPageSize((prev) => ({ ...prev, [activeDrawerFieldId]: newSize }));
                    fetchArticles(
                      activeDrawerFieldId,
                      newPage,
                      newSize,
                      search[activeDrawerFieldId] || "",
                      category[activeDrawerFieldId] || "",
                      author[activeDrawerFieldId] || "",
                      startDate[activeDrawerFieldId] || "",
                      endDate[activeDrawerFieldId] || "",
                      drawerType === "video-news" ? 3 : storyTypeFilter[activeDrawerFieldId]
                    );
                  }}
                />
              </div>
            </>
          ) : (
            <Table
              className="border rounded-md"
              columns={getColumns(activeDrawerFieldId)}
              dataSource={data[activeDrawerFieldId] || []}
              rowKey="id"
              pagination={{
                current: page[activeDrawerFieldId] || 1,
                pageSize: pageSize[activeDrawerFieldId] || 10,
                total: totalRecords[activeDrawerFieldId] || 0,
                showSizeChanger: true,
                onChange: (newPage, newSize) => {
                  setPage((prev) => ({ ...prev, [activeDrawerFieldId]: newPage }));
                  setPageSize((prev) => ({ ...prev, [activeDrawerFieldId]: newSize }));
                  fetchArticles(
                    activeDrawerFieldId,
                    newPage,
                    newSize,
                    search[activeDrawerFieldId] || "",
                    category[activeDrawerFieldId] || "",
                    author[activeDrawerFieldId] || "",
                    startDate[activeDrawerFieldId] || "",
                    endDate[activeDrawerFieldId] || "",
                    storyTypeFilter[activeDrawerFieldId]
                  );
                },
              }}
              rowClassName={(_, index) => (index % 2 !== 0 ? "bg-gray-100" : "bg-white")}
            />
          )}
        </>
      )}

      <button
        className='btn mt-3'
        onClick={(e) => handleCloseDrawer(e)}
      >
        Save
      </button>

    </Drawer>
  );
};

export default NewsSelectionDrawer;