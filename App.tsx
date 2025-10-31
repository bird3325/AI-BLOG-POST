import React, { useState } from 'react';
import { useAppContext } from './context/AppContext';
import Step1Topic from './components/steps/Step1Topic';
import Step2Style from './components/steps/Step2Style';
import Step3Options from './components/steps/Step3Options';
import Step5Preview from './components/steps/Step5Preview';
import StepIndicator from './components/StepIndicator';
import { GithubIcon } from './components/icons/GithubIcon';
import LoadingModal from './components/shared/LoadingModal';
import { Cog6ToothIcon } from './components/icons/Cog6ToothIcon';
import SettingsModal from './components/shared/SettingsModal';

const App: React.FC = () => {
  const { currentStep } = useAppContext();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1Topic />;
      case 2:
        return <Step2Style />;
      case 3:
        return <Step3Options />;
      case 4:
        return <Step5Preview />;
      default:
        return <Step1Topic />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col items-center justify-start p-4 sm:p-6 lg:p-8 font-sans">
      <LoadingModal />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      
      <header className="w-full max-w-5xl mb-6 relative">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-500">
            AI 블로그 포스트 생성기
          </h1>
          <p className="mt-2 text-slate-400">
            몇 분 만에 완벽하고 SEO에 최적화된 블로그 포스트를 만들어보세요.
          </p>
        </div>
        <div className="absolute top-0 right-0">
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 text-slate-400 hover:text-sky-400 transition-colors"
              aria-label="설정 열기"
            >
              <Cog6ToothIcon className="w-7 h-7" />
            </button>
        </div>
      </header>
      
      <main className="w-full max-w-5xl">
        <div className="bg-slate-800/50 rounded-xl shadow-2xl p-6 sm:p-8 backdrop-blur-sm border border-slate-700">
          {currentStep <= 3 && <StepIndicator />}
          <div className="mt-8">
            {renderStep()}
          </div>
        </div>
      </main>
      
      <footer className="w-full max-w-5xl mt-8 text-center text-slate-500 text-sm">
        <div className="flex justify-center items-center space-x-4">
          <p>Google Gemini 기반</p>
          <a href="https://github.com/your-repo" target="_blank" rel="noopener noreferrer" className="hover:text-slate-300 transition-colors">
            <GithubIcon className="w-5 h-5" />
          </a>
        </div>
      </footer>
    </div>
  );
};

export default App;