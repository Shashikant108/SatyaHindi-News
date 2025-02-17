
import { Form, Select, Input } from 'antd';
import { useEffect, useState } from 'react';
import { createQueryString } from '../../utils/helpers';
import featuredFetch from '../../utils/featured-fetch';
import { ApiResult } from '../../utils/api-common';

export default function EditElection(electionData: any, { onClose }: { onClose: () => void }) {
    const [electionTypes, setElectionTypes] = useState<{ electionID: number; elctionName: string; }[]>([]);
    const [states, setStates] = useState<{ statesID: number; statesName: string; }[]>([]);
    const [status, setStatus] = useState<{ statusID: number; statusName: string; }[]>([]);

    const [form] = Form.useForm();

    console.log(electionData)

    const handleFinish = (values: any) => {
        console.log("Form Submitted: ", values);
    };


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


    useEffect(() => {
        fetchElectionTypes()
        fetchStates()
        fetchStatus()
    }, [onClose]);


    return (
        <div>
            <h2 className="py-2 rounded-md mb-8 text-red-600 font-semibold"
            >Edit Election</h2>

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
                        <Select placeholder="Select election type">
                            {electionTypes.map((election) => (
                                <Select.Option key={election.electionID} value={election.electionID}>
                                    {election.elctionName}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="year"
                        label="Year"
                        rules={[{ required: true, message: "Please select a year" }]}
                    >
                        <Select placeholder="Select Year" className="w-full">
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
                        <Input placeholder="Number of seats" type="number" className="w-full" />
                    </Form.Item>

                    <Form.Item
                        name="majorityMark"
                        label="Majority Mark"
                        rules={[{ required: true, message: "Please enter majority mark" }]}
                    >
                        <Input placeholder="Seats for majority" type="number" className="w-full" />
                    </Form.Item>
                </div>
                {/* Third row with State and Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        name="state"
                        label="State"
                        rules={[{ required: true, message: "Please select a state" }]}

                    >
                        <Select placeholder="Select  State">
                            {states.map((states) => (
                                <Select.Option key={states.statesID} value={states.statesID}>
                                    {states.statesName}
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
                    <button type="button" className="btn" >
                        Save
                    </button>
                </Form.Item>
            </Form>
        </div>
    )
}
