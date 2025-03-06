import React, { useState } from 'react';
// import { SearchOutlined, PlusCircleOutlined, MoreOutlined, FilterOutlined, CalendarOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { Button } from 'antd';
// import type { ColumnsType } from 'antd/es/table';
import BoardOfDirectors from './Board-of-Directors/Board';
import EditorialBoard from './Editorial/Index';
import StaticPage from './Staticpage/Index'

// TypeScript Interfaces for Static Pages
interface StaticPage {
  id: number;
  title: string;
  category: string;
  lastUpdated: string;
  status: 'Draft' | 'Published' | 'Archived';
}



const Static: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'staticPages' | 'boardOfDirectors' | 'editorialBoard'>('staticPages');
  // const [searchTerm, setSearchTerm] = useState<string>('');

  const renderContent = () => {
    switch(activeTab) {
      case 'staticPages':
        return <StaticPage />;
      case 'boardOfDirectors':
        return <BoardOfDirectors />;
      case 'editorialBoard':
        return <EditorialBoard />;
      default:
        return <StaticPage />;
    }
  };

//   const StaticPagesList: React.FC = () => {
//     const filteredPages = mockStaticPages.filter(page => 
//       page.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//       page.category.toLowerCase().includes(searchTerm.toLowerCase())
//     );

//     const columns: ColumnsType<StaticPage> = [
//       {
//         title: 'Page Title',
//         dataIndex: 'title',
//         key: 'title',
//         render: (text) => <div className="font-medium text-gray-900">{text}</div>
//       },
//       {
//         title: 'Category',
//         dataIndex: 'category',
//         key: 'category'
//       },
//       {
//         title: 'Last Updated',
//         dataIndex: 'lastUpdated',
//         key: 'lastUpdated',
//         render: (text) => (
//           <div className="flex items-center gap-2">
//             <CalendarOutlined className="text-gray-500" />
//             {text}
//           </div>
//         )
//       },
//       {
//         title: 'Status',
//         dataIndex: 'status',
//         key: 'status',
//         render: (status) => {
//           const badgeColors = {
//             'Draft': 'yellow',
//             'Published': 'green',
//             'Archived': 'default'
//           };
//           return <Badge status={badgeColors[status]} text={status} />;
//         }
//       },
//       {
//         title: 'Actions',
//         key: 'actions',
//         align: 'right',
//         render: () => (
//           <Button type="text" icon={<MoreOutlined />} />
//         )
//       }
//     ];

//     return (
//       <div className="p-6">
//         <div className="flex justify-between items-center mb-6">
//           <Space>
//             <Input 
//               prefix={<SearchOutlined className="text-gray-400" />}
//               placeholder="Search static pages" 
//               className="w-64"
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//             />
//             <Button icon={<FilterOutlined />}>Filters</Button>
//           </Space>
//           <Button type="primary" icon={<PlusCircleOutlined />}>
//             Add Page
//           </Button>
//         </div>

//         <Table 
//           columns={columns} 
//           dataSource={filteredPages} 
//           rowKey="id"
//           className="bg-white shadow rounded-lg"
//         />
//       </div>
//     );
//   };

  return (
<div className="flex h-screen bg-white">
  {/* Sidebar */}
  <div className="border-r flex flex-col items-start py-6 space-y-2 px-4" style={{ width: "20%" }}>
  <Button 
    type="text"
    block
    className={`text-left px-4 py-2 rounded-lg transition-all duration-300 cursor-pointer ${
      activeTab === 'staticPages' 
        ? "bg-[#FCE9E6] !text-red-500 font-semibold" 
        : "text-gray-600 font-semibold hover:bg-[#FCE9E6] hover:text-red-500"
    }`}
    onClick={() => setActiveTab('staticPages')}
  >
    Static Pages
  </Button>
  <Button 
    type="text"
    block
    className={`text-left px-4 py-2 rounded-lg transition-all duration-300 cursor-pointer ${
      activeTab === 'boardOfDirectors' 
        ? "bg-[#FCE9E6] !text-red-500 font-semibold" 
        : "text-gray-600 hover:bg-[#FCE9E6] hover:text-red-500 font-semibold"
    }`}
    onClick={() => setActiveTab('boardOfDirectors')}
  >
    Board of Directors
  </Button>
  <Button 
    type="text"
    block
    className={`text-left px-4 py-2 rounded-lg transition-all duration-300 cursor-pointer ${
      activeTab === 'editorialBoard' 
        ? "bg-[#FCE9E6] !text-red-500 font-semibold" 
        : "text-gray-600 hover:bg-[#FCE9E6] hover:text-red-500 font-semibold"
    }`}
    onClick={() => setActiveTab('editorialBoard')}
  >
    Editorial Board
  </Button>
</div>


  {/* Main Content */}
  <div className="flex-grow overflow-auto p-6" style={{ width: "80%" }}>
    {renderContent()}
  </div>
</div>


  
  );
};

export default Static;