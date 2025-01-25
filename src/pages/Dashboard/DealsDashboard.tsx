import React from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function DealsDashboard() {




  const updates = [
    { title: "Post Published", date: "2025-01-23" },
    { title: "New Comment Added", date: "2025-01-22" },
    { title: "Page Updated", date: "2025-01-21" },
  ];


  type Deal = {
    dealName: string;
    stage: string;
    dealValue: string;
    probability: string;
    status: 'Won' | 'Lost';
  };

  const deals: Deal[] = [
    { dealName: 'Collins', stage: 'Conversation', dealValue: '$04,51,000', probability: '85%', status: 'Lost' },
    { dealName: 'Konopelski', stage: 'Pipeline', dealValue: '$14,51,000', probability: '56%', status: 'Won' },
    { dealName: 'Adams', stage: 'Won', dealValue: '$12,51,000', probability: '15%', status: 'Won' },
    { dealName: 'Schumm', stage: 'Lost', dealValue: '$51,000', probability: '45%', status: 'Lost' },
    { dealName: 'Wisozk', stage: 'Follow Up', dealValue: '$67,000', probability: '5%', status: 'Won' },
  ];
  const healthStatus = [
    { label: "CPU Usage", value: "65%" },
    { label: "Memory Usage", value: "70%" },
    { label: "Disk Space", value: "85%" },
  ];

  const data = [
    { name: "Jan", visits: 400, sales: 240 },
    { name: "Feb", visits: 300, sales: 139 },
    { name: "Mar", visits: 200, sales: 980 },
    { name: "Apr", visits: 278, sales: 390 },
  ];

  return (
    <>

      <div className="min-h-screen bg-gray-100 ">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="col-span-1 lg:col-span-2">



            <div className=" bg-gray-100 ">
              <div className="bg-white rounded-lg shadow-md p-4 max-w-4xl mx-auto">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold">Recent content update</h2>
                  <button className="text-gray-600 text-sm">Last 30 days ▾</button>
                </div>
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-gray-100 text-left text-sm">
                      <th className="py-2 px-4">Deal Name</th>
                      <th className="py-2 px-4">Stage</th>
                      <th className="py-2 px-4">Deal Value</th>
                      <th className="py-2 px-4">Probability</th>
                      <th className="py-2 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deals.map((deal, index) => (
                      <tr
                        key={index}
                        className={`text-sm ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                      >
                        <td className="py-2 px-4 font-medium">{deal.dealName}</td>
                        <td className="py-2 px-4">{deal.stage}</td>
                        <td className="py-2 px-4">{deal.dealValue}</td>
                        <td className="py-2 px-4">{deal.probability}</td>
                        <td className="py-2 px-4">
                          <span
                            className={`px-2 py-1 rounded text-white text-xs font-semibold ${deal.status === 'Won' ? 'bg-green-500' : 'bg-red-500'
                              }`}
                          >
                            {deal.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>



          </div>
          <div className="p-4 bg-white shadow rounded">
            <h2 className="text-lg font-bold mb-4">System Health</h2>
            <ul>
              {healthStatus.map((status, index) => (
                <li
                  key={index}
                  className="flex justify-between py-2 border-b last:border-b-0"
                >
                  <span>{status.label}</span>
                  <span className="font-semibold">{status.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>




        <div className="mt-4  ">
          <div className="p-4 bg-white shadow rounded ">
            <h2 className="text-lg font-bold mb-4">Site Statistics</h2>
            <BarChart width={600} height={300} data={data}>
              <CartesianGrid stroke="#f5f5f5" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="visits" fill="#8884d8" barSize={30} />
              <Bar dataKey="sales" fill="#82ca9d" barSize={30} />
            </BarChart>
          </div>
        </div>
      </div>

    </>
  )
}
