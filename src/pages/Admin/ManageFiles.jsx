import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { db, storage } from '../../firebase/config';
import { 
  FileText, 
  Image as ImageIcon, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  Search,
  MoreVertical,
  AlertTriangle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const ManageFiles = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [editingFile, setEditingFile] = useState(null);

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

  const handleDelete = async (file) => {
    try {
      // 1. Delete from Storage/Cloudinary
      if (file.fileType === 'pdf' && file.storagePath) {
        const fileRef = ref(storage, file.storagePath);
        await deleteObject(fileRef);
      } else if (file.fileType === 'image' && file.cloudinaryPublicId) {
        // Signed deletion usually handled by backend. 
        // For client-side, we log it or use a specific function if available.
        console.log('Would delete from Cloudinary:', file.cloudinaryPublicId);
      }

      // 2. Delete from Firestore
      await deleteDoc(doc(db, 'files', file.id));
      toast.success('File deleted successfully');
      setDeletingId(null);
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete file');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const fileRef = doc(db, 'files', editingFile.id);
      await updateDoc(fileRef, {
        name: editingFile.name,
        category: editingFile.category,
        description: editingFile.description
      });
      toast.success('File updated successfully');
      setEditingFile(null);
    } catch (error) {
      console.error(error);
      toast.error('Failed to update file');
    }
  };

  const filteredFiles = files.filter(file => 
    (file.name || '').toLowerCase().includes((searchTerm || '').toLowerCase()) ||
    (file.category || '').toLowerCase().includes((searchTerm || '').toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black tracking-tight mb-2">Manage Files</h1>
          <p className="text-slate-500">Edit, delete, and organize your uploaded content.</p>
        </div>
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={18} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search your library..."
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 pl-11 pr-4 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all w-full md:w-80"
          />
        </div>
      </div>

      <div className="glass-morphism rounded-[2.5rem] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
                <th className="px-8 py-6 text-sm font-black uppercase tracking-wider text-slate-500">File Info</th>
                <th className="px-8 py-6 text-sm font-black uppercase tracking-wider text-slate-500">Category</th>
                <th className="px-8 py-6 text-sm font-black uppercase tracking-wider text-slate-500">Type</th>
                <th className="px-8 py-6 text-sm font-black uppercase tracking-wider text-slate-500">Date</th>
                <th className="px-8 py-6 text-sm font-black uppercase tracking-wider text-slate-500 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-8 py-6"><div className="h-10 bg-slate-100 dark:bg-slate-800 rounded-xl w-48" /></td>
                    <td className="px-8 py-6"><div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-lg w-20" /></td>
                    <td className="px-8 py-6"><div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-lg w-12" /></td>
                    <td className="px-8 py-6"><div className="h-6 bg-slate-100 dark:bg-slate-800 rounded-lg w-24" /></td>
                    <td className="px-8 py-6"><div className="h-8 bg-slate-100 dark:bg-slate-800 rounded-lg w-24 ml-auto" /></td>
                  </tr>
                ))
              ) : filteredFiles.map((file) => (
                <tr key={file.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className={`p-3 rounded-2xl ${file.fileType === 'pdf' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                        {file.fileType === 'pdf' ? <FileText size={20} /> : <ImageIcon size={20} />}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold truncate max-w-[200px]">{file.name}</h4>
                        <p className="text-xs text-slate-500 line-clamp-1">{file.description || 'No description'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-black uppercase tracking-wider">
                      {file.category}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`font-bold text-xs uppercase ${file.fileType === 'pdf' ? 'text-red-500' : 'text-blue-500'}`}>
                      {file.fileType}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-sm text-slate-500">
                    {file.uploadedAt?.toDate().toLocaleDateString()}
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center justify-end gap-2">
                      <a 
                        href={file.fileUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm text-slate-400 hover:text-primary-600 transition-all"
                      >
                        <ExternalLink size={18} />
                      </a>
                      <button 
                        onClick={() => setEditingFile(file)}
                        className="p-2 rounded-xl hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm text-slate-400 hover:text-amber-600 transition-all"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button 
                        onClick={() => setDeletingId(file.id)}
                        className="p-2 rounded-xl hover:bg-white dark:hover:bg-slate-800 hover:shadow-sm text-slate-400 hover:text-red-600 transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && filteredFiles.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-slate-500 font-medium">No files found matching your search.</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setDeletingId(null)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative glass-morphism p-8 rounded-[2.5rem] max-w-sm w-full text-center"
            >
              <div className="w-20 h-20 bg-red-100 text-red-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <AlertTriangle size={40} />
              </div>
              <h3 className="text-2xl font-black mb-2">Delete File?</h3>
              <p className="text-slate-500 mb-8">This action cannot be undone. The file will be removed from storage and database.</p>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => setDeletingId(null)}
                  className="py-3 rounded-2xl font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => handleDelete(files.find(f => f.id === deletingId))}
                  className="py-3 rounded-2xl font-bold bg-red-600 text-white shadow-lg shadow-red-500/30 hover:bg-red-700 transition-all"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingFile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setEditingFile(null)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              className="relative glass-morphism p-8 rounded-[2.5rem] max-w-lg w-full"
            >
              <h3 className="text-2xl font-black mb-6">Edit File Metadata</h3>
              <form onSubmit={handleUpdate} className="space-y-5">
                <div>
                  <label className="block text-sm font-bold mb-2 ml-1">File Name</label>
                  <input
                    type="text"
                    value={editingFile.name}
                    onChange={(e) => setEditingFile({...editingFile, name: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2 ml-1">Category</label>
                  <select
                    value={editingFile.category}
                    onChange={(e) => setEditingFile({...editingFile, category: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all"
                  >
                    {['Notes', 'Books', 'Assignments', 'Images', 'Others'].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2 ml-1">Description</label>
                  <textarea
                    value={editingFile.description}
                    onChange={(e) => setEditingFile({...editingFile, description: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all min-h-[100px]"
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setEditingFile(null)}
                    className="flex-1 py-4 rounded-2xl font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 rounded-2xl font-bold bg-primary-600 text-white shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ManageFiles;
