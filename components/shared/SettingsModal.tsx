import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import Card from './Card';
import { XMarkIcon } from '../icons/XMarkIcon';
import { KeyIcon } from '../icons/KeyIcon';
import { CreditCardIcon } from '../icons/CreditCardIcon';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const { apiKey, setApiKey } = useAppContext();
  const [localApiKey, setLocalApiKey] = useState(apiKey || '');
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLocalApiKey(apiKey || '');
    }
  }, [isOpen, apiKey]);

  if (!isOpen) return null;

  const handleSave = () => {
    setApiKey(localApiKey);
    setSaveSuccess(true);
    setTimeout(() => {
        setSaveSuccess(false);
    }, 2000);
  };

  return (
    <div 
      className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 border border-slate-700 w-full max-w-lg animate-fade-in-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-100">설정</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <XMarkIcon className="w-6 h-6" />
            <span className="sr-only">닫기</span>
          </button>
        </div>
        
        <div className="space-y-6">
          <Card title="Gemini API 키 관리" icon={<KeyIcon className="text-indigo-400" />}>
            <p className="text-sm mb-4">
              API 키를 아래에 입력하여 애플리케이션을 사용하세요. 키는 브라우저에 안전하게 저장됩니다.
            </p>
            <div className="flex items-center gap-2">
                <input
                    type="password"
                    value={localApiKey}
                    onChange={(e) => setLocalApiKey(e.target.value)}
                    placeholder="여기에 Gemini API 키를 붙여넣으세요"
                    className="flex-grow bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
                    aria-label="Gemini API Key"
                />
                <button
                    onClick={handleSave}
                    className={`font-bold py-2 px-4 rounded-md transition-colors w-24 ${saveSuccess ? 'bg-emerald-600 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}
                >
                    {saveSuccess ? '저장됨!' : '저장'}
                </button>
            </div>
             <p className="text-xs text-slate-500 mt-2">
              API 키가 없으신가요? Google AI Studio에서 키를 생성할 수 있습니다.
            </p>
            <a 
              href="https://makersuite.google.com/app/apikey" 
              target="_blank" 
              rel="noopener noreferrer"
              className="block text-center w-full bg-slate-700 hover:bg-slate-600 text-sky-300 font-semibold py-2 px-4 rounded-md transition-colors mt-4"
            >
              API 키 생성하기
            </a>
          </Card>

          <Card title="API 사용량 및 결제" icon={<CreditCardIcon className="text-indigo-400" />}>
            <p className="text-sm mb-4">
              현재 API 사용량, 할당량 및 결제 세부 정보를 확인하려면 아래 링크를 방문하세요. 'RESOURCE_EXHAUSTED' 오류가 발생하면 사용량 한도를 확인해야 합니다.
            </p>
            <a 
              href="https://ai.dev/usage" 
              target="_blank" 
              rel="noopener noreferrer"
              className="block text-center w-full bg-slate-700 hover:bg-slate-600 text-sky-300 font-semibold py-2 px-4 rounded-md transition-colors"
            >
              사용량 대시보드
            </a>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default SettingsModal;
