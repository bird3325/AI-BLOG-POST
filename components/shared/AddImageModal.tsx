import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { generatePromptFromContent, generateSingleImage } from '../../services/geminiService';
import { 
  IMAGE_STYLE_OPTIONS, ASPECT_RATIO_OPTIONS, MOOD_OPTIONS, IMAGE_TYPE_OPTIONS 
} from '../../constants';
import SelectInput from './SelectInput';
import { ArrowPathIcon } from '../icons/ArrowPathIcon';
import { PhotoIcon } from '../icons/PhotoIcon';
import { SparklesIcon } from '../icons/SparklesIcon';

interface AddImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImageAdded: (newImage: { url: string; prompt: string; type: string }) => void;
}

const AddImageModal: React.FC<AddImageModalProps> = ({ isOpen, onClose, onImageAdded }) => {
  const { formData, generatedPost } = useAppContext();
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageOptions, setImageOptions] = useState({
    style: formData.options.imageStyle,
    aspectRatio: formData.options.aspectRatio,
    mood: formData.options.mood,
    type: IMAGE_TYPE_OPTIONS[0],
  });
  const [generationMode, setGenerationMode] = useState<'content' | 'prompt'>('content');
  const [customPrompt, setCustomPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsGenerating(false);
      setImageOptions({
        style: formData.options.imageStyle,
        aspectRatio: formData.options.aspectRatio,
        mood: formData.options.mood,
        type: IMAGE_TYPE_OPTIONS[0],
      });
      setGenerationMode('content');
      setCustomPrompt('');
      setError(null);
    }
  }, [isOpen, formData.options]);

  if (!isOpen || !generatedPost) return null;

  const handleOptionChange = (key: keyof typeof imageOptions, value: string) => {
    setImageOptions(prev => ({ ...prev, [key]: value }));
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      let finalPrompt = '';
      let newImageUrl = '';
      let imageTypeForCallback = imageOptions.type;

      if (generationMode === 'content') {
        finalPrompt = await generatePromptFromContent({
          blogContent: generatedPost.content,
          imageType: imageOptions.type,
          style: imageOptions.style,
          aspectRatio: imageOptions.aspectRatio,
          mood: imageOptions.mood,
        });

        newImageUrl = await generateSingleImage({
          prompt: finalPrompt,
          style: imageOptions.style,
          aspectRatio: imageOptions.aspectRatio,
          mood: imageOptions.mood,
          imageType: imageOptions.type,
        });
      } else { // 'prompt' mode
        if (!customPrompt.trim()) {
          setError('프롬프트를 입력해주세요.');
          setIsGenerating(false);
          return;
        }
        finalPrompt = customPrompt;

        newImageUrl = await generateSingleImage({
          prompt: finalPrompt,
          imageType: imageOptions.type, // Pass type for context, but not style/ratio/mood
        });
      }

      onImageAdded({ url: newImageUrl, prompt: finalPrompt, type: imageTypeForCallback });
      onClose(); // Close modal on success
    } catch (error) {
      console.error("Failed to add new image:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      setError(`이미지 추가에 실패했습니다: ${errorMessage}`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 border border-slate-700 w-full max-w-2xl animate-fade-in-up"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="mr-3 text-indigo-400">
                <PhotoIcon />
            </div>
            <h3 className="text-xl font-semibold text-slate-200">새 이미지 생성</h3>
          </div>
        </div>
        
        <div className="mb-6">
          <div className="flex border-b border-slate-700">
            <button
              onClick={() => setGenerationMode('content')}
              className={`py-2 px-4 text-sm font-medium transition-colors ${
                generationMode === 'content'
                  ? 'border-b-2 border-sky-400 text-sky-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              콘텐츠 기반 생성
            </button>
            <button
              onClick={() => setGenerationMode('prompt')}
              className={`py-2 px-4 text-sm font-medium transition-colors ${
                generationMode === 'prompt'
                  ? 'border-b-2 border-sky-400 text-sky-400'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              프롬프트로 생성
            </button>
          </div>
        </div>

        {generationMode === 'content' ? (
          <p className="text-sm text-slate-400 mb-6 animate-fade-in">블로그 내용과 아래 옵션에 맞춰 AI가 새로운 이미지를 생성합니다.</p>
        ) : (
          <div className="mb-6 animate-fade-in">
            <label className="block text-sm font-medium text-slate-300 mb-2">이미지 프롬프트 (영어로)</label>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              rows={3}
              placeholder="예: A photorealistic image of a delicious bowl of ramen on a wooden table, warm lighting, cinematic."
              className="w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
            />
          </div>
        )}
        
        {generationMode === 'content' && (
          <div className="space-y-4 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectInput
                label="이미지 타입"
                value={imageOptions.type}
                onChange={(e) => handleOptionChange('type', e.target.value)}
                options={IMAGE_TYPE_OPTIONS}
              />
              <SelectInput
                label="이미지 스타일"
                value={imageOptions.style}
                onChange={(e) => handleOptionChange('style', e.target.value)}
                options={IMAGE_STYLE_OPTIONS}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SelectInput
                label="이미지 비율"
                value={imageOptions.aspectRatio}
                onChange={(e) => handleOptionChange('aspectRatio', e.target.value)}
                options={ASPECT_RATIO_OPTIONS}
              />
              <SelectInput
                label="이미지 분위기"
                value={imageOptions.mood}
                onChange={(e) => handleOptionChange('mood', e.target.value)}
                options={MOOD_OPTIONS}
              />
            </div>
          </div>
        )}
        
        {error && <p className="text-red-400 text-sm mt-4 text-center">{error}</p>}

        <div className="mt-8 flex justify-end gap-4">
            <button 
                onClick={onClose}
                disabled={isGenerating}
                className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-6 rounded-md transition-colors disabled:opacity-50"
            >
                취소
            </button>
            <button 
                onClick={handleGenerate} 
                disabled={isGenerating} 
                className="flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:cursor-wait text-white font-bold py-2 px-6 rounded-md transition-all duration-300 shadow-lg"
            >
                {isGenerating ? (
                    <>
                        <ArrowPathIcon className="w-5 h-5 mr-2 animate-spin" />
                        생성 중...
                    </>
                ) : (
                    <>
                        <SparklesIcon className="w-5 h-5 mr-2"/>
                        이미지 생성
                    </>
                )}
            </button>
        </div>
      </div>
    </div>
  );
};

export default AddImageModal;