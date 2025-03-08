import React, { useState } from 'react';
import BoardOfDirectors from './Board-of-Directors/Board';
import EditorialBoard from './Editorial/Index';
import StaticPage from './Staticpage/Index'
import { ProfileOutlined, ReadOutlined, TeamOutlined } from '@ant-design/icons';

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


  return (
<div className="flex h-screen bg-white">
  {/* Sidebar */}
  <div className="border-r flex flex-col items-start py-6 space-y-2 px-2" style={{ width: "18%" }}>
  <button 
    // type="text"
    // block
    className={`text-left px-5 py-2 rounded-lg transition-all duration-300 cursor-pointer w-full ${
      activeTab === 'staticPages' 
        ? "bg-[#FCE9E6] !text-red-500 font-semibold" 
        : "text-gray-600 font-semibold hover:bg-[#FCE9E6] hover:text-red-500 w-full"
    }`}
    onClick={() => setActiveTab('staticPages')}
  >
   <ProfileOutlined/> Static Pages
  </button>
  <div className="w-full h-[1px]  bg-gradient-to-r from-white via-indigo-200 to-white"></div>
  <button 
    // type="text"
    // block
    className={`text-left px-5 py-2 rounded-lg transition-all duration-300 cursor-pointer w-full ${
      activeTab === 'boardOfDirectors' 
        ? "bg-[#FCE9E6] !text-red-500 font-semibold" 
        : "text-gray-600 hover:bg-[#FCE9E6] hover:text-red-500 font-semibold"
    }`}
    onClick={() => setActiveTab('boardOfDirectors')}>
   <TeamOutlined/> Board of Directors
  </button>
  <div className="w-full h-[0.25px]  bg-gradient-to-r from-white via-indigo-200 to-white"></div>
  <button 
    // type="text"
    // block
    className={`text-left px-5 py-2 rounded-lg transition-all duration-300 cursor-pointer w-full ${
      activeTab === 'editorialBoard' 
        ? "bg-[#FCE9E6] !text-red-500 font-semibold" 
        : "text-gray-600 hover:bg-[#FCE9E6] hover:text-red-500 font-semibold"
    }`}
    onClick={() => setActiveTab('editorialBoard')}
  >
  <ReadOutlined/>  Editorial Board
  </button>
</div>

  {/* Main Content */}
  <div className="flex-grow overflow-auto p-6" style={{ width: "82%" }}>
    {renderContent()}
  </div>
</div> 
  );
};

export default Static;