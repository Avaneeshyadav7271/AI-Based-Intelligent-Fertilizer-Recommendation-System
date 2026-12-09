import React, { useState, useEffect } from 'react';
import {
  Search,
  X,
  BookOpen,
} from 'lucide-react';
import { fertilizerAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const CATEGORIES = [
  'all',
  'Nitrogenous',
  'Phosphatic',
  'Potassic',
  'Complex/NPK',
  'Micronutrient',
  'Organic Bio-fertilizer',
];

export default function FertilizersCatalogPage() {
  const { t } = useLanguage();
  const [fertilizers, setFertilizers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedFertilizer, setSelectedFertilizer] = useState(null);

  const fetchFertilizers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (category && category !== 'all') params.category = category;

      const res = await fertilizerAPI.getAll(params);
      if (res.data) {
        setFertilizers(res.data.data || []);
      }
    } catch (err) {
      console.error('Failed to load fertilizer catalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFertilizers();
  }, [category]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchFertilizers();
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-[#E0E0E0] rounded-md p-5">
        <h1 className="text-xl font-bold text-[#222222]">Fertilizer Technical Catalog</h1>
        <p className="text-xs text-[#666666] mt-1 max-w-3xl">
          Agronomic reference database of commercial and organic fertilizers, nutrient composition ratios (N-P-K), soil compatibility, and recommended application methods.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#E0E0E0] rounded-md p-4 flex flex-col sm:flex-row items-center gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search fertilizer name, nutrient, or category..."
            className="w-full pl-9 pr-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
          />
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
          >
            <option value="all">All Categories</option>
            <option value="Nitrogenous">Nitrogenous</option>
            <option value="Phosphatic">Phosphatic</option>
            <option value="Potassic">Potassic</option>
            <option value="Complex/NPK">Complex / NPK</option>
            <option value="Micronutrient">Micronutrient</option>
            <option value="Organic Bio-fertilizer">Organic / Bio</option>
          </select>
        </div>
      </div>

      {/* Fertilizer Cards Grid */}
      {loading ? (
        <div className="bg-white border border-[#E0E0E0] rounded-md p-12 text-center text-xs text-[#666666]">
          Loading fertilizer database...
        </div>
      ) : fertilizers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {fertilizers.map((fert) => (
            <div
              key={fert._id}
              className="bg-white border border-[#E0E0E0] rounded-md p-5 flex flex-col justify-between hover:border-[#2E6B45] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-medium text-[#245438] bg-[#EBF3ED] px-2 py-0.5 rounded border border-[#C5DEC8]">
                    {fert.category}
                  </span>
                  <span className="text-xs font-mono font-bold text-[#222222] bg-[#F5F6F4] px-2 py-0.5 rounded border border-[#E0E0E0]">
                    {fert.npkRatio || 'NPK'}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-[#222222] mt-1">{fert.name}</h3>
                <p className="text-xs text-[#666666] mt-2 line-clamp-3 leading-relaxed">
                  {fert.description}
                </p>

                {/* Nutrient Content */}
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 rounded bg-[#F5F6F4] border border-[#E0E0E0]">
                    <span className="text-[10px] text-[#666666] block font-medium">Nitrogen (N)</span>
                    <span className="font-bold text-[#222222]">{fert.nitrogenPercent}%</span>
                  </div>
                  <div className="p-2 rounded bg-[#F5F6F4] border border-[#E0E0E0]">
                    <span className="text-[10px] text-[#666666] block font-medium">Phosphorus (P)</span>
                    <span className="font-bold text-[#222222]">{fert.phosphorusPercent}%</span>
                  </div>
                  <div className="p-2 rounded bg-[#F5F6F4] border border-[#E0E0E0]">
                    <span className="text-[10px] text-[#666666] block font-medium">Potassium (K)</span>
                    <span className="font-bold text-[#222222]">{fert.potassiumPercent}%</span>
                  </div>
                </div>

                {fert.secondaryNutrients && fert.secondaryNutrients.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {fert.secondaryNutrients.map((s, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] text-[#666666] bg-[#F5F6F4] px-1.5 py-0.5 rounded border border-[#E0E0E0]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-[#E0E0E0] flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-[#666666] block">Estimated Cost</span>
                  <span className="text-xs font-semibold text-[#222222]">
                    ₹{fert.averageCostPerKg} / kg{' '}
                    <span className="text-[10px] text-[#666666]">({fert.packageUnit})</span>
                  </span>
                </div>

                <button
                  onClick={() => setSelectedFertilizer(fert)}
                  className="px-3 py-1.5 bg-[#F5F6F4] hover:bg-[#EBF3ED] text-[#245438] border border-[#E0E0E0] hover:border-[#2E6B45] text-xs font-medium rounded transition-colors"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E0E0E0] rounded-md p-10 text-center">
          <BookOpen className="w-8 h-8 text-[#666666] mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-[#222222]">No fertilizers matched your query</h3>
          <p className="text-xs text-[#666666] mt-1">
            Try adjusting your search query or selecting a different category.
          </p>
        </div>
      )}

      {/* Fertilizer Detail Modal */}
      {selectedFertilizer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-w-lg w-full bg-white border border-[#E0E0E0] rounded-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E0E0E0] mb-4">
              <div>
                <span className="text-[11px] font-medium text-[#245438] bg-[#EBF3ED] px-2 py-0.5 rounded border border-[#C5DEC8]">
                  {selectedFertilizer.category}
                </span>
                <h3 className="text-base font-bold text-[#222222] mt-1.5">
                  {selectedFertilizer.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedFertilizer(null)}
                className="p-1 text-[#666666] hover:text-[#222222] rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <span className="font-semibold text-[#222222] block mb-1">Description</span>
                <p className="text-[#666666] leading-relaxed">{selectedFertilizer.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-[#F5F6F4] border border-[#E0E0E0] rounded">
                <div>
                  <span className="text-[#666666] text-[10px] block">NPK Ratio</span>
                  <span className="font-bold text-[#222222]">{selectedFertilizer.npkRatio}</span>
                </div>
                <div>
                  <span className="text-[#666666] text-[10px] block">Standard Packaging</span>
                  <span className="font-bold text-[#222222]">{selectedFertilizer.packageUnit}</span>
                </div>
                <div>
                  <span className="text-[#666666] text-[10px] block">Application Method</span>
                  <span className="font-medium text-[#222222]">
                    {selectedFertilizer.applicationMethod}
                  </span>
                </div>
                <div>
                  <span className="text-[#666666] text-[10px] block">Application Timing</span>
                  <span className="font-medium text-[#222222]">
                    {selectedFertilizer.bestTiming}
                  </span>
                </div>
              </div>

              {selectedFertilizer.precautions && selectedFertilizer.precautions.length > 0 && (
                <div>
                  <span className="font-semibold text-[#222222] block mb-1.5">
                    Handling Precautions & Soil Management
                  </span>
                  <ul className="space-y-1 list-disc list-inside text-[#666666]">
                    {selectedFertilizer.precautions.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="mt-5 pt-3 border-t border-[#E0E0E0] flex justify-end">
              <button
                onClick={() => setSelectedFertilizer(null)}
                className="px-4 py-1.5 bg-[#F5F6F4] hover:bg-[#E0E0E0] text-xs font-medium text-[#222222] rounded transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
