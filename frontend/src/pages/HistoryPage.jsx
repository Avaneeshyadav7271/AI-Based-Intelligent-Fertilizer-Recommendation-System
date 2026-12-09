import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Download,
  Trash2,
  Eye,
  Plus,
} from 'lucide-react';
import { recommendationAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useNotification } from '../context/NotificationContext';
import { generateRecommendationPDF } from '../utils/generatePdf';

const CROPS = [
  'All Crops',
  'Rice',
  'Wheat',
  'Maize',
  'Cotton',
  'Sugarcane',
  'Pulses',
  'Barley',
  'Soybean',
  'Tomato',
  'Potato',
  'Groundnut',
  'Mustard',
  'Millets',
];

export default function HistoryPage() {
  const { t } = useLanguage();
  const { showNotification } = useNotification();

  const [recommendations, setRecommendations] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('All Crops');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (selectedCrop && selectedCrop !== 'All Crops') params.crop = selectedCrop;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await recommendationAPI.getAll(params);
      if (res.data) {
        setRecommendations(res.data.data || []);
        setTotal(res.data.total || 0);
      }
    } catch (err) {
      console.error('Failed to load recommendations history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [selectedCrop, startDate, endDate]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRecommendations();
  };

  const handleDelete = async (id, cropName) => {
    if (window.confirm(`Delete recommendation record for ${cropName}?`)) {
      try {
        await recommendationAPI.delete(id);
        showNotification('Recommendation record deleted.');
        fetchRecommendations();
      } catch (err) {
        showNotification('Failed to delete recommendation', 'error');
      }
    }
  };

  const handleDownload = (rec) => {
    generateRecommendationPDF(rec);
    showNotification('Prescription PDF generated.');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-[#E0E0E0] rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#222222]">Recommendation History</h1>
          <p className="text-xs text-[#666666] mt-1">
            Archive of agronomic fertilizer recommendations, nutrient assessments, and PDF reports.
          </p>
        </div>

        <Link
          to="/recommendations/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold rounded-md transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Recommendation</span>
        </Link>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-[#E0E0E0] rounded-md p-4 flex flex-col md:flex-row items-center gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crop, variety, fertilizer..."
            className="w-full pl-9 pr-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
          >
            {CROPS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-2.5 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
            title="Start date"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-2.5 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
            title="End date"
          />

          {(search || selectedCrop !== 'All Crops' || startDate || endDate) && (
            <button
              onClick={() => {
                setSearch('');
                setSelectedCrop('All Crops');
                setStartDate('');
                setEndDate('');
              }}
              className="text-xs text-[#666666] hover:text-[#222222] underline px-1"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* History Records Table */}
      {loading ? (
        <div className="bg-white border border-[#E0E0E0] rounded-md p-12 text-center text-xs text-[#666666]">
          Loading recommendation records...
        </div>
      ) : recommendations.length === 0 ? (
        <div className="bg-white border border-[#E0E0E0] rounded-md p-10 text-center">
          <p className="text-sm font-semibold text-[#222222]">No recommendations found</p>
          <p className="text-xs text-[#666666] mt-1 max-w-sm mx-auto">
            Run an AI soil analysis to generate tailored fertilizer prescriptions for your fields.
          </p>
          <Link
            to="/recommendations/new"
            className="inline-block mt-4 px-4 py-2 bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold rounded-md transition-colors"
          >
            Run First Analysis
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-[#E0E0E0] rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F5F6F4] border-b border-[#E0E0E0] text-[#666666]">
                  <th className="py-3 px-4 font-semibold">Date</th>
                  <th className="py-3 px-4 font-semibold">Crop & Stage</th>
                  <th className="py-3 px-4 font-semibold">Field Area</th>
                  <th className="py-3 px-4 font-semibold">Soil N-P-K (kg/ha)</th>
                  <th className="py-3 px-4 font-semibold">Primary Recommendation</th>
                  <th className="py-3 px-4 font-semibold">Engine</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0E0E0]">
                {recommendations.map((rec) => {
                  const soil = rec.soilInfo || {};
                  const crop = rec.cropInfo || {};
                  const primaryFert = rec.fertilizerRecommendations?.[0] || {};
                  const isML = rec.modelConfidence > 0.5 || rec.isMlGenerated;

                  return (
                    <tr key={rec._id} className="hover:bg-[#F9FAF9]">
                      <td className="py-3.5 px-4 text-[#666666] whitespace-nowrap">
                        {new Date(rec.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#222222]">{crop.cropName}</div>
                        <div className="text-[11px] text-[#666666]">
                          {crop.growthStage || 'Vegetative'}
                          {crop.variety ? ` • ${crop.variety}` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#222222]">
                        {rec.additionalInfo?.landArea || 1}{' '}
                        {rec.additionalInfo?.areaUnit || 'acres'}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#666666]">
                        N:{soil.nitrogen} P:{soil.phosphorus} K:{soil.potassium}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#2E6B45]">
                          {primaryFert.fertilizerName || 'Balanced NPK'}
                        </div>
                        <div className="text-[11px] text-[#666666]">
                          {primaryFert.quantityKg ? `${primaryFert.quantityKg} kg` : primaryFert.dosage}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${
                            isML
                              ? 'bg-[#EBF3ED] text-[#245438] border border-[#C5DEC8]'
                              : 'bg-[#F0F0F0] text-[#555555] border border-[#E0E0E0]'
                          }`}
                        >
                          {isML ? 'ML Classifier' : 'Agronomic Rules'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            to={`/recommendations/${rec._id}`}
                            className="p-1.5 text-[#666666] hover:text-[#2E6B45] hover:bg-[#F5F6F4] rounded transition-colors"
                            title="View Full Report"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => handleDownload(rec)}
                            className="p-1.5 text-[#666666] hover:text-[#2E6B45] hover:bg-[#F5F6F4] rounded transition-colors"
                            title="Download PDF"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(rec._id, crop.cropName)}
                            className="p-1.5 text-[#666666] hover:text-[#D64545] hover:bg-[#F5F6F4] rounded transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="p-3 bg-[#F5F6F4] border-t border-[#E0E0E0] text-xs text-[#666666] flex justify-between items-center">
            <span>Showing {recommendations.length} records</span>
            <span>Total: {total}</span>
          </div>
        </div>
      )}
    </div>
  );
}
