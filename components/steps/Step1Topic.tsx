import React, { useState, useEffect, useCallback } from 'react';
import { useAppContext } from '../../context/AppContext';
import { analyzeTopic, getTrendingTopics } from '../../services/geminiService';
import Card from '../shared/Card';
import { LightBulbIcon } from '../icons/LightBulbIcon';
import { TagIcon } from '../icons/TagIcon';
import { FolderIcon } from '../icons/FolderIcon';
import { ChartBarIcon } from '../icons/ChartBarIcon';
import { SparklesIcon } from '../icons/SparklesIcon';
import { FireIcon } from '../icons/FireIcon';
import { CalendarDaysIcon } from '../icons/CalendarDaysIcon';
import { ArrowPathIcon } from '../icons/ArrowPathIcon';

const Step1Topic: React.FC = () => {
  const { formData, setFormData, nextStep, setError, error } = useAppContext();
  const [localTopic, setLocalTopic] = useState(formData.topic);
  const [trendingTopics, setTrendingTopics] = useState<string[]>([]);
  const [trendsLoading, setTrendsLoading] = useState(true);
  const [trendsError, setTrendsError] = useState<string | null>(null);
  const [showAllTrends, setShowAllTrends] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisStatus, setAnalysisStatus] = useState('');

  const handleRefreshTrends = useCallback(async () => {
    setTrendsLoading(true);
    setTrendsError(null);
    try {
      const topics = await getTrendingTopics();
      setTrendingTopics(topics);
    } catch (err: any) {
      setTrendsError("트렌드 키워드를 불러오는데 실패했습니다.");
      console.error(err);
    } finally {
      setTrendsLoading(false);
    }
  }, []);

  useEffect(() => {
    handleRefreshTrends();
  }, [handleRefreshTrends]);

  const handleAnalyze = async (topicToAnalyze: string) => {
    if (!topicToAnalyze.trim()) {
      setError("주제를 입력해주세요.");
      return;
    }
    setLocalTopic(topicToAnalyze);
    setError(null);
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisStatus("분석 시작...");

    const analysisSteps = [
      { p: 25, s: "관련 키워드 추출 중..." },
      { p: 50, s: "경쟁 환경 분석 중..." },
      { p: 75, s: "최적의 포스팅 시기 탐색 중..." },
      { p: 90, s: "스타일 추천 생성 중..." },
    ];
    let stepIndex = 0;

    const progressInterval = setInterval(() => {
      if (stepIndex < analysisSteps.length) {
        const currentStep = analysisSteps[stepIndex];
        setAnalysisProgress(currentStep.p);
        setAnalysisStatus(currentStep.s);
        stepIndex++;
      }
    }, 700);

    try {
      const analysis = await analyzeTopic(topicToAnalyze);
      clearInterval(progressInterval);
      setAnalysisProgress(100);
      setAnalysisStatus("분석 완료!");
      
      setTimeout(() => {
        setFormData(prev => ({
          ...prev,
          topic: topicToAnalyze,
          analysis,
          ...(analysis.suggestedStyle && { style: analysis.suggestedStyle }),
        }));
        setIsAnalyzing(false);
      }, 500);

    } catch (err: any) {
      clearInterval(progressInterval);
      setError(err.message || "알 수 없는 오류가 발생했습니다.");
      setIsAnalyzing(false);
    }
  };

  const hasAnalysis = formData.analysis.keywords.length > 0;
  const topicsToShow = showAllTrends ? trendingTopics : trendingTopics.slice(0, 15);

  return (
    <div className="space-y-6 animate-fade-in">
      <h2 className="text-2xl font-bold text-center text-slate-100">여러분의 아이디어로 시작해 보세요</h2>
      <p className="text-center text-slate-400">아래에 블로그 포스트 주제를 입력하거나, 오늘의 트렌드 키워드에서 선택해 보세요.</p>
      
      <Card 
        title="오늘의 트렌드 키워드" 
        icon={<FireIcon className="text-orange-400" />}
        titleActions={
          <button
            onClick={handleRefreshTrends}
            disabled={trendsLoading || isAnalyzing}
            className="text-slate-400 hover:text-sky-400 disabled:text-slate-600 disabled:cursor-wait transition-colors"
            title="새로고침"
          >
            <ArrowPathIcon className={`w-5 h-5 ${trendsLoading ? 'animate-spin' : ''}`} />
          </button>
        }
      >
        {trendsLoading && <div className="text-center text-slate-400">트렌드를 불러오는 중...</div>}
        {trendsError && <p className="text-red-400 text-center">{trendsError}</p>}
        {!trendsLoading && !trendsError && trendingTopics.length > 0 && (
          <>
            <div className="flex flex-wrap gap-2">
              {topicsToShow.map((topic, index) => (
                <button
                  key={`${topic}-${index}`}
                  onClick={() => setLocalTopic(topic)}
                  disabled={isAnalyzing}
                  className="flex items-center bg-slate-700 hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 text-cyan-300 text-sm font-medium px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                >
                  <span className="font-mono text-xs text-slate-400 mr-1.5">{index + 1}.</span>
                  {topic}
                </button>
              ))}
            </div>
            {trendingTopics.length > 15 && (
              <div className="mt-4 text-center">
                <button
                  onClick={() => setShowAllTrends(!showAllTrends)}
                  className="text-sm font-medium text-sky-400 hover:text-sky-300 transition-colors"
                >
                  {showAllTrends ? '▲ 접기' : '더보기 (Top 50)...'}
                </button>
              </div>
            )}
          </>
        )}
      </Card>
      
      {isAnalyzing ? (
         <div className="w-full space-y-4 pt-4 animate-fade-in">
            <div className="relative w-full bg-slate-700 rounded-full h-5 overflow-hidden border border-slate-600 shadow-inner">
                <div
                    className="bg-gradient-to-r from-sky-500 to-indigo-500 h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${analysisProgress}%` }}
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="font-bold text-white text-sm tracking-wider mix-blend-difference">
                        {Math.round(analysisProgress)}%
                    </span>
                </div>
            </div>
            <div className="h-5 text-center">
                <span className="text-sm font-medium text-slate-300">
                    {analysisStatus}
                </span>
            </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            value={localTopic}
            onChange={(e) => setLocalTopic(e.target.value)}
            placeholder="예: '서울 3일 여행 가이드'"
            className="flex-grow bg-slate-700 border border-slate-600 rounded-md shadow-sm py-3 px-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition placeholder-slate-400"
          />
          <button
            onClick={() => handleAnalyze(localTopic)}
            className="flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-md transition-all duration-300 shadow-lg"
          >
            <SparklesIcon className="w-5 h-5 mr-2"/>
            주제 분석
          </button>
        </div>
      )}

      {error && <p className="text-red-400 text-center">{error}</p>}
      
      {hasAnalysis && (
        <div className="mt-8 space-y-6 animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card title="추천 키워드" icon={<TagIcon />}>
              <div className="flex flex-wrap gap-2">
                {formData.analysis.keywords.map(kw => (
                  <span key={kw} className="bg-slate-700 text-sky-300 text-xs font-medium px-2.5 py-1 rounded-full">{kw}</span>
                ))}
              </div>
            </Card>
            <Card title="추천 카테고리" icon={<FolderIcon />}>
              <div className="flex flex-wrap gap-2">
                {formData.analysis.categories.map(cat => (
                  <span key={cat} className="bg-slate-700 text-emerald-300 text-xs font-medium px-2.5 py-1 rounded-full">{cat}</span>
                ))}
              </div>
            </Card>
          </div>
          <Card title="경쟁 분석" icon={<ChartBarIcon />}>
            <p className="text-sm">{formData.analysis.competition}</p>
          </Card>
          {formData.analysis.timing && (
             <Card title="시기 및 이벤트 분석" icon={<CalendarDaysIcon />}>
              <div className="space-y-3">
                <div>
                  <h4 className="font-semibold text-slate-300">계절성</h4>
                  <p className="text-sm">{formData.analysis.timing.seasonality}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-300">관련 이벤트</h4>
                  <p className="text-sm">{formData.analysis.timing.events}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-300">포스팅 전략</h4>
                  <p className="text-sm">{formData.analysis.timing.advice}</p>
                </div>
              </div>
            </Card>
          )}
        </div>
      )}

      <div className="mt-8 flex justify-end">
        <button
          onClick={nextStep}
          disabled={!hasAnalysis || isAnalyzing}
          className="bg-sky-600 hover:bg-sky-700 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-md transition-colors"
        >
          다음 단계 &rarr;
        </button>
      </div>
    </div>
  );
};

export default Step1Topic;