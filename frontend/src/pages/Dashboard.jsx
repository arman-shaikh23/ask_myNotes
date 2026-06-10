import React, { useEffect, useState } from 'react';
import { LayoutDashboard, FileText, MessageSquare, DollarSign } from 'lucide-react';
import api from '../services/api';
import Loader from '../components/Loader';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPdfs: 0,
    totalChats: 0,
    totalCost: 0,
    totalTokens: 0
  });
  const [chats, setChats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [pdfRes, chatRes] = await Promise.all([
          api.get('/pdf/list'),
          api.get('/chat/history')
        ]);

        const pdfList = pdfRes.data.notes || [];
        const chatHistory = chatRes.data.chats || [];

        const totalCost = chatHistory.reduce((sum, chat) => sum + (parseFloat(chat.cost) || 0), 0);
        const totalTokens = chatHistory.reduce((sum, chat) => sum + (parseInt(chat.tokens) || 0), 0);

        setStats({
          totalPdfs: pdfList.length,
          totalChats: chatHistory.length,
          totalCost: totalCost.toFixed(6),
          totalTokens: totalTokens
        });

        setChats(chatHistory);
      } catch (error) {
        console.error('Failed to fetch dashboard data', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex-1 flex justify-center items-center h-[calc(100vh-4rem)]">
        <Loader />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950 p-6 md:p-10 h-[calc(100vh-4rem)]">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center space-x-3 mb-8">
          <LayoutDashboard className="w-8 h-8 text-primary" />
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Dashboard</h1>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total PDFs</p>
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalPdfs}</h3>
              </div>
              <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl text-blue-600 dark:text-blue-400">
                <FileText size={24} />
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Chats</p>
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalChats}</h3>
              </div>
              <div className="bg-purple-100 dark:bg-purple-900/30 p-3 rounded-xl text-purple-600 dark:text-purple-400">
                <MessageSquare size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Tokens Used</p>
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{stats.totalTokens.toLocaleString()}</h3>
              </div>
              <div className="bg-orange-100 dark:bg-orange-900/30 p-3 rounded-xl text-orange-600 dark:text-orange-400">
                <span className="font-bold text-xl leading-none">T</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total AI Cost</p>
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white">${stats.totalCost}</h3>
              </div>
              <div className="bg-emerald-100 dark:bg-emerald-900/30 p-3 rounded-xl text-emerald-600 dark:text-emerald-400">
                <DollarSign size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Chat History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
              <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-900/50 dark:text-gray-400">
                <tr>
                  <th scope="col" className="px-6 py-4">Date</th>
                  <th scope="col" className="px-6 py-4">Question</th>
                  <th scope="col" className="px-6 py-4">Tokens</th>
                  <th scope="col" className="px-6 py-4">Est. Cost</th>
                </tr>
              </thead>
              <tbody>
                {chats.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center">
                      No chat history found. Start asking questions!
                    </td>
                  </tr>
                ) : (
                  chats.map((chat) => (
                    <tr key={chat.id} className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">
                        {new Date(chat.date).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 truncate max-w-xs">
                        {chat.question}
                      </td>
                      <td className="px-6 py-4">
                        {chat.tokens.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-emerald-600 dark:text-emerald-400 font-medium">
                        ${parseFloat(chat.cost).toFixed(6)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
