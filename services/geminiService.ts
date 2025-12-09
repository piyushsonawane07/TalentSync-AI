
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { CandidateProfile, MarketInsight, Skill, ComparisonAnalysis } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Agent 1: Resume Parser ---
export const parseResumeAgent = async (
  fileBase64: string,
  mimeType: string,
  jobDescription: string
): Promise<Partial<CandidateProfile>> => {
  const ai = getAI();

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING },
      email: { type: Type.STRING },
      phone: { type: Type.STRING },
      summary: { type: Type.STRING },
      skills: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            level: { type: Type.STRING, enum: ['Beginner', 'Intermediate', 'Expert'] },
            yearsOfExperience: { type: Type.NUMBER },
          }
        }
      },
      experience: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            role: { type: Type.STRING },
            company: { type: Type.STRING },
            duration: { type: Type.STRING },
            keyAchievements: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      },
      education: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            degree: { type: Type.STRING },
            institution: { type: Type.STRING },
            year: { type: Type.STRING }
          }
        }
      },
      strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Key strengths relative to the job description" },
      weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Potential gaps relative to the job description" },
      overallMatchScore: { type: Type.NUMBER, description: "A score from 0 to 100 indicating fit for the role" }
    },
    required: ["name", "skills", "experience", "summary"]
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: fileBase64
            }
          },
          {
            text: `You are an expert HR Resume Parser Agent. 
            Analyze the attached resume against the following Job Description:
            "${jobDescription}"
            
            Extract the structured data as defined in the schema. Be critical in the scoring.`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    throw new Error("No response text generated");
  } catch (error) {
    console.error("Parse Resume Agent Error:", error);
    throw error;
  }
};

// --- Agent 2: Market Researcher ---
export const marketResearchAgent = async (skills: Skill[]): Promise<{ insights: MarketInsight[], sources: string[] }> => {
  const ai = getAI();
  
  // We only check top 5 skills to save time/tokens for this demo
  const topSkills = skills.slice(0, 5).map(s => s.name).join(", ");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // Using flash with search is efficient
      contents: `You are a Market Research Agent. 
      Investigate the current job market trends for the following skills: ${topSkills}.
      
      For each skill, determine if the trend is Rising, Stable, or Declining.
      Assign a relevance score (0-100) based on current industry demand for a Senior Engineer role.
      Provide a short note justifying the trend.
      
      Output the data in a clear, structured JSON format (array of objects with skillName, trend, relevanceScore, notes).
      `,
      config: {
        tools: [{ googleSearch: {} }],
        // responseMimeType cannot be used with tools
      }
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .map(chunk => chunk.web?.uri)
      .filter((uri): uri is string => !!uri);

    let insights: MarketInsight[] = [];
    try {
        if(response.text) {
             let cleanText = response.text.trim();
             // Remove markdown code blocks if present
             if (cleanText.startsWith('```')) {
                 cleanText = cleanText.replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');
             }

             // Sometimes the model wraps the array in an object, we try to handle flexible JSON
             const raw = JSON.parse(cleanText);
             if(Array.isArray(raw)) insights = raw;
             else if(raw.insights) insights = raw.insights;
             else if(Object.values(raw)[0] && Array.isArray(Object.values(raw)[0])) insights = Object.values(raw)[0] as MarketInsight[];
        }
    } catch (e) {
        console.warn("Could not parse detailed market JSON, using text fallback logic if needed");
    }

    return { insights, sources };

  } catch (error) {
    console.error("Market Research Agent Error:", error);
    return { insights: [], sources: [] };
  }
};

// --- Agent 3: Interview Question Generator ---
export const interviewQuestionsAgent = async (profile: Partial<CandidateProfile>, jobDescription: string): Promise<string[]> => {
  const ai = getAI();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a Senior Technical Recruiter Agent.
      Generate 5 highly personalized, deep technical interview questions for this candidate.
      
      Candidate Summary: ${profile.summary}
      Key Skills: ${profile.skills?.map(s => s.name).join(', ')}
      Job Context: ${jobDescription}
      
      The questions should verify their specific experience mentioned in the resume and test their problem-solving abilities related to the job description.
      Return ONLY a JSON array of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return [];
  } catch (error) {
    console.error("Interview Agent Error:", error);
    return ["Could not generate questions."];
  }
};

// --- Agent 4: Comparator ---
export const comparisonAgent = async (candidates: CandidateProfile[], jobDescription: string): Promise<ComparisonAnalysis | null> => {
    const ai = getAI();
    const candidatesShort = candidates.map(c => ({
        name: c.name,
        skills: c.skills.map(s => s.name).slice(0, 10),
        experience: c.experience.map(e => `${e.role} at ${e.company} (${e.duration})`).join("; "),
        score: c.overallMatchScore
    }));

    const schema: Schema = {
        type: Type.OBJECT,
        properties: {
            executiveSummary: { type: Type.STRING },
            comparisonTable: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        feature: { type: Type.STRING },
                        assessments: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    candidateName: { type: Type.STRING },
                                    assessment: { type: Type.STRING }
                                }
                            }
                        }
                    }
                }
            },
            winner: { type: Type.STRING },
            detailedAnalysis: { type: Type.STRING }
        },
        required: ["executiveSummary", "comparisonTable", "winner", "detailedAnalysis"]
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `You are a Hiring Manager. Compare the following candidates for this role:
            Job: ${jobDescription}
            
            Candidates: ${JSON.stringify(candidatesShort)}
            
            Provide a structured comparison.
            1. Executive Summary: A brief overview.
            2. Comparison Table: Identify 4-5 key features (e.g., React Depth, Seniority, Communication) and assess each candidate concisely (e.g., "Strong", "Limited").
            3. Winner: The best candidate.
            4. Detailed Analysis: Markdown text explaining the decision and comparing nuances.
            `,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema
            }
        });
        
        if (response.text) {
             return JSON.parse(response.text) as ComparisonAnalysis;
        }
        throw new Error("No text response");

    } catch (e) {
        console.error("Comparison Agent Error:", e);
        return null;
    }
}
