import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, storage } from '../../firebase/config';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { uploadImageToCloudinary } from '../../services/cloudinary';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
import { 
  Upload, 
  FileText, 
  Image as ImageIcon, 
  X, 
  Loader2, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const UploadFile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Notes');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const categories = ['Notes', 'Books', 'Assignments', 'Images', 'Others'];

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    // Validation
    const isPDF = selected.type === 'application/pdf';
    const isImage = selected.type.startsWith('image/');
    
    if (!isPDF && !isImage) {
      return toast.error('Only PDF and Image files are supported');
    }

    if (isPDF && selected.size > 150 * 1024 * 1024) {
      return toast.error('PDF size cannot exceed 150MB');
    }

    if (isImage && selected.size > 20 * 1024 * 1024) {
      return toast.error('Image size cannot exceed 20MB');
    }

    setFile(selected);
    if (!name) setName(selected.name.replace(/\.[^/.]+$/, ""));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !name) return toast.error('Please provide a file and name');

    setIsUploading(true);
    setUploadProgress(0);

    try {
      let fileUrl = '';
      let fileType = file.type === 'application/pdf' ? 'pdf' : 'image';
      let cloudinaryPublicId = '';
      let storagePath = '';

      if (fileType === 'pdf') {
        // Upload to Firebase Storage
        storagePath = `pdfs/${Date.now()}_${file.name}`;
        const storageRef = ref(storage, storagePath);
        const uploadTask = uploadBytesResumable(storageRef, file);

        await new Promise((resolve, reject) => {
          uploadTask.on(
            'state_changed',
            (snapshot) => {
              const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
              setUploadProgress(progress);
            },
            (error) => {
              console.error(error);
              reject(error);
            },
            async () => {
              fileUrl = await getDownloadURL(uploadTask.snapshot.ref);
              resolve();
            }
          );
        });
      } else {
        // Upload to Cloudinary
        const result = await uploadImageToCloudinary(file);
        fileUrl = result.secure_url;
        cloudinaryPublicId = result.public_id;
        setUploadProgress(100);
      }

      // Save to Firestore
      await addDoc(collection(db, 'files'), {
        name,
        description,
        category,
        fileType,
        fileUrl,
        cloudinaryPublicId,
        storagePath,
        uploadedAt: serverTimestamp(),
        uploadedBy: user.email
      });

      toast.success('File uploaded successfully!');
      navigate('/admin/manage');
    } catch (error) {
      console.error(error);
      toast.error('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-4xl font-black tracking-tight mb-2">Upload File</h1>
          <p className="text-slate-500">Add a new PDF or image to your library.</p>
        </div>
        <button 
          onClick={() => navigate('/admin/manage')}
          className="p-3 rounded-2xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors"
        >
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="glass-morphism p-8 rounded-3xl space-y-6">
            <div>
              <label className="block text-sm font-bold mb-2 ml-1">File Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all"
                placeholder="Enter file name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold mb-2 ml-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all appearance-none"
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold mb-2 ml-1">Description (Optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-3 px-4 focus:outline-none focus:ring-4 focus:ring-primary-500/10 transition-all min-h-[120px]"
                placeholder="Enter brief description..."
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-morphism p-8 rounded-3xl h-full flex flex-col">
            <label className="block text-sm font-bold mb-4 ml-1">Select File *</label>
            
            <div className={`
              flex-1 flex flex-col items-center justify-center border-2 border-dashed rounded-[2rem] p-8 transition-all
              ${file ? 'border-primary-500 bg-primary-50/10' : 'border-slate-200 dark:border-slate-800 hover:border-primary-500/50'}
            `}>
              {file ? (
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 mb-4">
                    {file.type === 'application/pdf' ? <FileText size={40} /> : <ImageIcon size={40} />}
                  </div>
                  <h4 className="font-bold text-lg mb-1 truncate max-w-[200px]">{file.name}</h4>
                  <p className="text-sm text-slate-500 mb-6">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                  <button 
                    type="button"
                    onClick={() => setFile(null)}
                    className="text-sm font-bold text-red-500 hover:underline"
                  >
                    Remove File
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-900 text-slate-400 mb-4">
                    <Upload size={40} />
                  </div>
                  <p className="font-bold text-lg mb-1">Click to browse</p>
                  <p className="text-sm text-slate-500 mb-6">Supports PDF (150MB) and Images (20MB)</p>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                    accept=".pdf,image/*"
                  />
                  <label 
                    htmlFor="file-upload"
                    className="cursor-pointer bg-primary-600 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 hover:bg-primary-700 transition-all"
                  >
                    Select File
                  </label>
                </div>
              )}
            </div>

            {isUploading && (
              <div className="mt-8 space-y-3">
                <div className="flex justify-between text-sm font-bold">
                  <span>Uploading...</span>
                  <span>{Math.round(uploadProgress)}%</span>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-1">
                  <div 
                    className="h-full bg-primary-500 rounded-full transition-all duration-300 relative overflow-hidden"
                    style={{ width: `${uploadProgress}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]" />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={isUploading || !file || !name}
              className="mt-8 w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-primary-500/30 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isUploading ? (
                <>
                  <Loader2 className="animate-spin" size={24} />
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle2 size={24} />
                  Confirm & Upload
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <div className="mt-12 p-6 rounded-3xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/30 flex gap-4">
        <AlertCircle className="text-amber-600 flex-shrink-0" size={24} />
        <div>
          <h4 className="font-bold text-amber-900 dark:text-amber-500">Security Note</h4>
          <p className="text-sm text-amber-700 dark:text-amber-600/80">
            Files uploaded here will be immediately available to the public. Ensure you have the rights to share this content and that it doesn't contain sensitive private information.
          </p>
        </div>
      </div>
    </div>
  );
};

export default UploadFile;
