import React, { useState, useEffect } from 'react';
import { Save, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { dbService } from '../services/dbService';

interface Props {
  onClearData: () => void;
}

const SettingsView: React.FC<Props> = ({ onClearData }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    setJobDescription(dbService.getDefaultJobDescription());
  }, []);

  const handleSaveJD = () => {
    dbService.saveDefaultJobDescription(jobDescription);
    setShowSaveSuccess(true);
    setTimeout(() => setShowSaveSuccess(false), 2000);
  };

  const handleClear = () => {
    onClearData();
    setShowClearConfirm(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
      <h1 className="text-2xl font-bold text-slate-900">Platform Configuration</h1>

      <div className="grid gap-6 max-w-4xl">
        {/* Default Job Context */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-2">Default Job Context</h2>
          <p className="text-slate-500 text-sm mb-4">
            This job description will be used as the default template when uploading new resumes. 
            Agents will use this to score candidates.
          </p>

          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="w-full p-4 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none min-h-[200px] font-mono leading-relaxed"
            placeholder="Enter standard job requirements..."
          />

          <div className="mt-4 flex items-center justify-end gap-3">
             {showSaveSuccess && (
                <span className="text-green-600 text-sm flex items-center gap-1 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4" /> Saved successfully
                </span>
             )}
            <button
              onClick={handleSaveJD}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm"
            >
              <Save className="w-4 h-4" />
              Save Configuration
            </button>
          </div>
        </div>

        {/* Data Management */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-2 text-red-600">Danger Zone</h2>
          <p className="text-slate-500 text-sm mb-6">
            Manage your local application data.
          </p>

          <div className="flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-lg">
             <div className="flex items-start gap-3">
                <div className="p-2 bg-white rounded-full text-red-600 mt-1">
                    <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                    <h3 className="font-semibold text-red-900">Clear All Candidates</h3>
                    <p className="text-red-700 text-sm mt-1">
                        Permanently delete all candidate profiles, analysis, and history. This action cannot be undone.
                    </p>
                </div>
             </div>

             {!showClearConfirm ? (
                 <button 
                    onClick={() => setShowClearConfirm(true)}
                    className="px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50"
                 >
                    Clear Data
                 </button>
             ) : (
                 <div className="flex items-center gap-2">
                    <button 
                        onClick={() => setShowClearConfirm(false)}
                        className="px-3 py-2 text-slate-500 text-sm hover:text-slate-700"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleClear}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 flex items-center gap-2"
                    >
                        <Trash2 className="w-4 h-4" />
                        Confirm Delete
                    </button>
                 </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;