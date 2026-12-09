import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, ArrowRight, CheckCircle2 } from 'lucide-react';
import Navbar from '../layouts/Navbar';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  const steps = [
    {
      step: '1',
      title: 'Enter Soil Test Results',
      description: 'Provide available Nitrogen (N), Phosphorus (P), Potassium (K), and soil pH from your laboratory soil test or soil health card.',
    },
    {
      step: '2',
      title: 'Select Crop & Field Size',
      description: 'Choose your crop (Rice, Wheat, Maize, Cotton, Pulses, etc.), current growth stage, and land area in acres or hectares.',
    },
    {
      step: '3',
      title: 'Calculate Prescriptions',
      description: 'The recommendation engine calculates nutrient deficits and converts them into commercial fertilizer quantities (e.g., Urea, DAP, MOP bags).',
    },
    {
      step: '4',
      title: 'Apply According to Schedule',
      description: 'Review the stage-by-stage split application schedule, field precautions, and download an official PDF report for reference.',
    },
  ];

  const supportedCrops = [
    'Rice (Paddy)', 'Wheat', 'Maize (Corn)', 'Cotton', 'Sugarcane', 
    'Pulses (Lentils/Gram)', 'Barley', 'Soybean', 'Tomato', 'Potato', 
    'Groundnut', 'Mustard', 'Millets'
  ];

  return (
    <div className="min-h-screen bg-[#F5F6F4] flex flex-col justify-between">
      <Navbar />

      {/* Main Section */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
        {/* Header Block */}
        <div className="bg-white border border-[#E0E0E0] p-6 sm:p-8 rounded">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold text-[#2E6B45] uppercase tracking-wider block mb-1">
              Agricultural Decision Support Tool
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#222222] tracking-tight">
              Intelligent Fertilizer Recommendation System
            </h1>
            <p className="mt-3 text-sm text-[#666666] leading-relaxed">
              Calculate crop-specific nutrient requirements and commercial fertilizer dosages based on soil test data, crop growth stages, and regional agronomic benchmarks.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to={isAuthenticated ? "/recommendations/new" : "/login"}
                className="px-5 py-2.5 rounded bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Start Recommendation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to={isAuthenticated ? "/fertilizers" : "/login"}
                className="px-4 py-2.5 rounded border border-[#E0E0E0] hover:bg-[#F5F6F4] text-[#222222] text-xs font-medium transition-colors"
              >
                View Fertilizer Guide
              </Link>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white border border-[#E0E0E0] p-6 sm:p-8 rounded">
          <h2 className="text-base font-bold text-[#222222] mb-1">How the System Works</h2>
          <p className="text-xs text-[#666666] mb-6">
            A practical, transparent workflow based on standard soil fertility guidelines.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {steps.map((s) => (
              <div key={s.step} className="p-4 bg-[#F5F6F4] border border-[#E0E0E0] rounded">
                <span className="inline-block w-6 h-6 rounded bg-[#2E6B45] text-white text-xs font-bold text-center leading-6 mb-2">
                  {s.step}
                </span>
                <h3 className="text-xs font-bold text-[#222222]">{s.title}</h3>
                <p className="text-xs text-[#666666] mt-1.5 leading-normal">{s.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Coverage & Supported Parameters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E0E0E0] p-6 rounded">
            <h2 className="text-sm font-bold text-[#222222] mb-3">Supported Crops</h2>
            <div className="flex flex-wrap gap-1.5">
              {supportedCrops.map((c, i) => (
                <span key={i} className="px-2.5 py-1 bg-[#F5F6F4] border border-[#E0E0E0] rounded text-xs text-[#222222]">
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E0E0E0] p-6 rounded">
            <h2 className="text-sm font-bold text-[#222222] mb-3">Analyzed Soil & Climate Parameters</h2>
            <ul className="text-xs text-[#666666] space-y-1.5">
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2E6B45]" />
                <span>Primary Macronutrients: Available Nitrogen (N), Phosphorus (P), Potassium (K)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2E6B45]" />
                <span>Chemical Status: Soil pH acidity / alkalinity scale</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2E6B45]" />
                <span>Physical Texture: Clayey, Sandy, Loamy, Black, Red, Alluvial, Laterite</span>
              </li>
              <li className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2E6B45]" />
                <span>Environmental: Temperature, Relative Humidity, Precipitation</span>
              </li>
            </ul>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E0E0E0] py-6">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center text-xs text-[#666666]">
          <p>AgroFert — Intelligent Fertilizer Recommendation System</p>
          <p className="mt-1 text-[11px] text-[#888888]">Designed for agricultural extension, researchers, and farmers.</p>
        </div>
      </footer>
    </div>
  );
}
