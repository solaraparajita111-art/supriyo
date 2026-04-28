import { GoogleGenAI, Type } from "@google/genai";
import { Student } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeStudentData(students: Student[]) {
  if (students.length === 0) return null;

  // Prepare a condensed version of student data for the prompt
  const dataForAnalysis = students.map(s => ({
    name: s.name,
    course: s.courseName,
    status: s.status,
    riskLevel: s.riskLevel,
    unansweredCalls: s.unansweredCalls,
    reasons: s.reasons,
    lastContacted: s.lastContactedAt,
    historyCount: s.history.length,
    engagements: s.history.filter(h => h.outcome === 'ENGAGEMENT').length
  }));

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this student dropout tracking data and provide insights: ${JSON.stringify(dataForAnalysis)}`,
    config: {
      systemInstruction: `You are an expert education counselor. 
      Analyze the provided student dropout tracking data.
      Identify students at highest risk and suggest specific recovery actions for each.
      Group insights into:
      1. High Risk Alert: Students requiring immediate attention.
      2. Trends: Common reasons for dropout or lack of engagement.
      3. Actionable Advice: Specific steps to improve retention.
      
      Keep the tone professional and helpful. Focus on students who have high missed calls or specific risk reasons like 'FINANCIAL' or 'DISTANCE'.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          highRiskStudents: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                reason: { type: Type.STRING },
                action: { type: Type.STRING }
              },
              required: ["name", "reason", "action"]
            }
          },
          generalTrends: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          strategicAdvice: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["highRiskStudents", "generalTrends", "strategicAdvice"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("AI Response parsing failed", e);
    return null;
  }
}
