import React from 'react';
import { useAppContext } from '../../context/AppContext';
import { TONE_OPTIONS, TARGET_AGE_OPTIONS, TARGET_GENDER_OPTIONS, TARGET_INTEREST_OPTIONS, EXPERIENCE_OPTIONS, CONTENT_FORMAT_OPTIONS, CALL_TO_ACTION_OPTIONS } from '../../constants';
import Card from '../shared/Card';
import SelectInput from '../shared/SelectInput';
import { PaintBrushIcon } from '../icons/PaintBrushIcon';
import { UserGroupIcon } from '../icons/UserGroupIcon';
import { BookOpenIcon } from '../icons/BookOpenIcon';
import { LightBulbIcon } from '../icons/LightBulbIcon';
import type { FormData } from '../../types';
import { Bars3BottomLeftIcon } from '../icons/Bars3BottomLeftIcon';
import { BullhornIcon } from '../icons/BullhornIcon';

const Step2Style: React.FC = () => {
  const { formData, setFormData, nextStep, prevStep } = useAppContext();
  const wasAutoSuggested = !!formData.analysis.suggestedStyle;

  const handleStyleChange = (key: keyof FormData['style'], value: string) => {
    setFormData(prev => ({ ...prev, style: { ...prev.style, [key]: value } }));
  };
  
  const handleAudienceChange = (key: keyof FormData['style']['targetAudience'], value: string) => {
    setFormData(prev => ({
      ...prev,
      style: {
        ...prev.style,
        targetAudience: {
          ...prev.style.targetAudience,
          [key]: value
        }
      }
    }));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-center text-slate-100">글의 톤과 독자를 정의하세요</h2>
      <p className="text-center text-slate-400">누구를 위한 글인지, 어떤 스타일을 원하는지 AI에게 알려주세요.</p>

      {wasAutoSuggested && (
        <div className="bg-sky-900/50 border border-sky-800 rounded-lg p-4 flex items-start space-x-3 animate-fade-in">
          <div className="flex-shrink-0 pt-0.5">
            <LightBulbIcon className="h-6 w-6 text-sky-400" />
          </div>
          <div>
            <h3 className="text-md font-semibold text-sky-300">AI 추천</h3>
            <p className="text-sm text-sky-400 mt-1">주제 분석을 바탕으로 AI가 최적의 스타일을 자동으로 설정했습니다. 자유롭게 수정할 수 있습니다.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="글쓰기 스타일" icon={<PaintBrushIcon />}>
          <SelectInput
            label="글의 톤"
            value={formData.style.tone}
            onChange={(e) => handleStyleChange('tone', e.target.value)}
            options={TONE_OPTIONS}
          />
        </Card>
        <Card title="경험 관점" icon={<BookOpenIcon />}>
           <SelectInput
            label="작성자 시점"
            value={formData.style.experience}
            onChange={(e) => handleStyleChange('experience', e.target.value)}
            options={EXPERIENCE_OPTIONS}
          />
        </Card>
      </div>

      <Card title="타겟 독자" icon={<UserGroupIcon />}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SelectInput
            label="연령대"
            value={formData.style.targetAudience.age}
            onChange={(e) => handleAudienceChange('age', e.target.value)}
            options={TARGET_AGE_OPTIONS}
          />
          <SelectInput
            label="성별"
            value={formData.style.targetAudience.gender}
            onChange={(e) => handleAudienceChange('gender', e.target.value)}
            options={TARGET_GENDER_OPTIONS}
          />
           <SelectInput
            label="주요 관심사"
            value={formData.style.targetAudience.interest}
            onChange={(e) => handleAudienceChange('interest', e.target.value)}
            options={TARGET_INTEREST_OPTIONS}
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card title="콘텐츠 형식" icon={<Bars3BottomLeftIcon />}>
          <SelectInput
            label="글의 구조"
            value={formData.style.contentFormat}
            onChange={(e) => handleStyleChange('contentFormat', e.target.value)}
            options={CONTENT_FORMAT_OPTIONS}
          />
        </Card>
        <Card title="콜투액션 (Call to Action)" icon={<BullhornIcon />}>
          <SelectInput
            label="독자 행동 유도"
            value={formData.style.callToAction}
            onChange={(e) => handleStyleChange('callToAction', e.target.value)}
            options={CALL_TO_ACTION_OPTIONS}
          />
          {formData.style.callToAction === '직접 입력' && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-300 mb-1">문구 입력</label>
              <input
                type="text"
                value={formData.style.customCallToAction || ''}
                onChange={(e) => handleStyleChange('customCallToAction', e.target.value)}
                placeholder="예: '지금 바로 할인 쿠폰을 확인하세요!'"
                className="block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition placeholder-slate-400"
              />
            </div>
          )}
        </Card>
      </div>
      
      <div className="mt-8 flex justify-between">
        <button
          onClick={prevStep}
          className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-6 rounded-md transition-colors"
        >
          &larr; 이전
        </button>
        <button
          onClick={nextStep}
          className="bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-6 rounded-md transition-colors"
        >
          다음 단계 &rarr;
        </button>
      </div>
    </div>
  );
};

export default Step2Style;