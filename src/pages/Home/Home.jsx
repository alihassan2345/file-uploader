import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../../firebase/config';
import Navbar from '../../components/common/Navbar';
import { 
  FileText, 
  Image as ImageIcon, 
  Download, 
  Eye, 
  ArrowRight,
  Filter,
  ArrowUpDown,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const Home = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const categories = ['All', 'Notes', 'Books', 'Assignments', 'Images', 'Others'];
  const types = ['All', 'pdf', 'image'];

  useEffect(() => {
    const q = query(collection(db, 'files'), orderBy('uploadedAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const filesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setFiles(filesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredFiles = files.filter(file => {
    const matchesSearch = (file.name || '').toLowerCase().includes((searchTerm || '').toLowerCase());
    const matchesCategory = categoryFilter === 'All' || file.category === categoryFilter;
    const matchesType = typeFilter === 'All' || file.fileType === typeFilter;
    return matchesSearch && matchesCategory && matchesType;
  }).sort((a, b) => {
    const timeA = a.uploadedAt?.seconds || 0;
    const timeB = b.uploadedAt?.seconds || 0;
    if (sortBy === 'newest') return timeB - timeA;
    if (sortBy === 'oldest') return timeA - timeB;
    return 0;
  });

  return (
    <div className="pt-20">
      <Navbar onSearchChange={setSearchTerm} />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 px-4">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[1000px] bg-primary-500/5 rounded-full blur-3xl -z-10" />
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm font-bold mb-6">
              Production-Ready Library System
            </span>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-8 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-primary-600 to-slate-900 dark:from-white dark:via-primary-400 dark:to-white">
              The Hub for Your PDFs & Images
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-400 mb-10 leading-relaxed">
              Browse, preview, and download your personal collection of notes, assignments, and images with ease.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <a href="#browse" className="bg-primary-600 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-xl shadow-primary-500/40 hover:bg-primary-700 transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                Start Browsing <ArrowRight size={20} />
              </a>
              <div className="bg-white dark:bg-slate-900 px-8 py-4 rounded-2xl font-bold text-lg border border-slate-200 dark:border-slate-800 flex items-center gap-4">
                <div className="flex flex-col items-center">
                  <span className="text-primary-600 leading-none">{files.length}</span>
                  <span className="text-xs text-slate-500 uppercase">Files</span>
                </div>
                <div className="w-px h-8 bg-slate-200 dark:bg-slate-800" />
                <div className="flex flex-col items-center">
                  <span className="text-primary-600 leading-none">
                    {files.filter(f => f.fileType === 'pdf').length}
                  </span>
                  <span className="text-xs text-slate-500 uppercase">PDFs</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Browse Section */}
      <section id="browse" className="max-w-7xl mx-auto px-4 pb-20">
        <div className="glass-morphism p-6 rounded-3xl mb-12 flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3 bg-slate-100 dark:bg-slate-900/50 p-1 rounded-2xl">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  categoryFilter === cat 
                    ? 'bg-white dark:bg-slate-800 text-primary-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <Filter size={16} />
              <span>Type:</span>
              <select 
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-transparent border-none focus:ring-0 cursor-pointer font-bold text-slate-900 dark:text-white"
              >
                {types.map(t => <option key={t} value={t}>{t === 'pdf' ? 'PDF' : t === 'image' ? 'Image' : t}</option>)}
              </select>
            </div>
            
            <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
              <ArrowUpDown size={16} />
              <span>Sort:</span>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-none focus:ring-0 cursor-pointer font-bold text-slate-900 dark:text-white"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="glass-card rounded-3xl h-[400px] animate-pulse">
                <div className="bg-slate-200 dark:bg-slate-800 h-48 rounded-t-3xl mb-4" />
                <div className="px-6 space-y-3">
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-3xl mb-6 text-slate-400">
              <Search size={40} />
            </div>
            <h3 className="text-2xl font-bold mb-2">No files found</h3>
            <p className="text-slate-500">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            <AnimatePresence mode='popLayout'>
              {filteredFiles.map((file) => (
                <motion.div
                  key={file.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="glass-card group rounded-[2rem] overflow-hidden"
                >
                  <div className="relative aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    {file.fileType === 'pdf' ? (
                      <div className="w-full h-full flex items-center justify-center bg-red-50 dark:bg-red-950/20 text-red-500">
                        <FileText size={64} className="group-hover:scale-110 transition-transform duration-500" />
                      </div>
                    ) : (
                      <img 
                        src={file.fileUrl} 
                        alt={file.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                    )}
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 rounded-full bg-white/90 dark:bg-slate-900/90 text-[10px] font-black uppercase tracking-wider shadow-sm">
                        {file.category}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="font-bold text-lg mb-1 line-clamp-1 group-hover:text-primary-600 transition-colors">
                      {file.name}
                    </h3>
                    <p className="text-slate-500 text-sm mb-4 line-clamp-2 h-10">
                      {file.description || 'No description available'}
                    </p>
                    <div className="flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-3">
                        {file.fileType === 'pdf' ? (
                          <Link 
                            to={`/files/${file.id}`}
                            className="p-2 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 hover:bg-primary-600 hover:text-white transition-all"
                          >
                            <Eye size={18} />
                          </Link>
                        ) : (
                          <a 
                            href={file.fileUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="p-2 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 hover:bg-primary-600 hover:text-white transition-all"
                          >
                            <ImageIcon size={18} />
                          </a>
                        )}
                        <a 
                          href={file.fileUrl} 
                          download={file.name}
                          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                        >
                          <Download size={18} />
                        </a>
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {file.uploadedAt?.toDate().toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
