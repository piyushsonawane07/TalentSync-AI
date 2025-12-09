import React, { useState } from 'react';
import { CandidateProfile, CandidateStatus } from '../types';
import { CheckCircle2, XCircle, Clock, ChevronRight, User } from 'lucide-react';

interface Props {
  candidates: CandidateProfile[];
  onSelectCandidate: (id: string) => void;
}

const PipelineView: React.FC<Props> = ({ candidates, onSelectCandidate }) => {
  const [activeTab, setActiveTab] = useState<CandidateStatus>('shortlisted');

  // Filter candidates based on status. Default unknown status to 'new'
  const filteredCandidates = candidates.filter(c => (c.status || 'new') === activeTab);
  
  const counts = {
    new: candidates.filter(c => (c.status || 'new') === 'new').length,
    shortlisted: candidates.filter(c => c.status === 'shortlisted').length,
    rejected: candidates.filter(c => c.status === 'rejected').length,
  };

  const TabButton = ({ status, label, icon: Icon, colorClass }: { status: CandidateStatus, label: string, icon: any, colorClass: string }) => (
    <button
      onClick={() => setActiveTab(status)}
      className={`flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium text-sm transition-all border ${
        activeTab === status 
          ? `bg-white border-slate-200 shadow-sm ${colorClass}` 
          : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-100'
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
      <span className={`ml-2 px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600`}>
        {counts[status]}
      </span>
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-2xl font-bold text-slate-900">Candidate Pipeline</h1>
      </div>

      <div className="p-1 bg-slate-100/50 rounded-xl flex flex-wrap gap-1">
        <TabButton status="new" label="In Review" icon={Clock} colorClass="text-blue-600" />
        <TabButton status="shortlisted" label="Shortlisted" icon={CheckCircle2} colorClass="text-green-600" />
        <TabButton status="rejected" label="Rejected" icon={XCircle} colorClass="text-red-600" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden min-h-[400px]">
        {filteredCandidates.length === 0 ? (
             <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <User className="w-12 h-12 mb-4 opacity-20" />
                <p>No candidates in this stage.</p>
             </div>
        ) : (
            <div className="divide-y divide-slate-100">
                {filteredCandidates.map((c) => (
                    <div key={c.id} onClick={() => onSelectCandidate(c.id)} className="p-4 hover:bg-slate-50 cursor-pointer flex items-center justify-between transition-colors group">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                                {c.name.charAt(0)}
                            </div>
                            <div>
                                <h4 className="font-medium text-slate-900">{c.name}</h4>
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <span>{c.experience[0]?.role || 'Applicant'}</span>
                                    <span>•</span>
                                    <span>{c.email}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="text-right hidden sm:block">
                                <span className={`text-sm font-bold ${
                                    (c.overallMatchScore || 0) > 80 ? 'text-green-600' : 
                                    (c.overallMatchScore || 0) > 50 ? 'text-yellow-600' : 'text-slate-600'
                                }`}>{c.overallMatchScore}% Match</span>
                                <p className="text-xs text-slate-400">AI Score</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-400" />
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>
    </div>
  );
};

export default PipelineView;