import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import Navbar from '../../components/common/Navbar';
import { 
  FileText, 
  Download, 
  ExternalLink, 
  ArrowLeft, 
  Calendar, 
  Tag, 
  User,
  Maximize2,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { motion } from 'framer-motion';

const FileDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFile = async () => {
      try {
        const docRef = doc(db, 'files', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setFile({ id: docSnap.id, ...docSnap.data() });
        } else {
          navigate('/');
        }
      } catch (error) {
        console.error(error);
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchFile();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="pt-20 pb-20">
      <Navbar onSearchChange={() => {}} />
      
      <div className="max-w-7xl mx-auto px-4 mt-8">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-600 font-bold mb-8 transition-colors group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Back to Library
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* PDF Viewer Side */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-morphism rounded-[2.5rem] overflow-hidden bg-slate-100 dark:bg-slate-900 aspect-[3/4] md:aspect-video relative group">
              <iframe
                src={`${file.fileUrl}#toolbar=0`}
                className="w-full h-full border-none"
                title={file.name}
              />
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <a 
                  href={file.fileUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-3 rounded-2xl bg-white/90 dark:bg-slate-800/90 shadow-xl text-slate-700 dark:text-slate-200 hover:bg-primary-600 hover:text-white transition-all"
                >
                  <Maximize2 size={20} />
                </a>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 p-6 glass-morphism rounded-3xl">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-red-100 text-red-600">
                  <FileText size={24} />
                </div>
                <div>
                  <h1 className="text-2xl font-black">{file.name}</h1>
                  <p className="text-slate-500">Document ID: {file.id}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <a 
                  href={file.fileUrl} 
                  download={file.name}
                  className="flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all active:scale-95"
                >
                  <Download size={20} />
                  Download PDF
                </a>
                <a 
                  href={file.fileUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-6 py-3 rounded-2xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all active:scale-95"
                >
                  <ExternalLink size={20} />
                  Open Full
                </a>
              </div>
            </div>
          </div>

          {/* Details Side */}
          <div className="space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-morphism p-8 rounded-[2.5rem] space-y-8"
            >
              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4">Metadata</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                      <Tag size={18} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Category</p>
                      <p className="font-bold">{file.category}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                      <Calendar size={18} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Uploaded On</p>
                      <p className="font-bold">{file.uploadedAt?.toDate().toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                      <User size={18} />
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Contributor</p>
                      <p className="font-bold">{file.uploadedBy || 'Anonymous'}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4">Description</h3>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {file.description || 'No detailed description provided for this file.'}
                </p>
              </div>

              <div className="pt-8 border-t border-slate-200 dark:border-slate-800">
                <div className="bg-primary-50 dark:bg-primary-900/10 p-6 rounded-3xl">
                  <h4 className="font-bold text-primary-900 dark:text-primary-400 mb-2">Need Help?</h4>
                  <p className="text-sm text-primary-700 dark:text-primary-500/80 mb-4">
                    If you're having trouble viewing this PDF, you can try opening it in a new tab or downloading it to your device.
                  </p>
                  <button className="text-sm font-bold text-primary-600 hover:underline">
                    Report an issue
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileDetails;
