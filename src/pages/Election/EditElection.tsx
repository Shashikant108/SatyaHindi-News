
import { Form, Select, Input } from 'antd';

export default function EditElection(electionData:any) {

    const [form] = Form.useForm();
    const { Option } = Select;

    console.log(electionData)

    const handleFinish = (values: any) => {
        console.log("Form Submitted: ", values);
    };

    return (
        <div>
            <h2 className="py-2 rounded-md mb-8 text-red-600 font-semibold"
            >Edit Election</h2>

            <Form form={form} layout="vertical" onFinish={handleFinish} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        name="electionNameHindi"
                        label="Election Name (In Hindi)"
                        rules={[{ required: true, message: "Please enter election name in Hindi" }]}
                    >
                        <Input placeholder="Election name in Hindi" className="w-full" />
                    </Form.Item>

                    <Form.Item
                        name="electionNameEnglish"
                        label="Election Name (In English)"
                        rules={[{ required: true, message: "Please enter election name in English" }]}
                    >
                        <Input placeholder="Election name in English" className="w-full" />
                    </Form.Item>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Form.Item
                        name="electionType"
                        label="Election Type"
                        rules={[{ required: true, message: "Please select election type" }]}
                    >
                        <Select placeholder="Select election type" className="w-full">
                            <Option value="Vidhaan Sabha">Vidhaan Sabha</Option>
                            <Option value="Lok Sabha">Lok Sabha</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="year"
                        label="Year"
                        rules={[{ required: true, message: "Please enter year" }]}
                    >
                        <Input placeholder="2025" type="number" className="w-full" />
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        name="state"
                        label="State"
                        rules={[{ required: true, message: "Please select a state" }]}
                    >
                        <Select placeholder="Choose one" className="w-full">
                            <Option value="UP">Uttar Pradesh</Option>
                            <Option value="MH">Maharashtra</Option>
                            <Option value="RJ">Rajasthan</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="status"
                        label="Status"
                        rules={[{ required: true, message: "Please select status" }]}
                    >
                        <Select placeholder="Select status" className="w-full">
                            <Option value="Offline">Offline</Option>
                            <Option value="Online">Online</Option>
                        </Select>
                    </Form.Item>
                </div>

                <Form.Item>
                    <button type="button" className="btn">
                        Save
                    </button>
                </Form.Item>
            </Form>
        </div>
    )
}
