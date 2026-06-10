import React from 'react';
import { useNavigate } from 'react-router-dom';
import PDFUploader from '../components/PDFUploader';
import { FileText, Search, Zap } from 'lucide-react';

const Home = () => {
  const navigate = useNavigate();

  const handleUploadSuccess = () => {
    // Navigate to chat after successful upload
    setTimeout(() => {
      navigate('/chat');
    }, 1500);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
        
        <div className="text-center mb-16 animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-4">
            Chat with your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-emerald-500">PDF Notes</span>
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Upload your study materials, research papers, or any PDF document and instantly get answers to your questions using advanced AI.
          </p>
        </div>

        <div className="mb-20 animate-slide-up">
          <PDFUploader onUploadSuccess={handleUploadSuccess} />
        </div>

        <div className="grid md:grid-cols-3 gap-8 text-center animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mx-auto mb-4">
              <FileText size={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">1. Upload</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Upload any PDF document. Your files are processed instantly.
            </p>
          </div>
          
          <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Search size={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">2. Search</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Ask questions naturally. The system finds the most relevant information.
            </p>
          </div>
          
          <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center mx-auto mb-4">
              <Zap size={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">3. Generate</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Get AI-generated answers based strictly on your notes, complete with source citations.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Home;
