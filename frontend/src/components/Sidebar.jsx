import React, { useEffect, useState } from 'react';
import { FileText, Trash2, PlusCircle, AlertCircle, LayoutDashboard, MessageSquare } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const Sidebar = ({ isMobileOpen, setIsMobileOpen }) => {
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const location = useLocation();

  const fetchNotes = async () => {
    try {
      const response = await api.get('/pdf/list');
      if (response.data.success) {
        setNotes(response.data.notes);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
    const interval = setInterval(fetchNotes, 10000); 
    return () => clearInterval(interval);
  }, []);

  const deleteNote = async (id, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const response = await api.delete(`/pdf/${id}`);
      if (response.data.success) {
        toast.success('PDF deleted');
        setNotes(notes.filter(n => n.id !== id));
      }
    } catch (error) {
      toast.error('Failed to delete PDF');
    }
  };

  return (
    <div className={`
      fixed inset-y-0 left-0 z-40 w-64 bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 
      transform transition-transform duration-300 ease-in-out flex flex-col pt-16
      ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0 md:static md:pt-0'}
    `}>
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex-shrink-0 flex flex-col gap-2">
        <Link 
          to="/" 
          onClick={() => setIsMobileOpen(false)}
          className="flex items-center justify-center w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-primary dark:hover:border-primary text-gray-800 dark:text-gray-200 font-medium py-2 px-4 rounded-lg shadow-sm transition-all text-sm group"
        >
          <PlusCircle size={16} className="mr-2 text-primary group-hover:scale-110 transition-transform" />
          Upload New Note
        </Link>
      </div>

      {/* Main Navigation */}
      <div className="px-3 py-4 border-b border-gray-200 dark:border-gray-800 space-y-1">
        <Link 
          to="/dashboard"
          onClick={() => setIsMobileOpen(false)}
          className={`flex items-center px-3 py-2.5 rounded-lg transition-colors text-sm font-medium
            ${location.pathname === '/dashboard' ? 'bg-blue-50 text-primary dark:bg-blue-900/20 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
        >
          <LayoutDashboard size={18} className="mr-3 opacity-80" />
          Dashboard
        </Link>
        <Link 
          to="/chat"
          onClick={() => setIsMobileOpen(false)}
          className={`flex items-center px-3 py-2.5 rounded-lg transition-colors text-sm font-medium
            ${location.pathname === '/chat' ? 'bg-blue-50 text-primary dark:bg-blue-900/20 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
        >
          <MessageSquare size={18} className="mr-3 opacity-80" />
          Chat Session
        </Link>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2 mt-2">
          Your PDF Library
        </h3>
        
        {isLoading ? (
          <div className="px-2 py-4 space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse flex space-x-3">
                <div className="rounded-md bg-gray-200 dark:bg-gray-700 h-10 w-full"></div>
              </div>
            ))}
          </div>
        ) : notes.length === 0 ? (
          <div className="px-2 py-8 text-center text-gray-500 dark:text-gray-400">
            <AlertCircle size={24} className="mx-auto mb-2 opacity-50" />
            <p className="text-sm">No notes uploaded yet.</p>
          </div>
        ) : (
          notes.map(note => (
            <div 
              key={note.id}
              className="group flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <div className="flex items-center overflow-hidden">
                <FileText size={16} className="shrink-0 mr-3 opacity-70" />
                <span className="truncate">{note.fileName}</span>
              </div>
              <button 
                onClick={(e) => deleteNote(note.id, e)}
                className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all focus:outline-none"
                aria-label="Delete note"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))
        )}
      </div>
      
      <div className="p-4 border-t border-gray-200 dark:border-gray-800 text-xs text-center text-gray-500 flex-shrink-0">
        Ask My Notes v1.1.0
      </div>
    </div>
  );
};

export default Sidebar;
