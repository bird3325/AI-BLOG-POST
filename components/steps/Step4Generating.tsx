import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { generateImages } from '../../services/geminiService';

const Step4Generating: React.FC = () => {
  const { goToStep, generatedPost, setGeneratedPost, formData } = useAppContext();
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState("AI 엔진을 준비 중입니다...");

  useEffect(() => {
    const createImages = async () => {
      if (!generatedPost || !generatedPost.imagePrompts || generatedPost.imagePrompts.length === 0) {
        setStatusText("이미지 생성 없이 진행합니다...");
        setProgress(100);
        setTimeout(() => goToStep(5), 1000);
        return;
      }

      const prompts = generatedPost.imagePrompts;
      
      const handleProgress = (progressUpdate: { current: number; total: number; status: string }) => {
        setProgress((progressUpdate.current / progressUpdate.total) * 100);
        setStatusText(progressUpdate.status);
      };

      try {
        const base64Images = await generateImages(prompts, handleProgress);
        
        const finalImages = base64Images.map((url, index) => ({
            url,
            prompt: prompts[index],
            type: formData.options.imageTypes[index] || '본문 이미지',
        })).filter(img => img.url); // Filter out failed ones

        setGeneratedPost(prev => prev ? { ...prev, generatedImages: finalImages } : null);
        
        setTimeout(() => goToStep(5), 500); // Short delay to show completion
        
      } catch (error) {
          console.error("Image generation process failed:", error);
          setStatusText("이미지 생성 중 오류가 발생했습니다.");
          setTimeout(() => goToStep(5), 1500);
      }
    };

    createImages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  return (
    <div className="text-center flex flex-col items-center justify-center min-h-[300px] animate-fade-in">
      <h2 className="text-3xl font-bold text-sky-400 mb-4">콘텐츠에 생명을 불어넣는 중...</h2>
      <p className="text-slate-400 mb-8">AI가 블로그 포스트에 사용할 이미지를 생성하고 있습니다. 잠시만 기다려주세요.</p>
      
      <div className="w-full space-y-4 pt-4">
        <div className="relative w-full bg-slate-700 rounded-full h-5 overflow-hidden border border-slate-600 shadow-inner">
          <div 
            className="bg-gradient-to-r from-sky-500 to-indigo-500 h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          ></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-bold text-white text-sm tracking-wider mix-blend-difference">
              {Math.round(progress)}%
            </span>
          </div>
        </div>
        
        <div className="h-5 text-center">
            <span className="text-sm font-medium text-slate-300" title={statusText}>
                {statusText}
            </span>
        </div>
      </div>
    </div>
  );
};

export default Step4Generating;