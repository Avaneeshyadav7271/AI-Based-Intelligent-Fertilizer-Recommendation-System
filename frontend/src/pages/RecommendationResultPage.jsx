import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Download, ArrowLeft, Printer } from 'lucide-react';
import { recommendationAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useNotification } from '../context/NotificationContext';
import { generateRecommendationPDF } from '../utils/generatePdf';

export default function RecommendationResultPage() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { showNotification } = useNotification();

  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchRecommendation = async () => {
      try {
        const res = await recommendationAPI.getById(id);
        if (res.data && res.data.data) {
          setRecommendation(res.data.data);
        }
      } catch (err) {
        setError('Failed to load recommendation report.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendation();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-xs text-[#666666]">
        <div className="w-6 h-6 border-2 border-[#2E6B45] border-t-transparent rounded-full animate-spin mb-2" />
        <span>Loading recommendation report...</span>
      </div>
    );
  }

  if (error || !recommendation) {
    return (
      <div className="bg-white border border-[#E0E0E0] p-6 rounded text-center max-w-md mx-auto">
        <p className="text-sm font-semibold text-[#D64545] mb-2">{error || 'Record not found.'}</p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1 text-xs text-[#2E6B45] font-semibold hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    );
  }

  const { soilData, cropData, envData, prediction, createdAt } = recommendation;
  const soilAnalysis = prediction?.soilAnalysis || {};
  const deficiencyAnalysis = prediction?.deficiencyAnalysis || {};
  const prescriptions = prediction?.fertilizerPrescription || [];
  const schedule = prediction?.applicationSchedule || [];
  const precautions = prediction?.precautions || [];

  const handleDownloadPDF = () => {
    generateRecommendationPDF(recommendation);
    showNotification('PDF report downloaded.');
  };

  return (
    <div className="space-y-5">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E0E0E0] p-4 rounded">
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1 text-xs text-[#666666] hover:text-[#222222] mb-1 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </Link>
          <h2 className="text-base font-bold text-[#222222]">Fertilizer Recommendation Report</h2>
          <p className="text-xs text-[#666666]">
            Generated on {new Date(createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadPDF}
            className="px-3 py-1.5 rounded bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
          <Link
            to="/recommendations/new"
            className="px-3 py-1.5 rounded border border-[#E0E0E0] hover:bg-[#F5F6F4] text-[#222222] text-xs font-medium transition-colors"
          >
            New Recommendation
          </Link>
        </div>
      </div>

      {/* Field & Crop Summary Strip */}
      <div className="bg-white border border-[#E0E0E0] p-4 rounded">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#666666] mb-3">Field & Crop Summary</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-[#666666] block text-[11px]">Crop Name</span>
            <span className="font-semibold text-[#222222] text-sm">{cropData?.cropName}</span>
            {cropData?.variety && <span className="text-[#666666] text-[11px] block">{cropData.variety}</span>}
          </div>
          <div>
            <span className="text-[#666666] block text-[11px]">Land Area</span>
            <span className="font-semibold text-[#222222] text-sm">{cropData?.landArea} {cropData?.areaUnit}</span>
          </div>
          <div>
            <span className="text-[#666666] block text-[11px]">Growth Stage</span>
            <span className="font-semibold text-[#222222] text-sm">{cropData?.growthStage}</span>
          </div>
          <div>
            <span className="text-[#666666] block text-[11px]">Soil Type & pH</span>
            <span className="font-semibold text-[#222222] text-sm">{soilData?.soilType} (pH {soilData?.ph})</span>
          </div>
        </div>
      </div>

      {/* Prescribed Fertilizers Table */}
      <div className="bg-white border border-[#E0E0E0] p-4 rounded">
        <div className="flex items-center justify-between pb-3 border-b border-[#E0E0E0] mb-3">
          <div>
            <h3 className="text-sm font-bold text-[#222222]">Recommended Fertilizer Prescription</h3>
            <p className="text-xs text-[#666666]">
              Primary recommendation: <strong className="text-[#245438]">{prediction?.primaryFertilizer}</strong>
            </p>
          </div>
          <span className="text-xs text-[#666666] font-medium">
            Basis: {prediction?.modelSource || 'Agronomic Benchmark'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E0E0E0] text-[#666666] font-semibold">
                <th className="py-2">Fertilizer Name</th>
                <th className="py-2">Category</th>
                <th className="py-2">Required Quantity</th>
                <th className="py-2">Application Method</th>
                <th className="py-2">Application Timing</th>
                <th className="py-2 text-right">Est. Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E0E0]">
              {prescriptions.map((p, idx) => (
                <tr key={idx} className="hover:bg-[#FAFAFA]">
                  <td className="py-2.5 font-semibold text-[#222222]">{p.fertilizerName}</td>
                  <td className="py-2.5 text-[#666666]">{p.category}</td>
                  <td className="py-2.5 font-bold text-[#245438]">
                    {p.quantityKg} kg <span className="font-normal text-[#666666]">({p.bagsRecommended})</span>
                  </td>
                  <td className="py-2.5 text-[#666666]">{p.applicationMethod}</td>
                  <td className="py-2.5 text-[#666666]">{p.applicationTiming}</td>
                  <td className="py-2.5 text-right font-medium text-[#222222]">
                    {p.estimatedCostINR ? `₹${p.estimatedCostINR.toLocaleString()}` : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Application Schedule & Soil Assessment in 2 Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Application Schedule */}
        <div className="bg-white border border-[#E0E0E0] p-4 rounded">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E6B45] pb-2 border-b border-[#E0E0E0] mb-3">
            Application Schedule
          </h3>
          <div className="space-y-3">
            {schedule.map((stage, i) => (
              <div key={i} className="border-l-2 border-[#2E6B45] pl-3 py-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#222222]">{stage.stage}</span>
                  <span className="text-[#666666] text-[11px]">{stage.timing}</span>
                </div>
                <p className="text-xs text-[#245438] font-medium mt-0.5">
                  {stage.quantityKg} kg of {stage.fertilizer}
                </p>
                <p className="text-xs text-[#666666] mt-0.5">{stage.instruction}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Soil Nutrient Assessment */}
        <div className="bg-white border border-[#E0E0E0] p-4 rounded">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#2E6B45] pb-2 border-b border-[#E0E0E0] mb-3">
            Soil Nutrient Status
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between items-center py-1.5 border-b border-[#E0E0E0]">
              <span className="text-[#666666]">Nitrogen (N):</span>
              <span className="font-semibold text-[#222222]">
                {soilData?.nitrogen} kg/ha — <span className={soilAnalysis?.nitrogenStatus?.includes('Deficient') ? 'text-[#D64545]' : 'text-[#2E6B45]'}>{soilAnalysis?.nitrogenStatus || 'Optimal'}</span>
              </span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-[#E0E0E0]">
              <span className="text-[#666666]">Phosphorus (P):</span>
              <span className="font-semibold text-[#222222]">
                {soilData?.phosphorus} kg/ha — <span className={soilAnalysis?.phosphorusStatus?.includes('Deficient') ? 'text-[#D64545]' : 'text-[#2E6B45]'}>{soilAnalysis?.phosphorusStatus || 'Optimal'}</span>
              </span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-[#E0E0E0]">
              <span className="text-[#666666]">Potassium (K):</span>
              <span className="font-semibold text-[#222222]">
                {soilData?.potassium} kg/ha — <span className={soilAnalysis?.potassiumStatus?.includes('Deficient') ? 'text-[#D64545]' : 'text-[#2E6B45]'}>{soilAnalysis?.potassiumStatus || 'Optimal'}</span>
              </span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-[#E0E0E0]">
              <span className="text-[#666666]">Soil pH:</span>
              <span className="font-semibold text-[#222222]">{soilData?.ph} ({soilAnalysis?.phStatus || 'Neutral'})</span>
            </div>
            {soilAnalysis?.suitabilitySummary && (
              <p className="text-xs text-[#666666] pt-1 leading-normal">
                {soilAnalysis.suitabilitySummary}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Precautions & Guidance */}
      <div className="bg-white border border-[#E0E0E0] p-4 rounded text-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#666666] pb-2 border-b border-[#E0E0E0] mb-2">
          Application Precautions & Field Guidance
        </h3>
        <ul className="list-disc list-inside space-y-1 text-[#666666]">
          {precautions.map((prec, i) => (
            <li key={i}>{prec}</li>
          ))}
        </ul>
        {prediction?.irrigationAdvice && (
          <p className="mt-2 pt-2 border-t border-[#E0E0E0] text-[#666666]">
            <strong>Irrigation note:</strong> {prediction.irrigationAdvice}
          </p>
        )}
      </div>
    </div>
  );
}
