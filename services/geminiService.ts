import { GoogleGenAI, Type, Modality } from "@google/genai";
import type { FormData, GeneratedPost } from '../types';
import { TONE_OPTIONS, EXPERIENCE_OPTIONS, TARGET_AGE_OPTIONS, TARGET_GENDER_OPTIONS, TARGET_INTEREST_OPTIONS } from '../constants';

const getGenAI = (): GoogleGenAI => {
  const apiKey = typeof window !== 'undefined' ? localStorage.getItem('gemini-api-key') : null;
  
  if (!apiKey) {
    // This will be caught by handleGeminiError and shown to the user.
    throw new Error("API 키가 설정되지 않았습니다. 우측 상단 설정(⚙️)에서 API 키를 입력해주세요.");
  }
  
  return new GoogleGenAI({ apiKey });
};


const handleGeminiError = (error: any): Error => {
  console.error("Gemini API Error:", error);

  let errorString = '';
  if (typeof error === 'string') {
    errorString = error;
  } else if (error instanceof Error) {
    errorString = error.message;
  } else if (typeof error === 'object' && error !== null) {
    errorString = JSON.stringify(error);
  }

  // Check for structured Google AI API error
  if (errorString.includes('error') && errorString.includes('code') && errorString.includes('status')) {
      try {
          const jsonMatch = errorString.match(/({.*})/);
          if (jsonMatch && jsonMatch[0]) {
              const parsedError = JSON.parse(jsonMatch[0]);
              if (parsedError.error) {
                  const { code, message, status } = parsedError.error;
                  if (status === 'RESOURCE_EXHAUSTED' || code === 429) {
                      return new Error("API 할당량을 초과했습니다. 우측 상단 설정(⚙️)에서 사용량 확인 및 결제 정보 업데이트 방법을 확인하세요.");
                  }
                  if (message && message.toLowerCase().includes('api key not valid')) {
                      return new Error("API 키가 유효하지 않습니다. 우측 상단 설정(⚙️)에서 API 키 관리 방법을 확인하세요.");
                  }
                  return new Error(`API 오류: ${message || '알 수 없는 오류'} (코드: ${code})`);
              }
          }
      } catch (e) {
          console.error("Could not parse Gemini API error JSON:", e);
      }
  }

  // Fallback for other errors
  if (error instanceof Error) {
    return new Error(`오류가 발생했습니다: ${error.message}`);
  }
  return new Error("알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
};


export const getTrendingTopics = async (): Promise<string[]> => {
  try {
    const ai = getGenAI();
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const today = `${year}-${month}-${day}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a trend analysis expert. Provide a JSON response containing the top 50 trending search keywords in South Korea for today, ${today}. The JSON object must have a single key "trends" which is an array of 50 strings. IMPORTANT: All keywords in the 'trends' array must be in Korean.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            trends: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "An array of 50 trending keywords in South Korea, written in Korean."
            }
          },
          required: ["trends"]
        }
      }
    });

    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);
    return parsed.trends;

  } catch (error) {
    throw handleGeminiError(error);
  }
};


export const analyzeTopic = async (topic: string): Promise<FormData['analysis']> => {
  try {
    const ai = getGenAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are an expert SEO and content strategist. For the blog topic "${topic}", analyze it and provide a JSON response. The JSON object should have five keys:
      1. "keywords": an array of 8-10 relevant long-tail keywords.
      2. "categories": an array of 3-5 suitable category suggestions in hierarchical order (e.g., "여행 > 대한민국 > 서울").
      3. "competition": a brief, 2-3 sentence analysis of the competition for this topic.
      4. "timing": an object with three keys: "seasonality" (a brief analysis of the topic's seasonality), "events" (relevant events or holidays), and "advice" (strategic advice on when to post for maximum impact).
      5. "suggestedStyle": An object with three keys: "tone", "experience", and "targetAudience".
           - For "tone", choose the most appropriate value from this list: [${TONE_OPTIONS.join(', ')}].
           - For "experience", choose the most appropriate value from this list: [${EXPERIENCE_OPTIONS.join(', ')}].
           - For "targetAudience", it must be an object with three keys:
             - "age": Choose one from [${TARGET_AGE_OPTIONS.join(', ')}].
             - "gender": Choose one from [${TARGET_GENDER_OPTIONS.join(', ')}].
             - "interest": Choose one from [${TARGET_INTEREST_OPTIONS.join(', ')}].
      IMPORTANT: All text content in the JSON response must be written in Korean. The values for the suggestedStyle must exactly match one of the provided options.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "An array of 8-10 relevant long-tail keywords in Korean."
            },
            categories: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "An array of 3-5 suitable category suggestions in Korean."
            },
            competition: {
              type: Type.STRING,
              description: "A brief analysis of the competition in Korean."
            },
            timing: {
              type: Type.OBJECT,
              properties: {
                seasonality: { type: Type.STRING, description: "Analysis of the topic's seasonality in Korean." },
                events: { type: Type.STRING, description: "Relevant events or holidays in Korean." },
                advice: { type: Type.STRING, description: "Strategic advice on when to post in Korean." }
              },
              required: ["seasonality", "events", "advice"]
            },
            suggestedStyle: {
              type: Type.OBJECT,
              properties: {
                tone: { type: Type.STRING, description: `One of: ${TONE_OPTIONS.join(', ')}` },
                experience: { type: Type.STRING, description: `One of: ${EXPERIENCE_OPTIONS.join(', ')}` },
                targetAudience: {
                  type: Type.OBJECT,
                  properties: {
                    age: { type: Type.STRING, description: `One of: ${TARGET_AGE_OPTIONS.join(', ')}` },
                    gender: { type: Type.STRING, description: `One of: ${TARGET_GENDER_OPTIONS.join(', ')}` },
                    interest: { type: Type.STRING, description: `One of: ${TARGET_INTEREST_OPTIONS.join(', ')}` },
                  },
                  required: ['age', 'gender', 'interest']
                }
              },
              required: ['tone', 'experience', 'targetAudience']
            }
          },
          required: ["keywords", "categories", "competition", "timing", "suggestedStyle"]
        }
      }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);

  } catch (error) {
    throw handleGeminiError(error);
  }
};


export const generatePost = async (formData: FormData): Promise<Omit<GeneratedPost, 'generatedImages'>> => {
  const imageCount = formData.options.imageTypes.length;
  const imageTypesString = formData.options.imageTypes.join(', ');

  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const today = `${year}-${month}-${day}`;

  const prompt = `
    You are an expert blog writer with deep knowledge of SEO and platform-specific content optimization. Your task is to generate a complete blog post, image prompts, performance analysis, and schema markup based on the following specifications. The current date is ${today}, so all content should be relevant as of today.

    **Core Topic:** ${formData.topic}
    ${formData.options.referenceImage ? `
    **Reference Image:**
    A reference image has been provided. Use this image as a primary source of context and inspiration. Describe it, analyze its contents, and weave observations from it directly into the blog post. The image prompts you generate should also be thematically linked to this reference image.` : ''}

    **Targeting & Style:**
    - **Tone:** ${formData.style.tone}
    - **Target Audience:** ${formData.style.targetAudience.age}, ${formData.style.targetAudience.gender}, with an interest in ${formData.style.targetAudience.interest}.
    - **Experience Perspective:** ${formData.style.experience}.
    - **Content Format:** ${formData.style.contentFormat}. Structure the post accordingly (e.g., as a listicle, how-to guide, etc.).
    - **Call to Action:** ${
        formData.style.callToAction === '직접 입력' && formData.style.customCallToAction
          ? `Include this exact call to action at the end: "${formData.style.customCallToAction}"`
          : formData.style.callToAction === '없음'
          ? 'Do not include a call to action.'
          : `Include a call to action at the end to encourage readers to: ${formData.style.callToAction}.`
      }
    - **Target Platform:** ${formData.options.platform}. Adapt the structure, language, and formatting for this platform.

    **Content Requirements:**
    - **Include Keywords:** Naturally weave in these keywords: ${formData.analysis.keywords.join(', ')}.
    - **Length:** Aim for a ${formData.options.length}.
    - **Structure:** The post must be well-structured with Markdown (using H2 for main sections and H3 for sub-sections), paragraphs, and lists. The content should be immediately ready for copy-pasting into a blog editor. IMPORTANT: The 'content' field must NOT include the main title (H1 heading). It should start directly with the first paragraph or the first H2 heading. Do not use generic structural headings like '서론' (Introduction), '본론' (Body), or '결론' (Conclusion).
    - **Image Placeholders:** Indicate where the ${imageCount} images should be placed using a placeholder like "[IMAGE: A descriptive caption for the image]".
    - **Image Prompts:** Based on the content, generate an array of ${imageCount} distinct, detailed, and creative prompts for an AI image generator. The requested image types are: [${imageTypesString}]. Each prompt must correspond to one of these types and be tailored to its purpose (e.g., a thumbnail prompt should be eye-catching, an infographic prompt should describe data visualization). Adhere strictly to the following visual specifications for ALL image prompts:
      - **Style:** ${formData.options.imageStyle}
      - **Aspect Ratio:** ${formData.options.aspectRatio}
      - **Mood/Vibe:** ${formData.options.mood}
    - **Schema Markup:** Analyze the generated content and create the most appropriate and valid JSON-LD schema markup. For a general post, use 'Article'. If it contains a clear list of questions and answers, use 'FAQPage'. If it's a step-by-step guide, use 'HowTo'. The output must be a string containing valid JSON-LD. The "datePublished" field in the schema should be set to "${today}".

    **Output Format:**
    Generate a single, valid JSON object. 
    IMPORTANT: All text values within this JSON object (title, metaDescription, tags, content, feedback, schemaMarkup) MUST be written in Korean.
    EXCEPTION: The 'imagePrompts' array MUST contain prompts written exclusively in English. These prompts are for an AI image generator and should be descriptive and creative. Do not include any Korean characters in the image prompts.
    The JSON structure must be:
    {
      "title": "블로그 포스트를 위한 매력적이고 SEO 친화적인 제목",
      "metaDescription": "150-160자 사이의 설득력 있는 메타 설명",
      "tags": ["관련성", "있는", "5-7개", "태그", "배열"],
      "content": "위의 모든 요구 사항을 따르는 마크다운 형식의 전체 블로그 포스트 콘텐츠. 중요: 콘텐츠 필드에는 메인 제목(H1)이 포함되어서는 안 되며, '서론', '본론', '결론'과 같은 일반적인 구조 제목을 사용해서는 안 됩니다. 서론 단락이나 첫 번째 H2 제목으로 바로 시작해야 합니다.",
      "imagePrompts": ["A highly detailed, creative prompt in English for the '${formData.options.imageTypes[0]}' type, adhering to the specified style, aspect ratio, and mood.", "Another detailed prompt in English for the next type..."],
      "performanceAnalysis": {
        "score": 85,
        "feedback": "키워드 사용, 제목의 강점, 구조 등을 고려하여 이 포스트가 왜 좋은 성과를 낼 가능성이 높은지 설명하는 간략한 2-3문장의 한국어 분석입니다."
      },
      "schemaMarkup": "{\\"@context\\":\\"https://schema.org\\",\\"@type\\":\\"Article\\",\\"headline\\":\\"생성된 제목\\",\\"author\\":{\\"@type\\":\\"Person\\",\\"name\\":\\"AI 작가\"},\\"datePublished\\":\\"${today}\\"}"
    }
  `;

  try {
     const ai = getGenAI();
     const generateContentRequest: any = {
        model: "gemini-2.5-pro",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              metaDescription: { type: Type.STRING },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } },
              content: { type: Type.STRING },
              imagePrompts: { type: Type.ARRAY, items: { type: Type.STRING }, description: "An array of prompts for image generation, written in English." },
              performanceAnalysis: {
                type: Type.OBJECT,
                properties: {
                  score: { type: Type.INTEGER, description: "A performance score from 0 to 100." },
                  feedback: { type: Type.STRING, description: "Brief feedback on why the post is likely to perform well." }
                },
                required: ["score", "feedback"]
              },
              schemaMarkup: {
                type: Type.STRING,
                description: "A string containing the generated JSON-LD schema markup for the article."
              }
            },
            required: ["title", "metaDescription", "tags", "content", "imagePrompts", "performanceAnalysis", "schemaMarkup"]
          }
        }
      };

      // FIX: The original code had a TypeScript error when creating a multi-part
      // request. `parts` was inferred as `Array<{text: string}>` and pushing
      // an image part caused a type mismatch.
      // The logic has been simplified to correctly construct the `contents`
      // property for either a simple text prompt or a multi-part text and
      // image prompt.
      const textPart = { text: prompt };

      if (formData.options.referenceImage) {
        const imagePart = {
          inlineData: {
            mimeType: formData.options.referenceImage.mimeType,
            data: formData.options.referenceImage.data,
          }
        };
        generateContentRequest.contents = { parts: [textPart, imagePart] };
      } else {
        generateContentRequest.contents = prompt;
      }
      
    const response = await ai.models.generateContent(generateContentRequest);

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    throw handleGeminiError(error);
  }
};

export const generateImages = async (
    prompts: string[],
    onProgress: (progress: { current: number; total: number; status: string }) => void
): Promise<string[]> => {
    const ai = getGenAI();
    const generatedImages: string[] = [];
    const total = prompts.length;

    for (let i = 0; i < total; i++) {
        const prompt = prompts[i];
        onProgress({ current: i + 1, total, status: `이미지 생성 중 (${i + 1}/${total}): ${prompt.substring(0, 30)}...` });
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash-image',
                contents: {
                    parts: [{ text: prompt }],
                },
                config: {
                    responseModalities: [Modality.IMAGE],
                },
            });

            let base64ImageBytes: string | undefined;
            for (const part of response.candidates?.[0]?.content?.parts ?? []) {
                if (part.inlineData) {
                    base64ImageBytes = part.inlineData.data;
                    break;
                }
            }

            if (base64ImageBytes) {
                generatedImages.push(base64ImageBytes);
            } else {
                console.warn(`Image generation failed for prompt: "${prompt}". No image data returned.`);
                generatedImages.push("");
            }
        } catch (error) {
            const parsedError = handleGeminiError(error);
            console.error(`Error generating image for prompt "${prompt}": ${parsedError.message}`);
            generatedImages.push("");
        }
    }
    onProgress({ current: total, total, status: "모든 이미지 생성 완료!" });
    return generatedImages;
};

export const generatePromptFromContent = async (options: {
    blogContent: string;
    imageType: string;
    style: string;
    aspectRatio: string;
    mood: string;
}): Promise<string> => {
    const { blogContent, imageType, style, aspectRatio, mood } = options;
    const prompt = `You are an expert prompt engineer for an AI image generator. Your task is to create a single, detailed, creative prompt in English based on the provided blog post content and image specifications.

    **Blog Post Context (in Korean):**
    ---
    ${blogContent.substring(0, 2000)}...
    ---

    **Image Requirements:**
    - The prompt must generate an image suitable as a '${imageType}'.
    - The visual style should be '${style}'.
    - The aspect ratio is '${aspectRatio}'.
    - The desired mood is '${mood}'.

    **Instructions:**
    - Read the blog content to understand the theme and context.
    - Create one concise but descriptive prompt in English that an AI image generator can use to create the perfect image.
    - The prompt should be creative and visually rich.
    - The prompt should focus on visual elements, describing a scene, subject, composition, and lighting. Avoid abstract concepts.
    - **Output ONLY the prompt text and nothing else.**`;

    try {
        const ai = getGenAI();
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        
        const generatedPrompt = response.text.trim();
        if (!generatedPrompt) {
            throw new Error("AI failed to generate a prompt from the content.");
        }
        return generatedPrompt;
    } catch (error) {
        throw handleGeminiError(error);
    }
};


export const generateSingleImage = async (options: {
    prompt: string;
    style?: string;
    aspectRatio?: string;
    mood?: string;
    imageType: string;
}): Promise<string> => {
    const { prompt, style, aspectRatio, mood, imageType } = options;
    
    const fullPrompt = (style && aspectRatio && mood)
        ? `A highly detailed, creative image based on the following prompt. This image is intended to be a '${imageType}'. Adhere strictly to these visual specifications:
- **Prompt:** ${prompt}
- **Style:** ${style}
- **Aspect Ratio:** ${aspectRatio}
- **Mood/Vibe:** ${mood}`
        : prompt;

    try {
        const ai = getGenAI();
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: fullPrompt }],
            },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        let base64ImageBytes: string | undefined;
        for (const part of response.candidates?.[0]?.content?.parts ?? []) {
            if (part.inlineData) {
                base64ImageBytes = part.inlineData.data;
                break;
            }
        }

        if (base64ImageBytes) {
            return base64ImageBytes;
        } else {
            console.warn(`Single image generation failed for prompt: "${prompt}". No image data returned.`);
            throw new Error("AI가 이미지를 생성하지 못했습니다. 프롬프트에 문제가 있을 수 있습니다.");
        }
    } catch (error) {
        throw handleGeminiError(error);
    }
};

interface RewriteOptions {
  originalContent: string;
  tone: string;
  targetAudience: {
    age: string;
    gender: string;
    interest: string;
  };
  experience: string;
  customInstruction?: string;
}

export const rewriteContent = async (options: RewriteOptions): Promise<string> => {
  const { originalContent, tone, targetAudience, experience, customInstruction } = options;

  const prompt = `
    You are an expert blog editor. Your task is to rewrite the following blog post content based on a new set of style guidelines.
    
    **New Style Guidelines:**
    - **Tone:** ${tone}
    - **Target Audience:** ${targetAudience.age}, ${targetAudience.gender}, with an interest in ${targetAudience.interest}.
    - **Experience Perspective:** ${experience}.
    ${customInstruction ? `- **Additional Instructions:** ${customInstruction}` : ''}

    **Rules:**
    - Rewrite the entire content provided below.
    - Maintain the core information, facts, and message of the original text.
    - Adapt the language, sentence structure, and examples to fit the new guidelines.
    - Preserve the original markdown formatting (headings, lists, bold text, etc.). Do not change the structure.
    - Output ONLY the rewritten markdown content, without any introductory phrases like "Here is the rewritten content:" or wrapping it in markdown code blocks.

    **Original Content to Rewrite (in Korean):**
    ---
    ${originalContent}
    ---
  `;

  try {
    const ai = getGenAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: prompt,
    });

    const rewrittenText = response.text.trim();
    if (!rewrittenText) {
      throw new Error("AI failed to generate rewritten content.");
    }
    return rewrittenText;
  } catch (error) {
    throw handleGeminiError(error);
  }
};
