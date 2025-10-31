export interface FormData {
  topic: string;
  analysis: {
    keywords: string[];
    categories: string[];
    competition: string;
    timing: {
      seasonality: string;
      events: string;
      advice: string;
    };
    suggestedStyle?: {
      tone: string;
      experience: string;
      targetAudience: {
        age: string;
        gender: string;
        interest: string;
      };
    };
  };
  style: {
    tone: string;
    targetAudience: {
      age: string;
      gender: string;
      interest: string;
    };
    experience: string;
    contentFormat: string;
    callToAction: string;
    customCallToAction?: string;
  };
  options: {
    length: string;
    imageTypes: string[];
    imageFormat: string;
    platform: string;
    imageStyle: string;
    aspectRatio: string;
    mood: string;
    referenceImage?: {
      data: string;
      mimeType: string;
    };
  };
}

export interface GeneratedPost {
  title: string;
  metaDescription: string;
  tags: string[];
  content: string; // Markdown content
  performanceAnalysis: {
    score: number;
    feedback: string;
  };
  schemaMarkup: string;
  imagePrompts: string[];
  generatedImages: {
    url: string; // base64 string
    prompt: string;
    type: string;
  }[];
}