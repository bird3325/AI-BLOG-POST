
import React from 'react';
import { useAppContext } from '../context/AppContext';

const steps = [
  { id: 1, name: '주제 및 키워드' },
  { id: 2, name: '스타일 및 톤' },
  { id: 3, name: '최종 옵션' },
];

const StepIndicator: React.FC = () => {
  const { currentStep } = useAppContext();

  return (
    <nav aria-label="Progress">
      <ol role="list" className="flex items-center">
        {steps.map((step, stepIdx) => (
          <li key={step.name} className={`relative ${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''}`}>
            {currentStep > step.id ? (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-indigo-600" />
                </div>
                <div className="relative flex h-8 w-8 items-center justify-center bg-indigo-600 rounded-full hover:bg-indigo-700">
                  <svg className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.052-.143z" clipRule="evenodd" />
                  </svg>
                  <span className="sr-only">{step.name}</span>
                </div>
              </>
            ) : currentStep === step.id ? (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-slate-700" />
                </div>
                <div className="relative flex h-8 w-8 items-center justify-center bg-indigo-600 rounded-full border-2 border-indigo-600" aria-current="step">
                   <span className="h-2.5 w-2.5 bg-white rounded-full" aria-hidden="true" />
                  <span className="sr-only">{step.name}</span>
                </div>
                 <div className="absolute top-10 w-max text-center">
                    <span className="text-sm font-medium text-indigo-400">{step.name}</span>
                </div>
              </>
            ) : (
              <>
                <div className="absolute inset-0 flex items-center" aria-hidden="true">
                  <div className="h-0.5 w-full bg-slate-700" />
                </div>
                <div className="relative flex h-8 w-8 items-center justify-center bg-slate-700 rounded-full border-2 border-slate-700 group-hover:border-slate-600">
                  <span className="h-2.5 w-2.5 bg-transparent rounded-full" />
                   <span className="sr-only">{step.name}</span>
                </div>
                <div className="absolute top-10 w-max text-center">
                    <span className="text-sm font-medium text-slate-500">{step.name}</span>
                </div>
              </>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default StepIndicator;
