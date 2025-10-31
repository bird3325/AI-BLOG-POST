import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import type { GeneratedPost } from '../../types';
import Card from '../shared/Card';
import SelectInput from '../shared/SelectInput';
import { TagIcon } from '../icons/TagIcon';
import { DocumentTextIcon } from '../icons/DocumentTextIcon';
import { ClipboardIcon } from '../icons/ClipboardIcon';
import { TrendingUpIcon } from '../icons/TrendingUpIcon';
import { CodeBracketIcon } from '../icons/CodeBracketIcon';
import { PhotoIcon } from '../icons/PhotoIcon';
import { generateSingleImage, rewriteContent } from '../../services/geminiService';
import { TrashIcon } from '../icons/TrashIcon';
import { ArrowPathIcon } from '../icons/ArrowPathIcon';
import { PlusIcon } from '../icons/PlusIcon';
import { 
  TONE_OPTIONS, EXPERIENCE_OPTIONS, TARGET_AGE_OPTIONS, TARGET_GENDER_OPTIONS, TARGET_INTEREST_OPTIONS 
} from '../../constants';
import { DownloadIcon } from '../icons/DownloadIcon';
import { FolderIcon } from '../icons/FolderIcon';
import { PencilSquareIcon } from '../icons/PencilSquareIcon';
import { SparklesIcon } from '../icons/SparklesIcon';
import AddImageModal from '../shared/AddImageModal';

const getScoreIndicator = (score: number) => {
  if (score >= 80) {
    return {
      color: 'stroke-emerald-400',
      textColor: 'text-emerald-400',
      label: '훌륭함',
    };
  }
  if (score >= 50) {
    return {
      color: 'stroke-yellow-400',
      textColor: 'text-yellow-400',
      label: '좋음',
    };
  }
  return {
    color: 'stroke-rose-500',
    textColor: 'text-rose-500',
    label: '개선 필요',
  };
};


const Step5Preview: React.FC = () => {
  const { generatedPost, resetState, formData } = useAppContext();
  const [editablePost, setEditablePost] = useState<GeneratedPost | null>(generatedPost);
  const [copySuccess, setCopySuccess] = useState('');
  const [regeneratingImageIndex, setRegeneratingImageIndex] = useState<number | null>(null);
  const [isAddImageModalOpen, setIsAddImageModalOpen] = useState(false);
  
  const [isRewritePanelOpen, setIsRewritePanelOpen] = useState(false);
  const [isGeneratingRewrite, setIsGeneratingRewrite] = useState(false);
  const [rewriteOptions, setRewriteOptions] = useState({
      tone: formData.style.tone,
      targetAudience: {
          age: formData.style.targetAudience.age,
          gender: formData.style.targetAudience.gender,
          interest: formData.style.targetAudience.interest,
      },
      experience: formData.style.experience,
      customInstruction: '',
  });


  useEffect(() => {
    setEditablePost(generatedPost);
  }, [generatedPost]);

  if (!editablePost) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-red-500">생성 실패</h2>
        <p className="text-slate-400 mt-4">오류가 발생했습니다. 다시 시도해주세요.</p>
        <button onClick={resetState} className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-md">
          처음부터 시작
        </button>
      </div>
    );
  }
  
  const handleDownloadImage = (base64Data: string, index: number) => {
    if (!editablePost) return;

    const link = document.createElement('a');
    link.href = `data:image/png;base64,${base64Data}`;
    
    // Sanitize title for filename
    const sanitizedTitle = editablePost.title.replace(/[^a-zA-Z0-9ㄱ-힣]/g, '_').substring(0, 30);
    const imageType = editablePost.generatedImages[index]?.type.replace(/[^a-zA-Z0-9ㄱ-힣]/g, '_') || 'image';
    
    // Assume PNG format as the display uses it. The user-selected format is not passed to the image generator.
    const filename = `${sanitizedTitle}_${imageType}_${index + 1}.png`;
    
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRegenerateImage = async (indexToRegenerate: number) => {
    if (!editablePost) return;
    const imageToRegenerate = editablePost.generatedImages[indexToRegenerate];
    if (!imageToRegenerate) return;

    setRegeneratingImageIndex(indexToRegenerate);
    try {
        const { imageStyle, aspectRatio, mood } = formData.options;
        const newImageUrl = await generateSingleImage({ 
            prompt: imageToRegenerate.prompt,
            style: imageStyle,
            aspectRatio,
            mood,
            imageType: imageToRegenerate.type,
        });
        const updatedImages = [...editablePost.generatedImages];
        updatedImages[indexToRegenerate] = { ...imageToRegenerate, url: newImageUrl };
        setEditablePost({ ...editablePost, generatedImages: updatedImages });
    } catch (error) {
        console.error("Failed to regenerate image:", error);
        alert(`이미지 재생성에 실패했습니다: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
        setRegeneratingImageIndex(null);
    }
  };

  const handleDeleteImage = (indexToDelete: number) => {
      if (!editablePost) return;
      const updatedImages = editablePost.generatedImages.filter((_, index) => index !== indexToDelete);
      setEditablePost({ ...editablePost, generatedImages: updatedImages });
  };
  
  const handleImageAdded = (newImage: { url: string; prompt: string; type: string }) => {
    if (!editablePost) return;
    setEditablePost(prev => {
      if (!prev) return null;
      const updatedImages = [...prev.generatedImages, newImage];
      return { ...prev, generatedImages: updatedImages };
    });
  };

  const handleRewriteOptionChange = (key: keyof typeof rewriteOptions, value: any) => {
      setRewriteOptions(prev => ({ ...prev, [key]: value }));
  };
  const handleRewriteAudienceChange = (key: keyof typeof rewriteOptions.targetAudience, value: string) => {
      setRewriteOptions(prev => ({
          ...prev,
          targetAudience: {
              ...prev.targetAudience,
              [key]: value,
          },
      }));
  };

  const handleGenerateRewrite = async () => {
      if (!editablePost) return;

      setIsGeneratingRewrite(true);
      try {
          const newContent = await rewriteContent({
              originalContent: editablePost.content,
              ...rewriteOptions,
          });
          setEditablePost(prev => (prev ? { ...prev, content: newContent } : null));
          setIsRewritePanelOpen(false); // Close panel on success
      } catch (error) {
          console.error("Failed to rewrite content:", error);
          alert(`콘텐츠 재작성에 실패했습니다: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
          setIsGeneratingRewrite(false);
      }
  };

  const scoreIndicator = getScoreIndicator(editablePost.performanceAnalysis.score);

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopySuccess(type);
      setTimeout(() => setCopySuccess(''), 2000);
    }, (err) => {
      console.error('Could not copy text: ', err);
    });
  };

  const handleInputChange = <K extends keyof GeneratedPost>(key: K, value: GeneratedPost[K]) => {
    setEditablePost(prev => prev ? { ...prev, [key]: value } : null);
  };
  
  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const tagsArray = e.target.value.split(',').map(tag => tag.trim());
    handleInputChange('tags', tagsArray);
  };

  const handleValidateSchema = () => {
    if (editablePost?.schemaMarkup) {
      try {
        // Quick check if it's valid JSON before sending
        JSON.parse(editablePost.schemaMarkup);
        const url = `https://search.google.com/test/rich-results?code=${encodeURIComponent(editablePost.schemaMarkup)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
      } catch (e) {
        alert('Schema가 유효한 JSON 형식이 아닙니다. 수정 후 다시 시도해주세요.');
        console.error("Invalid JSON for schema:", e);
      }
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-sky-500">
          AI가 생성한 포스트가 준비되었습니다!
        </h2>
        <p className="mt-2 text-slate-400">아래 내용을 검토, 수정하고 복사하세요.</p>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">제목</label>
          <input
            type="text"
            value={editablePost.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-md py-2 px-3 text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">메타 설명</label>
          <textarea
            value={editablePost.metaDescription}
            onChange={(e) => handleInputChange('metaDescription', e.target.value)}
            rows={3}
            className="w-full bg-slate-900 border border-slate-700 rounded-md py-2 px-3 text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {editablePost.performanceAnalysis && (
          <Card title="AI 성과 분석" icon={<TrendingUpIcon />}>
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="flex-shrink-0 flex flex-col items-center justify-center">
                 <div className="relative flex items-center justify-center h-28 w-28">
                   <svg className="transform -rotate-90" width="112" height="112" viewBox="0 0 120 120">
                     <circle cx="60" cy="60" r="54" fill="none" stroke="#334155" strokeWidth="12" />
                     <circle 
                       cx="60" cy="60" r="54" fill="none" 
                       strokeWidth="12" 
                       strokeLinecap="round"
                       strokeDasharray={339.292}
                       strokeDashoffset={339.292 * (1 - editablePost.performanceAnalysis.score / 100)}
                       className={`transition-all duration-1000 ease-in-out ${scoreIndicator.color}`}
                     />
                   </svg>
                   <div className="absolute flex flex-col items-center">
                    <span className="text-4xl font-bold text-slate-100">{editablePost.performanceAnalysis.score}</span>
                    <span className={`text-sm font-semibold ${scoreIndicator.textColor}`}>{scoreIndicator.label}</span>
                  </div>
                 </div>
                 <span className="mt-2 text-sm font-semibold text-slate-400">성과 점수</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-slate-200 mb-2">AI 피드백:</h4>
                <p className="text-sm text-slate-300 leading-relaxed">{editablePost.performanceAnalysis.feedback}</p>
              </div>
            </div>
          </Card>
        )}

        <Card title="추천 카테고리" icon={<FolderIcon />}>
          <div className="flex flex-wrap gap-2">
            {formData.analysis.categories.map(cat => (
              <span key={cat} className="bg-slate-700 text-emerald-300 text-xs font-medium px-2.5 py-1 rounded-full">{cat}</span>
            ))}
          </div>
        </Card>

        <Card title="태그" icon={<TagIcon />}>
          <input
            type="text"
            value={editablePost.tags.join(', ')}
            onChange={handleTagsChange}
            className="w-full bg-slate-700 border-transparent rounded-md py-2 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </Card>

        <Card title="생성된 이미지" icon={<PhotoIcon />}>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {editablePost.generatedImages.map((image, index) => (
                    <div key={index} className="group relative rounded-lg overflow-hidden border-2 border-slate-700 aspect-square">
                        <img 
                            src={`data:image/png;base64,${image.url}`} 
                            alt={image.prompt} 
                            className="w-full h-full object-cover"
                        />
                         {regeneratingImageIndex === index ? (
                            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                                <ArrowPathIcon className="w-8 h-8 text-white animate-spin" />
                            </div>
                        ) : (
                            <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                                <div className="text-xs text-slate-200 overflow-y-auto max-h-[calc(100%-2.5rem)]">
                                    <p className="font-bold text-sky-400 mb-1">{image.type}</p>
                                    {image.prompt}
                                </div>
                                <div className="flex justify-end items-center gap-2 pt-1">
                                    <button
                                        onClick={() => handleDownloadImage(image.url, index)}
                                        disabled={regeneratingImageIndex !== null}
                                        className="p-1.5 bg-slate-800/80 rounded-full text-emerald-400 hover:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
                                        title="다운로드"
                                    >
                                        <DownloadIcon className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleRegenerateImage(index)}
                                        disabled={regeneratingImageIndex !== null}
                                        className="p-1.5 bg-slate-800/80 rounded-full text-sky-400 hover:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
                                        title="재생성"
                                    >
                                        <ArrowPathIcon className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteImage(index)}
                                        disabled={regeneratingImageIndex !== null}
                                        className="p-1.5 bg-slate-800/80 rounded-full text-rose-500 hover:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors"
                                        title="삭제"
                                    >
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
                <div className="relative rounded-lg border-2 border-dashed border-slate-600 flex items-center justify-center p-2 aspect-square">
                    <button
                        onClick={() => setIsAddImageModalOpen(true)}
                        className="flex flex-col items-center justify-center text-slate-400 hover:text-sky-400 transition-colors w-full h-full"
                    >
                        <PlusIcon className="w-8 h-8" />
                        <span className="text-sm font-medium mt-1">이미지 추가</span>
                    </button>
                </div>
            </div>
        </Card>
        
        <Card title="Schema Markup (JSON-LD)" icon={<CodeBracketIcon />}>
          <div className="relative">
            <textarea
                value={editablePost.schemaMarkup}
                onChange={(e) => handleInputChange('schemaMarkup', e.target.value)}
                rows={8}
                className="w-full bg-slate-900/50 border border-slate-700 rounded-md py-3 px-4 text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm leading-relaxed"
                spellCheck="false"
            />
            <button
                onClick={() => handleCopy(editablePost.schemaMarkup, 'Schema')}
                className="absolute top-3 right-3 bg-slate-700 hover:bg-slate-600 text-slate-300 p-2 rounded-md transition-colors"
                title="Schema 복사"
            >
                {copySuccess === 'Schema' ? (
                    <span className="text-emerald-400 text-xs">복사됨!</span>
                ) : (
                    <ClipboardIcon className="w-5 h-5"/>
                )}
            </button>
          </div>
          <div className="mt-4">
            <button
              onClick={handleValidateSchema}
              className="w-full bg-sky-800 hover:bg-sky-700 text-sky-200 font-semibold py-2 px-4 rounded-md transition-colors flex items-center justify-center gap-2"
            >
              Schema 유효성 검사 (Google)
            </button>
          </div>
        </Card>
        
        <Card
          title="주요 콘텐츠 (마크다운)"
          icon={<DocumentTextIcon />}
          titleActions={
            <button
              onClick={() => setIsRewritePanelOpen(prev => !prev)}
              className="flex items-center gap-2 text-sm text-sky-400 hover:text-sky-300 font-semibold transition-colors"
            >
              <PencilSquareIcon className="w-5 h-5" />
              {isRewritePanelOpen ? '닫기' : '재작성'}
            </button>
          }
        >
            <div className="relative">
                <textarea
                    value={editablePost.content}
                    onChange={(e) => handleInputChange('content', e.target.value)}
                    rows={20}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-md py-3 px-4 text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm leading-relaxed"
                    spellCheck="false"
                />
                <button
                    onClick={() => handleCopy(editablePost.content, 'Content')}
                    className="absolute top-3 right-3 bg-slate-700 hover:bg-slate-600 text-slate-300 p-2 rounded-md transition-colors"
                    title="콘텐츠 복사"
                >
                    {copySuccess === 'Content' ? (
                        <span className="text-emerald-400 text-xs">복사됨!</span>
                    ) : (
                        <ClipboardIcon className="w-5 h-5"/>
                    )}
                </button>
            </div>

            {isRewritePanelOpen && (
              <div className="mt-4 pt-4 border-t border-slate-700 space-y-4 animate-fade-in">
                <h4 className="text-md font-semibold text-slate-200">콘텐츠 재작성 옵션</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <SelectInput
                    label="글의 톤"
                    value={rewriteOptions.tone}
                    onChange={(e) => handleRewriteOptionChange('tone', e.target.value)}
                    options={TONE_OPTIONS}
                  />
                  <SelectInput
                    label="작성자 시점"
                    value={rewriteOptions.experience}
                    onChange={(e) => handleRewriteOptionChange('experience', e.target.value)}
                    options={EXPERIENCE_OPTIONS}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <SelectInput
                    label="대상 연령"
                    value={rewriteOptions.targetAudience.age}
                    onChange={(e) => handleRewriteAudienceChange('age', e.target.value)}
                    options={TARGET_AGE_OPTIONS}
                  />
                  <SelectInput
                    label="대상 성별"
                    value={rewriteOptions.targetAudience.gender}
                    onChange={(e) => handleRewriteAudienceChange('gender', e.target.value)}
                    options={TARGET_GENDER_OPTIONS}
                  />
                  <SelectInput
                    label="대상 관심사"
                    value={rewriteOptions.targetAudience.interest}
                    onChange={(e) => handleRewriteAudienceChange('interest', e.target.value)}
                    options={TARGET_INTEREST_OPTIONS}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">추가 지시사항 (선택)</label>
                  <input
                    type="text"
                    value={rewriteOptions.customInstruction}
                    onChange={(e) => handleRewriteOptionChange('customInstruction', e.target.value)}
                    placeholder="예: 조금 더 유머러스하게, 전문 용어 사용 줄이기"
                    className="w-full bg-slate-700 border-transparent rounded-md py-2 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-500"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={handleGenerateRewrite}
                    disabled={isGeneratingRewrite}
                    className="flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:cursor-wait text-white font-bold py-2 px-4 rounded-md transition-colors"
                  >
                    {isGeneratingRewrite ? (
                      <>
                        <ArrowPathIcon className="w-5 h-5 mr-2 animate-spin" />
                        재작성 중...
                      </>
                    ) : (
                      <>
                        <SparklesIcon className="w-5 h-5 mr-2" />
                        적용하기
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            <div className="text-right text-sm text-slate-500 mt-2">
                글자 수: {editablePost.content.length.toLocaleString()}
            </div>
        </Card>
      </div>
      
      <div className="mt-8 pt-6 border-t border-slate-700 flex flex-col sm:flex-row justify-center items-center gap-4">
        <button
          onClick={resetState}
          className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-6 rounded-md transition-colors w-full sm:w-auto"
        >
          &larr; 다른 포스트 만들기
        </button>
        <div className="flex flex-col items-center gap-1">
            <button
            onClick={() => alert('발행됨! (시뮬레이션)')}
            className="bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-bold py-3 px-8 rounded-md transition-all text-lg shadow-xl w-full sm:w-auto"
            >
            발행 (시뮬레이션)
            </button>
            <p className="text-xs text-sky-400 font-mono">개발 진행중</p>
        </div>
      </div>

      <AddImageModal 
        isOpen={isAddImageModalOpen}
        onClose={() => setIsAddImageModalOpen(false)}
        onImageAdded={handleImageAdded}
      />
    </div>
  );
};

export default Step5Preview;