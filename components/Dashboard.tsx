import React from 'react';
import { CandidateProfile } from '../types';
import { Users, Clock, TrendingUp, ChevronRight } from 'lucide-react';

interface Props {
  candidates: CandidateProfile[];
  onSelectCandidate: (id: string) => void;
  onNewScreening: () => void;
}

const Dashboard: React.FC<Props> = ({ candidates, onSelectCandidate, onNewScreening }) => {
  const averageScore = candidates.length > 0 
    ? Math.round(candidates.reduce((acc, c) => acc + (c.overallMatchScore || 0), 0) / candidates.length)
    : 0;

  return (
    <div className="space-y-8 animate-in fade-in">
      
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome back, HR Team</h1>
            <p className="text-slate-500">Here is your screening overview for today.</p>
        </div>
        <button 
            onClick={onNewScreening}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-md shadow-indigo-100"
        >
            + New Candidate Screening
        </button>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><Users className="w-5 h-5"/></div>
                <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">+12%</span>
            </div>
            <h3 className="text-2xl font-bold text-slate-900">{candidates.length}</h3>
            <p className="text-sm text-slate-500">Candidates Processed</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600"><Clock className="w-5 h-5"/></div>
                <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">-80% Time</span>
            </div>
            <h3 className="text-2xl font-bold text-slate-900">~2.5m</h3>
            <p className="text-sm text-slate-500">Avg. Screening Time</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-purple-50 rounded-lg text-purple-600"><TrendingUp className="w-5 h-5"/></div>
            </div>
            <h3 className="text-2xl font-bold text-slate-900">{averageScore}%</h3>
            <p className="text-sm text-slate-500">Avg. Candidate Match</p>
        </div>
      </div>

      {/* Recent List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
            <h3 className="font-bold text-lg text-slate-900">Recent Candidates</h3>
        </div>
        {candidates.length === 0 ? (
             <div className="p-8 text-center text-slate-500">
                No candidates processed yet. Upload a resume to get started.
             </div>
        ) : (
            <div className="divide-y divide-slate-100">
                {candidates.map((c) => (
                    <div key={c.id} onClick={() => onSelectCandidate(c.id)} className="p-4 hover:bg-slate-50 cursor-pointer flex items-center justify-between transition-colors group">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                                {c.name.charAt(0)}
                            </div>
                            <div>
                                <h4 className="font-medium text-slate-900">{c.name}</h4>
                                <p className="text-sm text-slate-500">{c.experience[0]?.role || 'Applicant'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="text-right">
                                <span className={`text-sm font-bold ${
                                    (c.overallMatchScore || 0) > 80 ? 'text-green-600' : 'text-slate-600'
                                }`}>{c.overallMatchScore}% Match</span>
                                <p className="text-xs text-slate-400">Score</p>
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

export default Dashboard;
