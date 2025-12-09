import React from 'react';
import { CandidateProfile, CandidateStatus } from '../types';
import { User, Briefcase, GraduationCap, TrendingUp, HelpCircle, ArrowUpRight, Check, AlertTriangle, ExternalLink, ThumbsUp, ThumbsDown, Upload } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  candidate: CandidateProfile;
  onStatusUpdate: (id: string, status: CandidateStatus) => void;
  onUploadNext: () => void;
}

const CandidateDetail: React.FC<Props> = ({ candidate, onStatusUpdate, onUploadNext }) => {
  
  // Prepare data for chart
  const skillData = candidate.marketAnalysis?.map(m => ({
    name: m.skillName,
    score: m.relevanceScore,
    trend: m.trend
  })) || [];

  const currentStatus = candidate.status || 'new';

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-2xl">
            {candidate.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                {candidate.name}
                {currentStatus === 'shortlisted' && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full border border-green-200">Shortlisted</span>}
                {currentStatus === 'rejected' && <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full border border-red-200">Rejected</span>}
            </h1>
            <div className="flex flex-wrap gap-2 text-sm text-slate-500 mt-1">
              <span className="flex items-center gap-1"><User className="w-3 h-3" /> {candidate.email}</span>
              {candidate.overallMatchScore !== undefined && (
                <span className={`px-2 py-0.5 rounded-full font-medium text-xs ${
                    candidate.overallMatchScore > 80 ? 'bg-green-100 text-green-700' :
                    candidate.overallMatchScore > 50 ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                }`}>
                    {candidate.overallMatchScore}% Match
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
            <button 
                onClick={onUploadNext}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors mr-2"
            >
                <Upload className="w-4 h-4" />
                Scan Next
            </button>
            <div className="w-px bg-slate-200 mx-1 hidden sm:block"></div>
            <button 
                onClick={() => onStatusUpdate(candidate.id, 'rejected')}
                className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${
                    currentStatus === 'rejected' 
                    ? 'bg-red-50 border-red-200 text-red-700' 
                    : 'bg-white border-slate-300 text-slate-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                }`}
            >
                <ThumbsDown className="w-4 h-4" />
                Reject
            </button>
            <button 
                onClick={() => onStatusUpdate(candidate.id, 'shortlisted')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm ${
                     currentStatus === 'shortlisted'
                     ? 'bg-green-600 text-white shadow-green-200'
                     : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
                }`}
            >
                <ThumbsUp className="w-4 h-4" />
                {currentStatus === 'shortlisted' ? 'Shortlisted' : 'Shortlist'}
            </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left Column: Summary & Resume Parsing Data */}
        <div className="lg:col-span-2 space-y-8">
            
            {/* Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                    <User className="w-5 h-5 text-indigo-600" /> Executive Summary
                </h3>
                <p className="text-slate-600 leading-relaxed">{candidate.summary}</p>
                
                {/* Strengths & Weaknesses */}
                <div className="grid md:grid-cols-2 gap-4 mt-6">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                        <h4 className="font-semibold text-green-800 text-sm mb-2 flex items-center gap-1">
                            <Check className="w-4 h-4" /> Key Strengths
                        </h4>
                        <ul className="list-disc list-inside text-sm text-green-700 space-y-1">
                            {candidate.strengths?.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                    </div>
                    <div className="bg-amber-50 p-4 rounded-lg border border-amber-100">
                        <h4 className="font-semibold text-amber-800 text-sm mb-2 flex items-center gap-1">
                            <AlertTriangle className="w-4 h-4" /> Potential Gaps
                        </h4>
                        <ul className="list-disc list-inside text-sm text-amber-700 space-y-1">
                            {candidate.weaknesses?.map((w, i) => <li key={i}>{w}</li>)}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Experience */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-lg text-slate-900 mb-6 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-indigo-600" /> Work Experience
                </h3>
                <div className="space-y-8 relative before:absolute before:inset-y-2 before:left-2 before:w-0.5 before:bg-slate-100">
                    {candidate.experience.map((exp, idx) => (
                        <div key={idx} className="relative pl-8">
                            <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full border-2 border-indigo-500 bg-white"></div>
                            <h4 className="font-semibold text-slate-900">{exp.role}</h4>
                            <div className="text-sm text-indigo-600 font-medium mb-2">{exp.company} • {exp.duration}</div>
                            <ul className="text-sm text-slate-600 space-y-1 list-disc list-inside">
                                {exp.keyAchievements.map((ach, i) => (
                                    <li key={i}>{ach}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            {/* Market Validation (Search Grounding) */}
             <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                 <h3 className="font-bold text-lg text-slate-900 mb-6 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-indigo-600" /> 
                    Market Validation Agent
                    <span className="ml-auto text-xs font-normal text-slate-400 bg-slate-100 px-2 py-1 rounded">Powered by Google Search</span>
                 </h3>
                 
                 <div className="h-64 w-full mb-6">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={skillData} layout="vertical" margin={{ left: 40 }}>
                            <XAxis type="number" domain={[0, 100]} hide />
                            <YAxis type="category" dataKey="name" width={100} tick={{fontSize: 12}} />
                            <Tooltip cursor={{fill: 'transparent'}} />
                            <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={20}>
                                {skillData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.score > 70 ? '#4f46e5' : '#94a3b8'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                 </div>

                 <div className="grid sm:grid-cols-2 gap-4">
                     {candidate.marketAnalysis?.map((market, idx) => (
                         <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-sm">
                             <div className="flex justify-between items-center mb-1">
                                 <span className="font-semibold text-slate-700">{market.skillName}</span>
                                 <span className={`text-xs px-2 py-0.5 rounded-full ${
                                     market.trend === 'Rising' ? 'bg-green-100 text-green-700' :
                                     market.trend === 'Stable' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'
                                 }`}>
                                     {market.trend}
                                 </span>
                             </div>
                             <p className="text-slate-500 text-xs">{market.notes}</p>
                         </div>
                     ))}
                 </div>

                 {/* Sources */}
                 {candidate.groundingMetadata && candidate.groundingMetadata.length > 0 && (
                     <div className="mt-4 pt-4 border-t border-slate-100">
                         <p className="text-xs font-semibold text-slate-400 mb-2">Sources:</p>
                         <div className="flex flex-wrap gap-2">
                            {candidate.groundingMetadata.map((uri, idx) => (
                                <a key={idx} href={uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-indigo-600 hover:underline bg-indigo-50 px-2 py-1 rounded">
                                    <ExternalLink className="w-3 h-3" />
                                    {new URL(uri).hostname}
                                </a>
                            ))}
                         </div>
                     </div>
                 )}
             </div>

        </div>

        {/* Right Column: AI Interviewer */}
        <div className="space-y-8">
            <div className="bg-indigo-900 rounded-xl shadow-lg shadow-indigo-200 p-6 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-800 rounded-full blur-3xl -mr-16 -mt-16"></div>
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2 relative z-10">
                    <HelpCircle className="w-5 h-5 text-indigo-300" />
                    AI Interviewer Agent
                </h3>
                <p className="text-indigo-200 text-sm mb-6 relative z-10">
                    Generated specific questions based on {candidate.name}'s experience and the job description.
                </p>

                <div className="space-y-4 relative z-10">
                    {candidate.interviewQuestions?.map((q, idx) => (
                        <div key={idx} className="bg-indigo-800/50 p-4 rounded-lg border border-indigo-700/50 hover:bg-indigo-800 transition-colors cursor-default">
                            <div className="flex gap-3">
                                <span className="text-indigo-300 font-mono text-sm mt-0.5">0{idx + 1}</span>
                                <p className="text-sm font-medium leading-relaxed">{q}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <button className="mt-6 w-full py-2 bg-white text-indigo-900 font-semibold rounded-lg text-sm hover:bg-indigo-50 transition-colors">
                    Copy to Clipboard
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-indigo-600" /> Education
                </h3>
                <div className="space-y-4">
                    {candidate.education.map((edu, idx) => (
                        <div key={idx}>
                            <h4 className="font-medium text-slate-900">{edu.institution}</h4>
                            <p className="text-sm text-slate-500">{edu.degree} • {edu.year}</p>
                        </div>
                    ))}
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default CandidateDetail;