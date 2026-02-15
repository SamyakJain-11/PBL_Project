"use client";

import { useState, useRef } from "react";
import ClusterMap from "@/components/ClusterMap";
import Upload from "@/components/Upload";
import { Scroll, History, Cpu, ArrowRight, BookOpen, Quote, Network } from "lucide-react";

interface SearchResult {
  filename: string;
  score: number;
  meaning: string;
  symbol_name: string;
}

export default function Home() {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const demoSectionRef = useRef<HTMLDivElement>(null);

  // Backend URL base
  const API_BASE_URL = "http://localhost:8000";

  const handleUploadSuccess = (data: SearchResult[]) => {
    setResults(data);
    setHasSearched(true);
  };

  const scrollToDemo = () => {
    demoSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const topResult = results.length > 0 ? results[0] : null;

  return (
    <main className="min-h-screen bg-stone-50 text-stone-900 font-serif">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-stone-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-stone-900 p-2 rounded-lg">
              <Scroll className="w-6 h-6 text-stone-50" />
            </div>
            <span className="text-xl font-bold tracking-tight text-stone-900">ScriptAI</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-stone-600">
            <a href="#about" className="hover:text-stone-900 transition-colors">About</a>
            <a href="#technology" className="hover:text-stone-900 transition-colors">Technology</a>
            <a href="/dashboard" className="hover:text-stone-900 transition-colors">Dashboard</a>
            <button
              onClick={scrollToDemo}
              className="px-5 py-2.5 bg-stone-900 text-white rounded-full hover:bg-stone-800 transition-colors"
            >
              Try Demo
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-6 overflow-hidden">
        <div className="container mx-auto max-w-5xl text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-100 text-amber-800 text-sm font-medium mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            New: ResNet18 Architecture Integration
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-stone-900 mb-8 leading-tight">
            AI-Powered <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 to-stone-600">
              Ancient Script Recognition
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-stone-600 max-w-3xl mx-auto mb-12 leading-relaxed font-light">
            Bridging the gap between archaeology and artificial intelligence.
            Instantly identify and analyze ancient patterns using state-of-the-art computer vision.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={scrollToDemo}
              className="group px-8 py-4 bg-stone-900 text-white rounded-full text-lg font-medium hover:bg-stone-800 transition-all flex items-center gap-2"
            >
              Try Demo
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 bg-white border border-stone-200 text-stone-700 rounded-full text-lg font-medium hover:border-stone-400 transition-colors">
              Read Research
            </button>
          </div>
        </div>

        {/* Abstract Background Decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-40 pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-amber-200/20 rounded-full blur-3xl mix-blend-multiply"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-stone-200/40 rounded-full blur-3xl mix-blend-multiply"></div>
        </div>
      </section>

      {/* Why This Matters Section */}
      <section id="about" className="py-24 bg-white border-y border-stone-100">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-6 text-stone-900">Why It Matters</h2>
              <p className="text-lg text-stone-600 mb-6 leading-relaxed">
                Deciphering ancient scripts is a painstaking process that often takes decades.
                Our system accelerates this by identifying recurring patterns and symbols across
                fragmented artifacts.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-4">
                  <div className="p-2 bg-amber-50 rounded-lg text-amber-700 mt-1">
                    <History className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-900">Preserving History</h3>
                    <p className="text-stone-600">Digitally archiving and analyzing endangered heritage sites.</p>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <div className="p-2 bg-stone-100 rounded-lg text-stone-700 mt-1">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-stone-900">Advanced AI Analysis</h3>
                    <p className="text-stone-600">Utilizing ResNet18 embeddings for high-dimensional similarity matching.</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="relative h-96 bg-stone-100 rounded-2xl overflow-hidden border border-stone-200 shadow-xl">
              <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1605806616949-1e87b487bc2a?q=80&w=2574&auto=format&fit=crop')] bg-cover bg-center opacity-80 hover:scale-105 transition-transform duration-700"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Technology / Visualization Section */}
      <section id="technology" className="py-24 bg-stone-50 border-b border-stone-200">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div className="order-2 md:order-1">
              <ClusterMap />
            </div>
            <div className="order-1 md:order-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-bold mb-4">
                <Network className="w-4 h-4" />
                <span>Semantic Vector Space</span>
              </div>
              <h2 className="text-3xl font-bold mb-6 text-stone-900">Visualizing Ancient Patterns</h2>
              <p className="text-lg text-stone-600 mb-6 leading-relaxed">
                Our system maps every symbol into a high-dimensional vector space. By reducing these dimensions using PCA, we can visualize how the AI groups similar ancient scripts together.
              </p>
              <p className="text-stone-500">
                <strong className="text-stone-800">Dynamic Clustering:</strong> As you upload more symbols, the map evolves to reveal connected historical lineages.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Application Section */}
      <section id="demo" ref={demoSectionRef} className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-stone-900">Interactive Demo</h2>
            <p className="text-stone-600 text-lg">
              Upload an image of a symbol or script fragment to find similar patterns in our database.
            </p>
          </div>

          <div className="bg-stone-50 rounded-3xl shadow-xl border border-stone-100 p-8 md:p-12">
            <Upload onUploadSuccess={handleUploadSuccess} />

            {/* Analysis Results */}
            {hasSearched && topResult && (
              <div className="mt-12 pt-12 border-t border-stone-100 animate-in fade-in slide-in-from-bottom-10 duration-700">

                {/* Primary Prediction */}
                <div className="mb-12 bg-amber-50 rounded-2xl p-8 border border-amber-100 flex flex-col md:flex-row gap-8 items-start">
                  <div className="shrink-0 w-32 h-32 bg-white rounded-xl shadow-sm border border-amber-200 overflow-hidden">
                    <img
                      src={`${API_BASE_URL}/images/${topResult.filename}`}
                      alt="Match"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl font-bold text-stone-900">Predicted Script: {topResult.symbol_name}</h3>
                      <span className="bg-amber-600 text-white text-sm font-bold px-3 py-1 rounded-full shadow-sm">
                        {(topResult.score * 100).toFixed(1)}% Confidence
                      </span>
                    </div>
                    <p className="text-stone-600 italic mb-4 flex gap-2">
                      <Quote className="w-4 h-4 text-amber-400 rotate-180" />
                      {topResult.meaning}
                    </p>
                    <div className="h-px bg-amber-200/50 w-full mb-4"></div>
                    <div className="flex gap-4 text-sm text-stone-500">
                      <span className="flex items-center gap-1"><BookOpen className="w-4 h-4" /> Encyclopedia Ref: #7732</span>
                      <span>•</span>
                      <span>Era: Late Bronze Age</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-stone-800">Similar Symbols</h3>
                  <span className="text-stone-500 text-sm">Top 5 Matches</span>
                </div>

                {/* Grid of Similar Items */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                  {results.map((result, idx) => (
                    <div key={idx} className="group cursor-pointer bg-stone-50 rounded-xl p-3 hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-stone-100">
                      <div className="aspect-square relative overflow-hidden rounded-lg bg-stone-200 mb-3">
                        <img
                          src={`${API_BASE_URL}/images/${result.filename}`}
                          alt={result.filename}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300?text=Artifact+Image';
                          }}
                        />
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-stone-700 truncate">{result.symbol_name}</span>
                        <span className="text-xs font-medium text-stone-500">
                          {(result.score * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-12">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Scroll className="w-5 h-5 text-stone-500" />
            <span className="text-stone-200 font-semibold">ScriptAI Research</span>
          </div>
          <p className="text-sm">© 2024 Ancient Script Recognition Project. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
