
import { Form, Select, Input, notification } from 'antd';
import featuredFetch from '../../../utils/featured-fetch';
import { ApiResult } from '../../../utils/api-common';
import { useEffect, useState } from 'react';
import { createQueryString } from '../../../utils/helpers';

interface AddElectionProps {
    setIsDrawerOpen: (open: boolean) => void;  // Function to control drawer state
    fetchElections: () => void;  // Function to fetch elections
    form: any
}

export default function AddElection({ form, setIsDrawerOpen, fetchElections }: AddElectionProps) {
    // const [loading, setLoading] = useState<boolean>(false);
    const [electionTypes, setElectionTypes] = useState<{ electionID: number; elctionName: string; }[]>([]);
    const [states, setStates] = useState<{ statesID: number; statesName: string; }[]>([]);
    const [status, setStatus] = useState<{ statusID: number; statusName: string; }[]>([]);


    // Handle form submission
    const handleFinish = (values: any) => {
        console.log("Form Submitted: ", values);
    };

    // Handle Save button click
    const handleSave = async () => {

        try {

            // Validate form fields
            const values = await form.validateFields();

            // Get authentication token from local storage
            const token = localStorage.getItem("CMS_TOKEN");
            if (!token) {
                notification.error({
                    message: "Authentication failed. Please log in again.",
                    placement: "top",
                });
                return;
            }

            // Prepare the request data based on the form values
            let requestData = {
                title: values.electionNameEnglish, // Election title in English
                titleLng: values.electionNameHindi, // Election title in Hindi
                electionType: values.electionType,// Type of election (Vidhaan Sabha, Lok Sabha)
                year: values.year, // Year of election
                totalSeats: values.totalSeats, // Total number of seats
                majoritySeats: values.majorityMark, // Number of seats required for majority
                stateId: values.state, // ID of the selected state
                status: values.status, // Status (Online, Offline)
            };

            console.log("📤 Sending Data:", requestData);

            // Make the API request to add the election
            const response = await featuredFetch<ApiResult<any>>({
                input: "election/add",
                init: {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        source: "web-admin",
                    },
                    body: JSON.stringify(requestData),
                },
            });

            // Handle API response
            if (response?.status === 1) {
                notification.success({
                    message: response.message || "Election added successfully!",
                    placement: "top",
                });

                setIsDrawerOpen(false)
                form.resetFields();
                fetchElections()

            } else {
                notification.error({
                    message: "Failed to add election",
                    description: response?.message || "Something went wrong. Please try again.",
                    placement: "top",
                });
            }
        } catch (error) {
            console.error("❌ Error:", error);
            notification.error({
                message: "An unexpected error occurred",
                placement: "top",
            });
        }
    };

    useEffect(() => {
        fetchElectionTypes()
        fetchStates()
        fetchStatus()

    }, [setIsDrawerOpen(true)]);

    useEffect(() => {
        return () => {
            form.resetFields(); // Drawer band hone par form reset kare
        };
    }, []);




    const fetchStates = async () => {
        try {
            const query = createQueryString({
                page: 1,
                recPerPage: 500,
                // q: search,
                orderBy: "asc",
            });

            const response = await featuredFetch<ApiResult<any>>({
                input: `master-data/list/indian-states?${query}`,
                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                },
            });


            // console.log(response, "estate type")

            if (response && response.status === 1 && response.payload) {
                const fetchStatesData = response.payload.data.map((states: any) => ({
                    statesID: states.ID,
                    statesName: states.name,
                }));

                setStates(fetchStatesData)
            } else {
                console.error("Failed to fetch statesdata.");
            }
        } catch (error) {
            console.error("Error fetching statesdata:", error);
        }
    };



    const fetchElectionTypes = async () => {
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `election/types`,
                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                },
            });

            // console.log(response, "eletion type")

            if (response && response.status === 1 && response.payload) {
                const fetchElectionData = response.payload.map((elction: any) => ({
                    electionID: elction.key,
                    elctionName: elction.label,
                }));
                setElectionTypes(fetchElectionData)
            } else {
                console.error("Failed to fetch electiontypes.");
            }
        } catch (error) {
            console.error("Error fetching electiontypes:", error);
        }
    };



    const fetchStatus = async () => {
        try {
            const response = await featuredFetch<ApiResult<any>>({
                input: `election/status`,
                init: {
                    method: "GET",
                    headers: {
                        source: "web-admin",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("CMS_TOKEN")}`,
                    },
                },
            });

            // console.log(response, "statusaadfgcb")

            if (response && response.status === 1 && response.payload) {
                const fetchStatusData = response.payload.map((status: any) => ({
                    statusID: status.key,
                    statusName: status.label,
                }));

                setStatus(fetchStatusData)
            } else {
                console.error("Failed to fetch status.");
            }
        } catch (error) {
            console.error("Error fetching status:", error);
        }
    };



    return (
        <div>
            <h2 className="py-2 rounded-md mb-8 text-red-600 font-semibold">Add New Election</h2>

            {/* Form for adding election */}
            <Form form={form} layout="vertical" onFinish={handleFinish} className="space-y-4">
                {/* First row with Election Name in Hindi and English */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        name="electionNameHindi"
                        label="Name (In Hindi)"
                        rules={[{ required: true, message: "Please enter election name in Hindi" }]}
                    >
                        <Input placeholder="Election name in Hindi" className="w-full" />
                    </Form.Item>

                    <Form.Item
                        name="electionNameEnglish"
                        label="Name (In English)"
                        rules={[{ required: true, message: "Please enter election name in English" }]}
                    >
                        <Input placeholder="Election name in English" className="w-full" />
                    </Form.Item>
                </div>

                {/* Second row with Election Type, Year, Total Seats, and Majority Mark */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

                    <Form.Item
                        label="  Election Type"
                        name="electionType"
                        rules={[{ required: true, message: "Please select election type" }]}
                    >
                        <Select placeholder="Select election type" 
                          allowClear
                          showSearch
                          optionFilterProp="children"
                          filterOption={(input: string, option: any) =>
                              option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                          }
                        >
                            {electionTypes.map((election) => {
                                return (
                                    <Select.Option key={election.electionID} value={election.electionID}>
                                        {election.elctionName}
                                    </Select.Option>
                                )
                            })}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="year"
                        label="Year"
                        rules={[{ required: true, message: "Please select a year" }]}
                    >
                        <Select placeholder="Select Year" className="w-full"
                          allowClear
                          showSearch
                          optionFilterProp="children"
                          filterOption={(input: string, option: any) =>
                              option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                          }>
                            {Array.from({ length: new Date().getFullYear() - 2000 + 1 }, (_, index) => 2000 + index).map((year) => (
                                <Select.Option key={year} value={year}>
                                    {year}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="totalSeats"
                        label="Total Seats"
                        rules={[{ required: true, message: "Please enter total seats" }]}
                    >
                        <Input placeholder="Number of seats" type="number" className="w-full" min="0" // Prevents negative values
                            onChange={(e) => {
                                const value = Number(e.target.value);
                                if (value < 0) {
                                    e.target.value = "0"; // Reset to 0 if negative
                                }
                            }} />
                    </Form.Item>

                    <Form.Item
                        name="majorityMark"
                        label="Majority Mark"
                        rules={[{ required: true, message: "Please enter majority mark" }]}
                    >
                        <Input placeholder="Seats for majority" type="number" className="w-full" min="0" // Prevents negative values
                            onChange={(e) => {
                                const value = Number(e.target.value);
                                if (value < 0) {
                                    e.target.value = "0"; // Reset to 0 if negative
                                }
                            }} />
                    </Form.Item>
                </div>
                {/* Third row with State and Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        name="state"
                        label="State"
                        rules={[{ required: true, message: "Please select a state" }]}

                    >
                        <Select placeholder="Select  State"
                          allowClear
                          showSearch
                          optionFilterProp="children"
                          filterOption={(input: string, option: any) =>
                              option?.children?.toString().toLowerCase().includes(input.toLowerCase())
                          }>
                            {states.map((state) => (
                                <Select.Option key={state.statesID} value={state.statesID}>
                                    {state.statesName}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>
                    <Form.Item
                        name="status"
                        label="Status"
                        rules={[{ required: true, message: "Please select status" }]}
                    >
                        <Select placeholder="Select  Status">
                            {status.map((status) => (
                                <Select.Option key={status.statusID} value={status.statusID}>
                                    {status.statusName}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                </div>
                {/* Save Button */}
                <Form.Item>
                    <button type="button" className="btn" onClick={handleSave}>
                        Save
                    </button>
                </Form.Item>
            </Form>
        </div>
    );
}