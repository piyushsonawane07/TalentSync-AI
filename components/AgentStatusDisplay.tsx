import React from 'react';
import { Loader2, Search, FileText, MessageSquare, CheckCircle2 } from 'lucide-react';
import { AgentStatus } from '../types';

interface Props {
  status: AgentStatus;
}

const AgentStatusDisplay: React.FC<Props> = ({ status }) => {
  if (status === AgentStatus.IDLE) return null;

  const steps = [
    { id: AgentStatus.PARSING, label: 'Resume Parsing Agent', icon: FileText, desc: 'Extracting structured data...' },
    { id: AgentStatus.RESEARCHING, label: 'Market Researcher Agent', icon: Search, desc: 'Validating skills against live market data...' },
    { id: AgentStatus.GENERATING_QUESTIONS, label: 'Interviewer Agent', icon: MessageSquare, desc: 'Crafting personalized questions...' },
  ];

  const getCurrentStepIndex = () => {
    if (status === AgentStatus.COMPLETED) return 3;
    return steps.findIndex(s => s.id === status);
  };

  const currentIndex = getCurrentStepIndex();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
      <h3 className="text-lg font-semibold text-slate-900 mb-6 flex items-center gap-2">
        <Loader2 className={`w-5 h-5 text-indigo-600 ${status !== AgentStatus.COMPLETED ? 'animate-spin' : ''}`} />
        Multi-Agent Orchestration
      </h3>

      <div className="space-y-6 relative before:absolute before:inset-y-0 before:left-4 before:w-0.5 before:bg-slate-100">
        {steps.map((step, index) => {
          const isActive = index === currentIndex;
          const isCompleted = index < currentIndex;
          const isPending = index > currentIndex;

          return (
            <div key={step.id} className="relative flex items-start gap-4 transition-all duration-300">
              <div className={`
                relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 
                ${isCompleted ? 'bg-green-50 border-green-500 text-green-600' : 
                  isActive ? 'bg-indigo-50 border-indigo-500 text-indigo-600 animate-pulse' : 
                  'bg-white border-slate-200 text-slate-300'}
              `}>
                {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <step.icon className="w-4 h-4" />}
              </div>
              <div className="flex-1 pt-1">
                <h4 className={`font-medium ${isActive || isCompleted ? 'text-slate-900' : 'text-slate-400'}`}>
                  {step.label}
                </h4>
                {(isActive || isCompleted) && (
                   <p className="text-sm text-slate-500 mt-1">{step.desc}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {status === AgentStatus.COMPLETED && (
        <div className="mt-6 p-3 bg-green-50 border border-green-100 text-green-700 rounded-lg text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            All agents completed successfully. Candidate profile is ready.
        </div>
      )}
    </div>
  );
};

export default AgentStatusDisplay;
