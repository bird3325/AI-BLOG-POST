import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { LENGTH_OPTIONS, PLATFORM_OPTIONS, IMAGE_TYPE_OPTIONS, IMAGE_FORMAT_OPTIONS, IMAGE_STYLE_OPTIONS, ASPECT_RATIO_OPTIONS, MOOD_OPTIONS } from '../../constants';
import Card from '../shared/Card';
import SelectInput from '../shared/SelectInput';
import { Cog6ToothIcon } from '../icons/Cog6ToothIcon';
import { generatePost, generateImages } from '../../services/geminiService';
import type { FormData } from '../../types';
import { PhotoIcon } from '../icons/PhotoIcon';
import { TrashIcon } from '../icons/TrashIcon';
import { ChevronUpIcon } from '../icons/ChevronUpIcon';


const Step3Options: React.FC = () => {
  const { formData, setFormData, prevStep, goToStep, setError, setGeneratedPost } = useAppContext();
  const [isReferencePanelOpen, setIsReferencePanelOpen] = useState(!!formData.options.referenceImage);
  const [isGeneratingPost, setIsGeneratingPost] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStatus, setGenerationStatus] = useState('');

  const handleOptionsChange = (key: keyof Omit<FormData['options'], 'imageTypes' | 'referenceImage'>, value: string | number) => {
    setFormData(prev => ({ ...prev, options: { ...prev.options, [key]: value } }));
  };

  const handleImageTypesChange = (type: string) => {
    setFormData(prev => {
      const newImageTypes = prev.options.imageTypes.includes(type)
        ? prev.options.imageTypes.filter(t => t !== type)
        : [...prev.options.imageTypes, type];
      return { ...prev, options: { ...prev.options, imageTypes: newImageTypes } };
    });
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        if (file.size > 4 * 1024 * 1024) { // 4MB limit
          setError("이미지 파일은 4MB를 초과할 수 없습니다.");
          return;
        }
        setError(null);
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1];
          setFormData(prev => ({
            ...prev,
            options: {
              ...prev.options,
              referenceImage: {
                data: base64String,
                mimeType: file.type,
              }
            }
          }));
          setIsReferencePanelOpen(true);
        };
        reader.readAsDataURL(file);
      }
    };

    const handleRemoveImage = () => {
       setFormData(prev => ({
            ...prev,
            options: {
              ...prev.options,
              referenceImage: undefined
            }
        }));
    }

  const handleGenerate = async () => {
    if (formData.options.imageTypes.length === 0) {
      setError("하나 이상의 이미지 타입을 선택해야 합니다.");
      return;
    }
    
    setIsGeneratingPost(true);
    setGenerationProgress(0);
    setGenerationStatus("포스트 생성을 준비 중입니다...");
    setError(null);
    
    try {
      // Step 1: Generate Post Content
      setGenerationStatus("AI가 콘텐츠 구조를 설계 중입니다...");
      await new Promise(res => setTimeout(res, 200));
      setGenerationProgress(10);
      setGenerationStatus("초안을 작성하고 있습니다...");
      
      const postContentAndPrompts = await generatePost(formData);
      
      setGenerationProgress(50);
      setGenerationStatus("콘텐츠 생성 완료! 이미지 생성을 시작합니다.");
      await new Promise(res => setTimeout(res, 500));

      // Step 2: Generate Images
      const prompts = postContentAndPrompts.imagePrompts;
      if (!prompts || prompts.length === 0) {
        setGenerationStatus("이미지가 필요하지 않습니다. 포스트를 마무리합니다.");
        setGeneratedPost({
            ...postContentAndPrompts,
            generatedImages: [],
        });
        setGenerationProgress(100);
        setTimeout(() => goToStep(4), 1000);
        return;
      }
      
      const handleImageProgress = (progressUpdate: { current: number; total: number; status: string }) => {
        const imageProgress = (progressUpdate.current / progressUpdate.total) * 50; // Images take up 50% of the bar (from 50 to 100)
        setGenerationProgress(50 + imageProgress);
        setGenerationStatus(progressUpdate.status);
      };

      const base64Images = await generateImages(prompts, handleImageProgress);
        
      const finalImages = base64Images.map((url, index) => ({
          url,
          prompt: prompts[index],
          type: formData.options.imageTypes[index] || '본문 이미지',
      })).filter(img => img.url);

      setGeneratedPost({
          ...postContentAndPrompts,
          generatedImages: finalImages,
      });
      
      setGenerationProgress(100);

      setTimeout(() => {
        goToStep(4);
      }, 500);

    } catch (err: any) {
      setError(err.message || "생성 중 오류가 발생했습니다.");
      setIsGeneratingPost(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-center text-slate-100">마지막 단계</h2>
      <p className="text-center text-slate-400">블로그 포스트의 최종 매개변수를 설정하세요.</p>

      <Card title="콘텐츠 및 이미지 설정" icon={<Cog6ToothIcon />}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Column 1: Content settings */}
          <div className="space-y-6">
            <SelectInput
              label="글 길이"
              value={formData.options.length}
              onChange={(e) => handleOptionsChange('length', e.target.value)}
              options={LENGTH_OPTIONS}
              disabled={isGeneratingPost}
            />
            <SelectInput
              label="플랫폼 최적화"
              value={formData.options.platform}
              onChange={(e) => handleOptionsChange('platform', e.target.value)}
              options={PLATFORM_OPTIONS}
              disabled={isGeneratingPost}
            />
          </div>
          
          {/* Column 2: Image types and format */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">이미지 타입 (생성 개수: {formData.options.imageTypes.length})</label>
              <div className="grid grid-cols-1 gap-y-2">
                {IMAGE_TYPE_OPTIONS.map((type) => (
                  <div key={type} className="flex items-center">
                    <input
                      id={`image-type-${type}`}
                      type="checkbox"
                      checked={formData.options.imageTypes.includes(type)}
                      onChange={() => handleImageTypesChange(type)}
                      disabled={isGeneratingPost}
                      className="h-4 w-4 rounded border-slate-500 bg-slate-700 text-indigo-600 focus:ring-indigo-600 transition disabled:bg-slate-800 disabled:cursor-not-allowed"
                    />
                    <label htmlFor={`image-type-${type}`} className="ml-2 block text-sm text-slate-300 select-none">
                      {type}
                    </label>
                  </div>
                ))}
              </div>
            </div>
             <SelectInput
                label="이미지 포맷"
                value={formData.options.imageFormat}
                onChange={(e) => handleOptionsChange('imageFormat', e.target.value)}
                options={IMAGE_FORMAT_OPTIONS}
                disabled={isGeneratingPost}
              />
          </div>

          {/* Column 3: New detailed image options */}
          <div className="space-y-6">
             <SelectInput
                label="이미지 스타일"
                value={formData.options.imageStyle}
                onChange={(e) => handleOptionsChange('imageStyle', e.target.value)}
                options={IMAGE_STYLE_OPTIONS}
                disabled={isGeneratingPost}
              />
               <SelectInput
                label="이미지 비율"
                value={formData.options.aspectRatio}
                onChange={(e) => handleOptionsChange('aspectRatio', e.target.value)}
                options={ASPECT_RATIO_OPTIONS}
                disabled={isGeneratingPost}
              />
               <SelectInput
                label="이미지 분위기"
                value={formData.options.mood}
                onChange={(e) => handleOptionsChange('mood', e.target.value)}
                options={MOOD_OPTIONS}
                disabled={isGeneratingPost}
              />
          </div>
        </div>
        
        <div className={`mt-8 pt-6 border-t border-slate-700 ${isGeneratingPost ? 'opacity-50 pointer-events-none' : ''}`}>
          <button
            onClick={() => setIsReferencePanelOpen(prev => !prev)}
            className="w-full flex items-center justify-between p-3 rounded-md shadow-sm transition-colors bg-slate-700 border border-slate-600 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-expanded={isReferencePanelOpen}
            aria-controls="reference-image-panel"
          >
            <div className="flex items-center">
              <PhotoIcon className="w-5 h-5 mr-3 text-sky-400" />
              <h4 className="text-md font-semibold text-slate-200">참고 이미지</h4>
            </div>
            <ChevronUpIcon className={`w-5 h-5 text-slate-400 transition-transform ${!isReferencePanelOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {isReferencePanelOpen && (
            <div id="reference-image-panel" className="mt-4 animate-fade-in">
              <p className="text-sm mb-4 text-slate-400">
                AI가 콘텐츠를 생성할 때 참고할 이미지를 업로드하세요. 여행 사진, 제품 이미지 등을 추가하면 더 정확하고 풍부한 내용의 포스트가 생성됩니다.
              </p>
              {formData.options.referenceImage ? (
                <div className="relative group">
                  <img
                    src={`data:${formData.options.referenceImage.mimeType};base64,${formData.options.referenceImage.data}`}
                    alt="Reference preview"
                    className="w-full h-auto max-h-64 object-contain rounded-md border border-slate-600"
                  />
                  <button
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 p-2 bg-black/60 rounded-full text-white hover:bg-black/80 transition-opacity opacity-0 group-hover:opacity-100"
                    title="이미지 제거"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-center w-full">
                  <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-48 border-2 border-slate-600 border-dashed rounded-lg cursor-pointer bg-slate-800/50 hover:bg-slate-700/50 transition">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <svg className="w-8 h-8 mb-4 text-slate-500" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 16"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"/></svg>
                      <p className="mb-2 text-sm text-slate-400"><span className="font-semibold">클릭하여 업로드</span> 또는 드래그 앤 드롭</p>
                      <p className="text-xs text-slate-500">PNG, JPG, WEBP (최대 4MB)</p>
                    </div>
                    <input id="file-upload" type="file" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} disabled={isGeneratingPost} />
                  </label>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
      
      {isGeneratingPost ? (
        <div className="mt-8 w-full space-y-4 pt-4 animate-fade-in">
            <div className="relative w-full bg-slate-700 rounded-full h-5 overflow-hidden border border-slate-600 shadow-inner">
                <div
                    className="bg-gradient-to-r from-emerald-500 to-sky-600 h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${generationProgress}%` }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-bold text-white text-sm tracking-wider mix-blend-difference">
                        {Math.round(generationProgress)}%
                    </span>
                </div>
            </div>
            <div className="h-5 text-center">
                <span className="text-sm font-medium text-slate-300">
                    {generationStatus}
                </span>
            </div>
        </div>
      ) : (
        <div className="mt-8 flex justify-between items-center">
            <button
            onClick={prevStep}
            className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-6 rounded-md transition-colors"
            >
            &larr; 이전
            </button>
            <button
            onClick={handleGenerate}
            className="bg-gradient-to-r from-emerald-500 to-sky-600 hover:from-emerald-600 hover:to-sky-700 disabled:from-slate-700 disabled:to-slate-800 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold py-3 px-8 rounded-md transition-all duration-300 text-lg shadow-xl"
            >
            ✨ 포스트 생성
            </button>
        </div>
      )}
    </div>
  );
};

export default Step3Options;