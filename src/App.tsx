/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { 
  Scale, 
  Table, 
  Target, 
  Plus, 
  Minus, 
  ArrowRight, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  X,
  ChevronRight,
  Sparkles,
  Zap,
  ShieldAlert,
  TrendingUp,
  Lightbulb
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { 
  AnalysisType, 
  AnalysisSchemas, 
  ProsConsData, 
  ComparisonData, 
  SWOTData 
} from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [decision, setDecision] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [analysisType, setAnalysisType] = useState<AnalysisType>(AnalysisType.PROS_CONS);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAddOption = () => {
    setOptions([...options, ""]);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length > 2) {
      const newOptions = [...options];
      newOptions.splice(index, 1);
      setOptions(newOptions);
    }
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const runAnalysis = async () => {
    if (!decision.trim()) {
      setError("Please describe the decision you need to make.");
      return;
    }

    if (analysisType === AnalysisType.COMPARISON && options.filter(o => o.trim()).length < 2) {
      setError("Please provide at least two options to compare.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const model = "gemini-3-flash-preview";
      let prompt = "";

      if (analysisType === AnalysisType.PROS_CONS) {
        prompt = `Analyze the following decision: "${decision}". Provide a comprehensive list of pros and cons, and a final verdict.`;
      } else if (analysisType === AnalysisType.COMPARISON) {
        const validOptions = options.filter(o => o.trim());
        prompt = `Compare the following options for the decision "${decision}": ${validOptions.join(", ")}. Provide a comparison table with criteria, scores (1-10), and notes for each option, plus a summary recommendation.`;
      } else if (analysisType === AnalysisType.SWOT) {
        prompt = `Perform a SWOT analysis (Strengths, Weaknesses, Opportunities, Threats) for the following decision/situation: "${decision}". Provide strategic advice based on the analysis.`;
      }

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: AnalysisSchemas[analysisType],
        },
      });

      const data = JSON.parse(response.text || "{}");
      setResult(data);
    } catch (err) {
      console.error("Analysis failed:", err);
      setError("Something went wrong while generating the analysis. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white">
              <Scale size={20} />
            </div>
            <h1 className="text-xl font-bold font-display text-slate-900">The Tiebreaker</h1>
          </div>
          <div className="text-sm text-slate-500 font-medium hidden sm:block">
            AI-Powered Decision Assistant
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-5 space-y-6">
            <section className="glass-card rounded-2xl p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  What's the decision?
                </label>
                <textarea
                  value={decision}
                  onChange={(e) => setDecision(e.target.value)}
                  placeholder="e.g., Should I move to a new city for a job offer?"
                  className="w-full h-32 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all resize-none text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">
                  Analysis Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: AnalysisType.PROS_CONS, icon: Scale, label: "Pros/Cons" },
                    { id: AnalysisType.COMPARISON, icon: Table, label: "Compare" },
                    { id: AnalysisType.SWOT, icon: Target, label: "SWOT" },
                  ].map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setAnalysisType(type.id)}
                      className={cn(
                        "flex flex-col items-center justify-center p-3 rounded-xl border transition-all gap-1.5",
                        analysisType === type.id
                          ? "bg-brand-50 border-brand-500 text-brand-700 ring-1 ring-brand-500"
                          : "bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50"
                      )}
                    >
                      <type.icon size={20} />
                      <span className="text-[10px] font-bold uppercase tracking-wider">{type.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {analysisType === AnalysisType.COMPARISON && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3"
                >
                  <label className="block text-sm font-semibold text-slate-700">
                    Options to Compare
                  </label>
                  {options.map((option, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        value={option}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        placeholder={`Option ${index + 1}`}
                        className="flex-1 px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 transition-all text-sm"
                      />
                      {options.length > 2 && (
                        <button
                          onClick={() => handleRemoveOption(index)}
                          className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <X size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={handleAddOption}
                    className="w-full py-2 border-2 border-dashed border-slate-200 rounded-lg text-slate-500 text-sm font-medium hover:border-brand-300 hover:text-brand-600 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus size={16} /> Add Option
                  </button>
                </motion.div>
              )}

              <button
                onClick={runAnalysis}
                disabled={isLoading}
                className="w-full bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 text-white font-bold py-4 rounded-xl shadow-lg shadow-brand-200 transition-all flex items-center justify-center gap-2 group"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    Analyze Decision
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>

              {error && (
                <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2 text-red-600 text-sm">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}
            </section>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {!result && !isLoading ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 glass-card rounded-2xl border-dashed border-2"
                >
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
                    <Sparkles size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-700 mb-2">Ready to help</h3>
                  <p className="text-slate-500 max-w-xs">
                    Describe your decision and choose an analysis type to get started.
                  </p>
                </motion.div>
              ) : isLoading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full min-h-[400px] flex flex-col items-center justify-center text-center p-8 glass-card rounded-2xl"
                >
                  <div className="relative mb-6">
                    <div className="w-20 h-20 border-4 border-brand-100 border-t-brand-600 rounded-full animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center text-brand-600">
                      <Zap size={24} className="animate-pulse" />
                    </div>
                  </div>
                  <h3 className="text-lg font-bold text-slate-700 mb-2">Analyzing your options...</h3>
                  <p className="text-slate-500 max-w-xs">
                    Gemini is weighing the factors to give you the best perspective.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  {analysisType === AnalysisType.PROS_CONS && (
                    <ProsConsView data={result as ProsConsData} />
                  )}
                  {analysisType === AnalysisType.COMPARISON && (
                    <ComparisonView data={result as ComparisonData} />
                  )}
                  {analysisType === AnalysisType.SWOT && (
                    <SWOTView data={result as SWOTData} />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

function ProsConsView({ data }: { data: ProsConsData }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="bg-emerald-50 px-6 py-4 border-b border-emerald-100 flex items-center gap-2 text-emerald-700 font-bold">
            <Plus size={20} /> Pros
          </div>
          <div className="p-6 space-y-4">
            {data.pros?.map((pro, i) => (
              <div key={i} className="space-y-1">
                <h4 className="font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  {pro.title}
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed pl-3.5">{pro.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="bg-rose-50 px-6 py-4 border-b border-rose-100 flex items-center gap-2 text-rose-700 font-bold">
            <Minus size={20} /> Cons
          </div>
          <div className="p-6 space-y-4">
            {data.cons?.map((con, i) => (
              <div key={i} className="space-y-1">
                <h4 className="font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  {con.title}
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed pl-3.5">{con.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 bg-brand-600 text-white border-none shadow-xl shadow-brand-200">
        <div className="flex items-center gap-2 mb-3 opacity-90">
          <CheckCircle2 size={20} />
          <span className="text-xs font-bold uppercase tracking-widest">The Verdict</span>
        </div>
        <p className="text-lg font-medium leading-relaxed">{data.verdict}</p>
      </div>
    </div>
  );
}

function ComparisonView({ data }: { data: ComparisonData }) {
  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Criteria</th>
                {data.options?.map((option, i) => (
                  <th key={i} className="px-6 py-4 text-sm font-bold text-slate-900 min-w-[150px]">{option}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.criteria?.map((criterion, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-slate-700">{criterion.name}</span>
                  </td>
                  {data.options?.map((option, j) => (
                    <td key={j} className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "px-2 py-0.5 rounded text-xs font-bold",
                            typeof criterion.scores[option] === 'number' 
                              ? Number(criterion.scores[option]) >= 8 ? "bg-emerald-100 text-emerald-700" :
                                Number(criterion.scores[option]) >= 5 ? "bg-amber-100 text-amber-700" :
                                "bg-rose-100 text-rose-700"
                              : "bg-slate-100 text-slate-700"
                          )}>
                            {criterion.scores[option]}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-tight">{criterion.notes[option]}</p>
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 bg-indigo-600 text-white border-none shadow-xl shadow-indigo-200">
        <div className="flex items-center gap-2 mb-3 opacity-90">
          <Lightbulb size={20} />
          <span className="text-xs font-bold uppercase tracking-widest">Recommendation</span>
        </div>
        <p className="text-lg font-medium leading-relaxed">{data.summary}</p>
      </div>
    </div>
  );
}

function SWOTView({ data }: { data: SWOTData }) {
  const swotItems = [
    { label: "Strengths", items: data.strengths, icon: Zap, color: "emerald" },
    { label: "Weaknesses", items: data.weaknesses, icon: ShieldAlert, color: "rose" },
    { label: "Opportunities", items: data.opportunities, icon: TrendingUp, color: "brand" },
    { label: "Threats", items: data.threats, icon: AlertCircle, color: "amber" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {swotItems.map((section, i) => (
          <div key={i} className="glass-card rounded-2xl overflow-hidden">
            <div className={cn(
              "px-6 py-4 border-b flex items-center gap-2 font-bold",
              section.color === "emerald" ? "bg-emerald-50 border-emerald-100 text-emerald-700" :
              section.color === "rose" ? "bg-rose-50 border-rose-100 text-rose-700" :
              section.color === "brand" ? "bg-brand-50 border-brand-100 text-brand-700" :
              "bg-amber-50 border-amber-100 text-amber-700"
            )}>
              <section.icon size={20} /> {section.label}
            </div>
            <div className="p-6">
              <ul className="space-y-3">
                {section.items?.map((item, j) => (
                  <li key={j} className="text-sm text-slate-600 flex items-start gap-2">
                    <ChevronRight size={16} className="shrink-0 mt-0.5 text-slate-300" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-card rounded-2xl p-6 bg-slate-900 text-white border-none shadow-xl shadow-slate-200">
        <div className="flex items-center gap-2 mb-3 opacity-90">
          <Target size={20} />
          <span className="text-xs font-bold uppercase tracking-widest">Strategic Advice</span>
        </div>
        <p className="text-lg font-medium leading-relaxed">{data.strategicAdvice}</p>
      </div>
    </div>
  );
}
