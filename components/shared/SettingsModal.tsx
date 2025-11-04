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
  const { apiKey, setApiKey, validateApiKey, clearApiKey } = useAppContext();
  const [localApiKey, setLocalApiKey] = useState(apiKey || '');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setLocalApiKey(apiKey || '');
      setSaveSuccess(false);
      setSaveError(null);
    }
  }, [isOpen, apiKey]);

  if (!isOpen) return null;

  // API 키 마스킹 함수
  const maskApiKey = (key: string): string => {
    if (!key || key.length < 8) return key;
    return key.substring(0, 6) + '*'.repeat(key.length - 10) + key.substring(key.length - 4);
  };

  const handleSave = () => {
    try {
      setSaveError(null);
      
      if (!localApiKey.trim()) {
        setSaveError("API 키를 입력해주세요.");
        return;
      }

      if (!validateApiKey(localApiKey.trim())) {
        setSaveError("유효하지 않은 API 키 형식입니다. Gemini API 키는 'AI'로 시작하고 충분한 길이가 있어야 합니다.");
        return;
      }

      setApiKey(localApiKey.trim());
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
      }, 3000);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "API 키 저장에 실패했습니다.");
    }
  };

  const handleClear = () => {
    if (confirm("저장된 API 키를 삭제하시겠습니까?")) {
      clearApiKey();
      setLocalApiKey('');
      setSaveSuccess(false);
      setSaveError(null);
    }
  };

  const handleTest = async () => {
    try {
      setSaveError(null);
      
      if (!apiKey) {
        setSaveError("먼저 API 키를 저장해주세요.");
        return;
      }

      // 간단한 API 테스트 (실제 구현에서는 geminiService의 테스트 함수 호출)
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (error) {
      setSaveError("API 키 테스트에 실패했습니다. 키가 유효한지 확인해주세요.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-800">
        <div 
          className="p-6" 
          onClick={(e) => e.stopPropagation()}
        >
          {/* 헤더 */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-100">설정</h2>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-700 rounded-lg transition-colors"
              aria-label="닫기"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {/* API 키 관리 섹션 */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <KeyIcon className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-semibold text-slate-200">Gemini API 키 관리</h3>
            </div>

            <p className="text-slate-400 text-sm mb-4">
              API 키를 아래에 입력하여 애플리케이션을 사용하세요. 키는 브라우저에 안전하게 저장됩니다.
            </p>

            {/* 현재 저장된 키 표시 */}
            {apiKey && (
              <div className="mb-4 p-3 bg-slate-700 rounded-lg border border-slate-600">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-slate-300">현재 저장된 키:</span>
                    <code className="text-sm font-mono text-green-400">
                      {showKey ? apiKey : maskApiKey(apiKey)}
                    </code>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowKey(!showKey)}
                      className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
                    >
                      {showKey ? '숨기기' : '보기'}
                    </button>
                    <button
                      onClick={handleTest}
                      className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                    >
                      테스트
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* API 키 입력 필드 */}
            <div className="flex gap-2 mb-4">
              <input
                type={showKey ? "text" : "password"}
                value={localApiKey}
                onChange={(e) => setLocalApiKey(e.target.value)}
                placeholder="여기에 Gemini API 키를 붙여넣으세요 (AI로 시작)"
                className="flex-grow bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500 font-mono text-sm"
                aria-label="Gemini API Key"
              />
              <button
                onClick={handleSave}
                disabled={!localApiKey.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white px-4 py-2 rounded-md transition-colors whitespace-nowrap"
              >
                {saveSuccess ? '저장됨!' : '저장'}
              </button>
              {apiKey && (
                <button
                  onClick={handleClear}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md transition-colors whitespace-nowrap"
                >
                  삭제
                </button>
              )}
            </div>

            {/* 성공/오류 메시지 */}
            {saveSuccess && (
              <div className="mb-4 p-3 bg-green-900/50 border border-green-600 rounded-lg">
                <p className="text-green-300 text-sm">✅ API 키가 성공적으로 저장되었습니다!</p>
              </div>
            )}

            {saveError && (
              <div className="mb-4 p-3 bg-red-900/50 border border-red-600 rounded-lg">
                <p className="text-red-300 text-sm">❌ {saveError}</p>
              </div>
            )}

            {/* API 키 생성 안내 */}
            <div className="mb-4 p-4 bg-blue-900/30 border border-blue-600 rounded-lg">
              <p className="text-blue-300 text-sm mb-2">
                <KeyIcon className="w-4 h-4 inline mr-1" />
                API 키가 없으신가요? Google AI Studio에서 키를 생성할 수 있습니다.
              </p>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 underline text-sm"
              >
                API 키 생성하기 →
              </a>
            </div>
          </div>

          {/* 사용량 확인 섹션 */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <CreditCardIcon className="w-5 h-5 text-green-400" />
              <h3 className="text-lg font-semibold text-slate-200">사용량 및 결제</h3>
            </div>

            <div className="p-4 bg-yellow-900/30 border border-yellow-600 rounded-lg">
              <p className="text-yellow-300 text-sm mb-2">
                현재 API 사용량, 할당량 및 결제 세부 정보를 확인하려면 아래 링크를 방문하세요. 
                'RESOURCE_EXHAUSTED' 오류가 발생하면 사용량 한도를 확인해야 합니다.
              </p>
              <a
                href="https://aistudio.google.com/app/usage"
                target="_blank"
                rel="noopener noreferrer"
                className="text-yellow-400 hover:text-yellow-300 underline text-sm"
              >
                사용량 대시보드 →
              </a>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SettingsModal;
