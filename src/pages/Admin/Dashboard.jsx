import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { 
  Files, 
  FileText, 
  Image as ImageIcon, 
  Clock, 
  ArrowUpRight,
  TrendingUp
} from 'lucide-react';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass-card p-6 rounded-3xl"
  >
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-2xl ${color} bg-opacity-10 text-opacity-100`}>
        <Icon size={24} className={color.replace('bg-', 'text-')} />
      </div>
      <span className="flex items-center gap-1 text-xs font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded-lg">
        <TrendingUp size={12} /> +12%
      </span>
    </div>
    <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{title}</h3>
    <div className="flex items-baseline gap-2">
      <span className="text-3xl font-black">{value}</span>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    total: 0,
    pdfs: 0,
    images: 0,
    recent: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'files'), orderBy('uploadedAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const files = snapshot.docs.map(doc => doc.data());
      setStats({
        total: files.length,
        pdfs: files.filter(f => f.fileType === 'pdf').length,
        images: files.filter(f => f.fileType === 'image').length,
        recent: files.slice(0, 5)
      });
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-4xl font-black tracking-tight mb-2">Dashboard</h1>
        <p className="text-slate-500">Welcome back! Here's what's happening in your library.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Files" 
          value={stats.total} 
          icon={Files} 
          color="bg-primary-500"
          delay={0.1}
        />
        <StatCard 
          title="PDF Documents" 
          value={stats.pdfs} 
          icon={FileText} 
          color="bg-red-500"
          delay={0.2}
        />
        <StatCard 
          title="Images & Media" 
          value={stats.images} 
          icon={ImageIcon} 
          color="bg-blue-500"
          delay={0.3}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Uploads */}
        <div className="glass-morphism rounded-3xl p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Clock className="text-primary-500" size={20} />
              Recent Uploads
            </h2>
            <button className="text-sm font-bold text-primary-600 hover:underline">View All</button>
          </div>
          
          <div className="space-y-4">
            {stats.recent.map((file, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 hover:scale-[1.02] transition-all">
                <div className={`p-3 rounded-xl ${file.fileType === 'pdf' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                  {file.fileType === 'pdf' ? <FileText size={20} /> : <ImageIcon size={20} />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold truncate">{file.name}</h4>
                  <p className="text-xs text-slate-500">{file.category} • {file.uploadedAt?.toDate().toLocaleDateString()}</p>
                </div>
                <ArrowUpRight className="text-slate-400" size={18} />
              </div>
            ))}
            {stats.recent.length === 0 && (
              <p className="text-center py-10 text-slate-500">No recent uploads</p>
            )}
          </div>
        </div>

        {/* Quick Tips/Actions */}
        <div className="space-y-6">
          <div className="bg-primary-600 rounded-3xl p-8 text-white relative overflow-hidden group">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
            <h3 className="text-2xl font-bold mb-2">Upload New Content</h3>
            <p className="text-primary-100 mb-6">Easily add new PDFs or images to your public library.</p>
            <button className="bg-white text-primary-600 px-6 py-3 rounded-xl font-bold shadow-lg shadow-black/10 hover:bg-primary-50 transition-all">
              Go to Upload
            </button>
          </div>

          <div className="glass-morphism rounded-3xl p-8">
            <h3 className="text-xl font-bold mb-4">Storage Usage</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Firebase Storage (PDFs)</span>
                  <span className="text-slate-500">45%</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-primary-500 rounded-full" style={{ width: '45%' }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">Cloudinary (Images)</span>
                  <span className="text-slate-500">22%</span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: '22%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
