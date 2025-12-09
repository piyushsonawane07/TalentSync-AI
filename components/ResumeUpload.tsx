import React, { useState, useEffect } from 'react';
import { UploadCloud, FileText, AlertCircle } from 'lucide-react';
import { dbService } from '../services/dbService';
import { JOB_DESCRIPTION_DEFAULT } from '../constants';

interface Props {
  onStartProcessing: (file: File, jobDesc: string) => void;
  isProcessing: boolean;
}

const ResumeUpload: React.FC<Props> = ({ onStartProcessing, isProcessing }) => {
  const [jobDesc, setJobDesc] = useState('');
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    // Load configured default or fall back to constant
    const saved = dbService.getDefaultJobDescription();
    setJobDesc(saved);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = () => {
    if (file && jobDesc) {
      onStartProcessing(file, jobDesc);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8 animate-in fade-in">
      {/* Left Col: Upload */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
        <h2 className="text-xl font-bold text-slate-900 mb-2">Upload Resume</h2>
        <p className="text-slate-500 text-sm mb-6">Support for PDF and Text files. Max 5MB.</p>

        <label className={`
          flex-1 flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl cursor-pointer transition-colors
          ${file ? 'border-indigo-400 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}
        `}>
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            {file ? (
                <>
                    <FileText className="w-12 h-12 text-indigo-600 mb-3" />
                    <p className="text-sm text-indigo-700 font-semibold">{file.name}</p>
                    <p className="text-xs text-indigo-500 mt-1">{(file.size / 1024).toFixed(0)} KB</p>
                </>
            ) : (
                <>
                    <UploadCloud className="w-12 h-12 text-slate-400 mb-3" />
                    <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                    <p className="text-xs text-slate-400">PDF or TXT</p>
                </>
            )}
          </div>
          <input type="file" className="hidden" accept=".pdf,.txt" onChange={handleFileChange} />
        </label>
      </div>

      {/* Right Col: JD */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col">
        <h2 className="text-xl font-bold text-slate-900 mb-2">Job Description</h2>
        <p className="text-slate-500 text-sm mb-6">Define the criteria for the agents to evaluate against.</p>

        <textarea
          value={jobDesc}
          onChange={(e) => setJobDesc(e.target.value)}
          className="flex-1 w-full p-4 text-sm text-slate-300 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none min-h-[250px] placeholder-slate-500"
          placeholder="Paste job description here..."
        />

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={!file || !jobDesc || isProcessing}
            className={`
              flex items-center px-6 py-3 rounded-lg font-semibold text-white transition-all
              ${!file || !jobDesc || isProcessing 
                ? 'bg-slate-300 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200'}
            `}
          >
            {isProcessing ? 'Processing...' : 'Start Screening Agents'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResumeUpload;