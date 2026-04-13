import { Type } from "@google/genai";

export enum AnalysisType {
  PROS_CONS = "PROS_CONS",
  COMPARISON = "COMPARISON",
  SWOT = "SWOT",
}

export interface ProsConsData {
  pros: { title: string; description: string }[];
  cons: { title: string; description: string }[];
  verdict: string;
}

export interface ComparisonData {
  options: string[];
  criteria: {
    name: string;
    scores: { [option: string]: string | number };
    notes: { [option: string]: string };
  }[];
  summary: string;
}

export interface SWOTData {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  strategicAdvice: string;
}

export const AnalysisSchemas = {
  [AnalysisType.PROS_CONS]: {
    type: Type.OBJECT,
    properties: {
      pros: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
          },
          required: ["title", "description"],
        },
      },
      cons: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
          },
          required: ["title", "description"],
        },
      },
      verdict: { type: Type.STRING },
    },
    required: ["pros", "cons", "verdict"],
  },
  [AnalysisType.COMPARISON]: {
    type: Type.OBJECT,
    properties: {
      options: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
      criteria: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            scores: {
              type: Type.OBJECT,
              description: "A map of option names to scores (1-10 or descriptive strings)",
            },
            notes: {
              type: Type.OBJECT,
              description: "A map of option names to brief explanatory notes",
            },
          },
          required: ["name", "scores", "notes"],
        },
      },
      summary: { type: Type.STRING },
    },
    required: ["options", "criteria", "summary"],
  },
  [AnalysisType.SWOT]: {
    type: Type.OBJECT,
    properties: {
      strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
      weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
      opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
      threats: { type: Type.ARRAY, items: { type: Type.STRING } },
      strategicAdvice: { type: Type.STRING },
    },
    required: ["strengths", "weaknesses", "opportunities", "threats", "strategicAdvice"],
  },
};
