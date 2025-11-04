import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import type { FormData, GeneratedPost } from '../types';

interface AppContextType {
  currentStep: number;
  formData: FormData;
  generatedPost: GeneratedPost | null;
  isLoading: boolean;
  loadingMessage: string | null;
  error: string | null;
  apiKey: string | null;
  setApiKey: (key: string | null) => void;
  validateApiKey: (key: string) => boolean;
  clearApiKey: () => void;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  setGeneratedPost: React.Dispatch<React.SetStateAction<GeneratedPost | null>>;
  setLoadingMessage: React.Dispatch<React.SetStateAction<string | null>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  resetState: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialFormData: FormData = {
  topic: '',
  analysis: {
    keywords: [],
    categories: [],
    competition: '',
    timing: {
      seasonality: '',
      events: '',
      advice: '',
    },
  },
  style: {
    tone: '정보 제공형',
    targetAudience: {
      age: '20대',
      gender: '중성',
      interest: '가성비',
    },
    experience: '간접 경험 (객관적이고 정보 중심)',
    contentFormat: '일반 기사',
    callToAction: '댓글 장려',
    customCallToAction: '',
  },
  options: {
    length: '보통 (~2000자)',
    imageTypes: ["대표 이미지 (썸네일용)", "본문 이미지 (내용 설명)"],
    imageFormat: "WebP (최적화)",
    platform: '일반 웹 / 워드프레스',
    imageStyle: '포토리얼리스틱',
    aspectRatio: '16:9 (가로형)',
    mood: '활기찬',
    referenceImage: undefined,
  },
};

const initialGeneratedPost: GeneratedPost | null = null;

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [generatedPost, setGeneratedPost] = useState<GeneratedPost | null>(initialGeneratedPost);
  const [loadingMessage, setLoadingMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [apiKey, setApiKeyState] = useState<string | null>(null);

  // API 키 유효성 검증 함수
  const validateApiKey = (key: string): boolean => {
    if (!key || typeof key !== 'string') return false;
    // Gemini API 키는 일반적으로 'AI'로 시작하고 39자리
    return key.trim().length > 20 && key.includes('AI');
  };

  // 컴포넌트 마운트 시 저장된 API 키 불러오기
  useEffect(() => {
    try {
      const storedKey = localStorage.getItem('gemini-api-key');
      if (storedKey && validateApiKey(storedKey)) {
        setApiKeyState(storedKey);
      } else if (storedKey) {
        // 유효하지 않은 키가 저장되어 있다면 제거
        localStorage.removeItem('gemini-api-key');
      }
    } catch (e) {
      console.error("localStorage에 접근할 수 없습니다:", e);
    }
  }, []);

  // API 키 설정 함수 (유효성 검증 포함)
  const setApiKey = (key: string | null) => {
    if (key === null) {
      setApiKeyState(null);
      try {
        localStorage.removeItem('gemini-api-key');
      } catch(e) {
        console.error("localStorage에 접근할 수 없습니다:", e);
      }
      return;
    }

    if (!validateApiKey(key)) {
      throw new Error("유효하지 않은 API 키 형식입니다. Gemini API 키를 확인해주세요.");
    }

    setApiKeyState(key);
    try {
      localStorage.setItem('gemini-api-key', key);
    } catch(e) {
      console.error("localStorage에 접근할 수 없습니다:", e);
      throw new Error("API 키 저장에 실패했습니다.");
    }
  };

  // API 키 완전 삭제 함수
  const clearApiKey = () => {
    setApiKeyState(null);
    try {
      localStorage.removeItem('gemini-api-key');
    } catch(e) {
      console.error("localStorage에 접근할 수 없습니다:", e);
    }
  };

  const isLoading = loadingMessage !== null;

  const nextStep = () => setCurrentStep(prev => prev + 1);
  const prevStep = () => setCurrentStep(prev => prev - 1);
  const goToStep = (step: number) => setCurrentStep(step);

  const resetState = () => {
    setCurrentStep(1);
    setFormData(initialFormData);
    setGeneratedPost(initialGeneratedPost);
    setLoadingMessage(null);
    setError(null);
  };

  const value = {
    currentStep,
    formData,
    generatedPost,
    isLoading,
    loadingMessage,
    error,
    apiKey,
    setApiKey,
    validateApiKey,
    clearApiKey,
    setFormData,
    setGeneratedPost,
    setLoadingMessage,
    setError,
    nextStep,
    prevStep,
    goToStep,
    resetState
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext는 AppProvider 내에서 사용되어야 합니다');
  }
  return context;
};
