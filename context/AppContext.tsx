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

  useEffect(() => {
    try {
      const storedKey = localStorage.getItem('gemini-api-key');
      if (storedKey) {
        setApiKeyState(storedKey);
      }
    } catch (e) {
      console.error("Could not access localStorage:", e);
    }
  }, []);

  const setApiKey = (key: string | null) => {
    setApiKeyState(key);
    try {
      if (key) {
        localStorage.setItem('gemini-api-key', key);
      } else {
        localStorage.removeItem('gemini-api-key');
      }
    } catch(e) {
      console.error("Could not access localStorage:", e);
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
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
