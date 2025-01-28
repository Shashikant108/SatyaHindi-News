import React, { useEffect } from 'react';
import { Form, Input, Checkbox, Card, Select, Switch } from 'antd';
import { BoldOutlined, ItalicOutlined, UnderlineOutlined, OrderedListOutlined, UnorderedListOutlined, LinkOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Option } = Select;

interface BlockFormData {
  key: number
  blockNameHindi: string;
  blockNameEnglish: string;
  lastModified: string; 
  storyType: string[];
  dataSources: string[];
  template: string;
  contentCount: string;
  displayLogic: string;
  paged: string;
  description: string;
  codeText: string;
  status: number;  
  visibility: string;
  linkUrl: string;
}

interface EditBlockProps {
  Editdata: BlockFormData | null; // Define the type properly
}

const EditBlock: React.FC<EditBlockProps> = ({ Editdata }) => {
  const [form] = Form.useForm<BlockFormData>();

  useEffect(() => {
    if (Editdata) {
      form.setFieldsValue(Editdata);
    }
  }, [Editdata, form]);

  const storyTypes = [
    { label: 'Regular', value: 'regular' },
    { label: 'Video', value: 'video' },
    { label: 'Photo', value: 'photo' },
    { label: 'Ticker', value: 'ticker' },
  ];

  const dataSources = [
    { hindi: 'अपनी बात', english: 'My World' },
    { hindi: 'अयोध्या विवाद', english: 'Ayodhya Special' },
    { hindi: 'अरुणाचल प्रदेश', english: 'Arunachal Pradesh' },
    { hindi: 'अर्थतंत्र', english: 'Indian Economy' },
  ];

  const onFinish = (values: BlockFormData) => {
    console.log('Form values:', values);
  };

  const EditorToolbar = () => (
    <div className="flex items-center gap-4 p-2 border-b">
      <Select defaultValue="normal" className="w-32">
        <Option value="normal">A Normal text</Option>
      </Select>
      <div className="flex gap-2">
        <button type="button" className="p-1 hover:bg-gray-100 rounded">
          <BoldOutlined />
        </button>
        <button type="button" className="p-1 hover:bg-gray-100 rounded">
          <ItalicOutlined />
        </button>
        <button type="button" className="p-1 hover:bg-gray-100 rounded">
          <UnderlineOutlined />
        </button>
      </div>
      <div className="flex gap-2">
        <button type="button" className="p-1 hover:bg-gray-100 rounded">
          <UnorderedListOutlined />
        </button>
        <button type="button" className="p-1 hover:bg-gray-100 rounded">
          <OrderedListOutlined />
        </button>
        <button type="button" className="p-1 hover:bg-gray-100 rounded">
          <LinkOutlined />
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto p-0">
      <Card className="shadow-lg">
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Form.Item
              label="Block Name (in Hindi)"
              name="blockNameHindi"
              className="font-semibold"
              rules={[{ required: true, message: 'Please enter block name in Hindi' }]}
            >
              <Input placeholder="Enter block name in Hindi" />
            </Form.Item>

            <Form.Item
              label="Block Name (in English)"
              name="blockNameEnglish"
              className="font-semibold"
              rules={[{ required: true, message: 'Please enter block name in English' }]}
            >
              <Input placeholder="Enter block name in English" />
            </Form.Item>
          </div>

          <Form.Item
            label="Story Type"
            name="storyType"
            className="font-semibold"
            rules={[{ required: true, message: 'Please select at least one story type' }]}
          >
            <Checkbox.Group>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {storyTypes.map((type) => (
                  <Checkbox key={type.value} value={type.value}>
                    {type.label}
                  </Checkbox>
                ))}
              </div>
            </Checkbox.Group>
          </Form.Item>

          <Form.Item
            label="Data Source"
            name="dataSources"
            className="font-semibold"
            rules={[{ required: true, message: 'Please select at least one data source' }]}
          >
            <Checkbox.Group>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {dataSources.map((source, index) => (
                  <Checkbox key={index} value={source.hindi}>
                    <div className="space-y-1">
                      <div className="font-medium">{source.hindi}</div>
                      <div className="text-gray-500 text-sm">{source.english}</div>
                    </div>
                  </Checkbox>
                ))}
              </div>
            </Checkbox.Group>
          </Form.Item>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Form.Item label="Template" name="template" className="font-semibold">
              <Select placeholder="Choose one">
                <Option value="template1">Template 1</Option>
                <Option value="template2">Template 2</Option>
              </Select>
            </Form.Item>

            <Form.Item label="Content Count" name="contentCount" className="font-semibold">
              <Select placeholder="1">
                <Option value="1">1</Option>
                <Option value="2">2</Option>
                <Option value="3">3</Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item label="Description" name="description" className="font-semibold">
            <div className="border rounded-md">
              <EditorToolbar />
              <TextArea placeholder="Enter text (Optional)" autoSize={{ minRows: 4 }} className="border-0" />
            </div>
          </Form.Item>

          <Form.Item label="Code Text (Ad Code)" name="codeText" className="font-semibold">
            <TextArea placeholder="Enter code here (Optional)" autoSize={{ minRows: 4 }} />
          </Form.Item>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Form.Item name="status" label="Status" className="font-semibold text-grey-500" valuePropName="checked">
              <Switch className="bg-red-600" />
            </Form.Item>

            <Form.Item label="Visibility" name="visibility" className="font-semibold">
              <Select placeholder="Visible">
                <Option value="visible">Visible</Option>
                <Option value="hidden">Hidden</Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item label="Link URL" name="linkUrl" className="font-semibold">
            <Input placeholder="Enter link URL" />
          </Form.Item>

          <div className="flex justify-end gap-2 mt-4">
            <button className="btn">Update</button>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default EditBlock;
