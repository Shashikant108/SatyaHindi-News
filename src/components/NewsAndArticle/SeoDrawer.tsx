import React, { useState, useEffect } from "react";
import { Drawer, Form, Input, Select, message } from "antd";
import { debounce } from 'lodash';
import featuredFetch from "../../utils/featured-fetch";
import { ApiResult } from "../../utils/api-common";
import { createQueryString } from "../../utils/helpers";

interface SeoDrawerProps {
    visible: boolean;
    onClose: () => void;
    articleID: any;
    refreshArticles?: () => void; // Make this optional with ?
}

interface TagOption {
    label: string;
    value: string;
}

const SeoDrawer: React.FC<SeoDrawerProps> = ({ visible, onClose, articleID, refreshArticles }) => {
    const [form] = Form.useForm();
    const [tags, setTags] = useState<TagOption[]>([]);
    const [selectedTags, setSelectedTags] = useState<TagOption[]>([]);
    const [searchText, setSearchText] = useState("");
    const [loading, setLoading] = useState(false);

    const debouncedFetchTags = debounce((searchText: string) => {
        fetchTags(searchText);
    }, 500);

    const fetchTags = async (searchText: string) => {
        if (searchText.length < 3) {
            setTags([]);
            return;
        }
        setLoading(true);
        const query = createQueryString({ q: searchText });

        try {
            const response = await featuredFetch({
                input: `tags/list/basic?${query}`,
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
                const tagOptions = response.payload.map((tag: any) => ({
                    label: tag.name,
                    value: tag.ID.toString(),
                }));
                setTags(tagOptions);
            } else {
                setTags([]);
            }
        } catch (error: any) {
            setTags([]);
        }
        setLoading(false);
    };

    // const filteredTags = tags.filter(
    //     (tag) => tag.label.toLowerCase() !== searchText.trim().toLowerCase()
    // );

    const filteredTags = tags.filter(
  (tag) =>
    !selectedTags.some(
      (selected) =>
        selected.label.toLowerCase() === tag.label.toLowerCase()
    )
);


    const handleSaveSEO = async () => {
        try {
            const values = await form.validateFields();
            const token = localStorage.getItem("CMS_TOKEN");

            if (!token) {
                message.error("Authentication failed. Please log in again.");
                return;
            }

            if (!articleID) {
                message.error("No valid article selected for SEO update");
                return;
            }

            const processedTags = values.tags?.map((tag: any) => {
                if (typeof tag === "string") {
                    return tag;
                }
                return tag.label || tag.value;
            });

            const requestData = {
                metaTitle: values.metaTitle,
                metaDesc: values.metaDescription || null,
                metaKeyword: values.keywords || [],
                metaStandout: values.standout ?? null,
                tags: processedTags || []
            };

            const apiUrl = `article/${articleID}/update/seo`;

            const response = await featuredFetch<ApiResult<any>>({
                input: apiUrl,
                init: {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                    body: JSON.stringify(requestData),
                },
            });

            if (response?.status === 1) {
                message.success(response.message || "SEO data updated successfully!");
                onClose();
                if (refreshArticles) { // Only call if it exists
                    refreshArticles();
                }
                setSelectedTags([])
                form.resetFields()
            } else {
                message.error(
                    response?.message || "Something went wrong. Please try again."
                );
            }
        } catch (error: any) {
            error
                .map((e: string) => e.trim())
                .forEach((err: any) => {
                    message.open({
                        content: err,
                        type: "error",
                    });
                });
        }
    };

    useEffect(() => {
        if (visible && articleID) {
            fetchArticleSeoDetails();
        }
        if (!visible) {
            form.resetFields();
            setSelectedTags([]);
        }
    }, [visible, articleID]);

    const fetchArticleSeoDetails = async () => {
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `article/${articleID}/seo`,
                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                },
            });

            if (response?.status === 1 && response?.payload) {
                const seoData = response.payload[0];

                form.setFieldsValue({
                    url: seoData.slug || null,
                    metaTitle: seoData.metaTitle || null,
                    keywords: seoData.metaKeyword || null,
                    metaDescription: seoData.metaDesc || null,
                    standout: seoData.metaStandout !== null ? seoData.metaStandout : undefined,
                });

                if (seoData.tags?.length) {
                    const prefilledTags = seoData.tags.map((tag: string) => ({
                        label: tag,
                        value: tag,
                    }));
                    form.setFieldsValue({ tags: prefilledTags });
                    setSelectedTags(prefilledTags);
                }
            }
        } catch (error: any) {
            console.error('Error fetching SEO details:', error);
        }
    };

    return (
        <Drawer
            placement="right"
            width="50%"
            onClose={onClose}
            open={visible}
            maskClosable={false}
        >
            <div className="">
                <div className="text-red-600 mb-5 font-semibold">Manage SEO</div>

                <Form
                    form={form}
                    layout="vertical"
                    initialValues={{
                        standout: "No",
                    }}
                >
                    <Form.Item label="Page URL" name="url">
                        <Input disabled placeholder="" />
                    </Form.Item>

                    <div className='grid grid-cols-2 gap-4'>
                        <Form.Item label="Meta Title" name="metaTitle">
                            <Input placeholder="Enter meta title" />
                        </Form.Item>

                        <Form.Item label="Is standout article?" name="standout">
                            <Select>
                                <Select.Option value={1}>Yes</Select.Option>
                                <Select.Option value={0}>No</Select.Option>
                            </Select>
                        </Form.Item>
                    </div>

                    <Form.Item label="Description" name="metaDescription">
                        <Input placeholder="Enter description" />
                    </Form.Item>

                    <Form.Item label="Keywords" name="keywords">
                        <Select
                            mode="tags"
                            tokenSeparators={[","]}
                            placeholder="Enter keywords and type Comma to make tag"
                            showSearch
                            onInputKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    e.stopPropagation();
                                }
                            }}
                        />
                    </Form.Item>

                    <Form.Item label="Tags (Only English)" name="tags">
                        <Select
                            mode="tags"
                            showSearch
                            placeholder="Type at least 3 letters... (only in english) and type Comma to make tag"
                            value={selectedTags?.map((tag) => ({
                                label: tag.label,
                                value: tag.value,
                            }))}
                            labelInValue
                            onChange={(value: any) => {
                                const processedValues = value.map((item: any) => {
                                    const existingTag = tags.find((tag) => tag.value === item.value);
                                    if (!existingTag && item.value) {
                                        return {
                                            label: item.value,
                                            value: `new-${item.value}`,
                                        };
                                    }
                                    return item;
                                });

                                setSelectedTags(processedValues);
                                setSearchText("");
                                setTags([]);
                            }}
                            onSearch={(value) => {
                                setSearchText(value);
                                debouncedFetchTags(value);
                            }}
                            options={searchText ? filteredTags : tags}
                            filterOption={false}
                            tokenSeparators={[',']}
                            onInputKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    e.stopPropagation();
                                }
                            }}
                            loading={loading}
                            notFoundContent={searchText.length < 3 ? null : undefined}
                        />
        
                    </Form.Item>

                    <Form.Item>
                        <div className="flex justify-start">
                            <button className="btn" onClick={handleSaveSEO}>
                                Save
                            </button>
                        </div>
                    </Form.Item>
                </Form>
            </div>
        </Drawer>
    );
};

export default SeoDrawer;