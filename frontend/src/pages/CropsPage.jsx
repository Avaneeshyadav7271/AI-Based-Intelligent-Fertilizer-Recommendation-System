import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Calendar,
  Layers,
  Droplets,
  Edit2,
  Trash2,
  AlertCircle,
  X,
  ArrowRight,
} from 'lucide-react';
import { cropAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useNotification } from '../context/NotificationContext';
import { Link } from 'react-router-dom';

const STAGES = ['Germination', 'Vegetative', 'Flowering', 'Fruiting', 'Harvesting'];
const SOIL_TYPES = ['Clayey', 'Sandy', 'Loamy', 'Black', 'Red', 'Alluvial', 'Laterite'];
const CROP_OPTIONS = [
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

export default function CropsPage() {
  const { t } = useLanguage();
  const { showNotification } = useNotification();

  const [crops, setCrops] = useState([]);
  const [totalLandArea, setTotalLandArea] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [cropForm, setCropForm] = useState({
    cropName: 'Rice',
    variety: '',
    plantingDate: new Date().toISOString().split('T')[0],
    landArea: 2.0,
    areaUnit: 'acres',
    soilType: 'Alluvial',
    growthStage: 'Vegetative',
    irrigationMethod: 'Drip',
    notes: '',
  });

  const fetchCrops = async () => {
    try {
      setLoading(true);
      const res = await cropAPI.getCrops({ search, status: statusFilter });
      if (res.data) {
        setCrops(res.data.data || []);
        setTotalLandArea(res.data.totalLandArea || 0);
      }
    } catch (err) {
      console.error('Failed to fetch crops:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchCrops();
  };

  const openAddModal = () => {
    setEditingCrop(null);
    setCropForm({
      cropName: 'Rice',
      variety: '',
      plantingDate: new Date().toISOString().split('T')[0],
      landArea: 2.0,
      areaUnit: 'acres',
      soilType: 'Alluvial',
      growthStage: 'Vegetative',
      irrigationMethod: 'Drip',
      notes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (crop) => {
    setEditingCrop(crop);
    setCropForm({
      cropName: crop.cropName,
      variety: crop.variety || '',
      plantingDate: new Date(crop.plantingDate).toISOString().split('T')[0],
      landArea: crop.landArea,
      areaUnit: crop.areaUnit || 'acres',
      soilType: crop.soilType,
      growthStage: crop.growthStage,
      irrigationMethod: crop.irrigationMethod || 'Drip',
      notes: crop.notes || '',
    });
    setModalOpen(true);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setCropForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveCrop = async (e) => {
    e.preventDefault();
    setFormSubmitting(true);

    try {
      if (editingCrop) {
        await cropAPI.updateCrop(editingCrop._id, cropForm);
        showNotification('Crop updated successfully.');
      } else {
        await cropAPI.createCrop(cropForm);
        showNotification('Crop registered successfully.');
      }
      setModalOpen(false);
      fetchCrops();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to save crop.', 'error');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteCrop = async (id, name) => {
    if (window.confirm(`Are you sure you want to remove ${name}?`)) {
      try {
        await cropAPI.deleteCrop(id);
        showNotification(`${name} removed.`);
        fetchCrops();
      } catch (err) {
        showNotification('Failed to delete crop.', 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-[#E0E0E0] rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#222222]">My Crops</h1>
          <p className="text-xs text-[#666666] mt-1">
            Registered crops, cultivated land area, and current growth stages.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold rounded-md transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Crop</span>
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E0E0E0] rounded-md p-4">
          <p className="text-xs text-[#666666]">Total Registered Crops</p>
          <p className="text-2xl font-bold text-[#222222] mt-1">{crops.length}</p>
        </div>
        <div className="bg-white border border-[#E0E0E0] rounded-md p-4">
          <p className="text-xs text-[#666666]">Active Cultivated Area</p>
          <p className="text-2xl font-bold text-[#2E6B45] mt-1">
            {totalLandArea} <span className="text-sm font-normal text-[#666666]">Acres</span>
          </p>
        </div>
        <div className="bg-white border border-[#E0E0E0] rounded-md p-4">
          <p className="text-xs text-[#666666]">Status</p>
          <p className="text-sm font-medium text-[#222222] mt-2">
            All records synced with recommendation database
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white border border-[#E0E0E0] rounded-md p-4 flex flex-col sm:flex-row items-center gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#666666] absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search crop or variety..."
            className="w-full pl-9 pr-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
          />
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
          >
            <option value="all">All Stages</option>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Crops Table / Cards */}
      {loading ? (
        <div className="bg-white border border-[#E0E0E0] rounded-md p-12 text-center text-xs text-[#666666]">
          Loading registered crops...
        </div>
      ) : crops.length === 0 ? (
        <div className="bg-white border border-[#E0E0E0] rounded-md p-10 text-center">
          <p className="text-sm font-semibold text-[#222222]">No crops registered yet</p>
          <p className="text-xs text-[#666666] mt-1 max-w-sm mx-auto">
            Add your cultivated crops to track their growth stage and quickly generate tailored fertilizer recommendations.
          </p>
          <button
            onClick={openAddModal}
            className="mt-4 px-4 py-2 bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold rounded-md transition-colors"
          >
            Add Your First Crop
          </button>
        </div>
      ) : (
        <div className="bg-white border border-[#E0E0E0] rounded-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F5F6F4] border-b border-[#E0E0E0] text-[#666666]">
                  <th className="py-3 px-4 font-semibold">Crop & Variety</th>
                  <th className="py-3 px-4 font-semibold">Planted Date</th>
                  <th className="py-3 px-4 font-semibold">Land Area</th>
                  <th className="py-3 px-4 font-semibold">Soil Type</th>
                  <th className="py-3 px-4 font-semibold">Growth Stage</th>
                  <th className="py-3 px-4 font-semibold">Irrigation</th>
                  <th className="py-3 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0E0E0]">
                {crops.map((crop) => (
                  <tr key={crop._id} className="hover:bg-[#F9FAF9]">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#222222]">{crop.cropName}</div>
                      {crop.variety ? (
                        <div className="text-[11px] text-[#666666]">Var: {crop.variety}</div>
                      ) : (
                        <div className="text-[11px] text-[#999999]">Standard variety</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#666666]">
                      {new Date(crop.plantingDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#222222]">
                      {crop.landArea} {crop.areaUnit || 'acres'}
                    </td>
                    <td className="py-3.5 px-4 text-[#666666]">{crop.soilType}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-[#EBF3ED] text-[#245438] border border-[#C5DEC8]">
                        {crop.growthStage}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#666666]">{crop.irrigationMethod || 'Standard'}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/recommendations/new?crop=${encodeURIComponent(crop.cropName)}&soilType=${encodeURIComponent(crop.soilType)}&landArea=${crop.landArea}&growthStage=${encodeURIComponent(crop.growthStage)}`}
                          className="px-2 py-1 text-[11px] font-medium text-[#2E6B45] hover:bg-[#EBF3ED] rounded transition-colors"
                          title="Generate Recommendation"
                        >
                          Recommend
                        </Link>
                        <button
                          onClick={() => openEditModal(crop)}
                          className="p-1 text-[#666666] hover:text-[#222222] rounded transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCrop(crop._id, crop.cropName)}
                          className="p-1 text-[#666666] hover:text-[#D64545] rounded transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Crop Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white border border-[#E0E0E0] rounded-md max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-[#E0E0E0]">
              <h2 className="text-sm font-bold text-[#222222]">
                {editingCrop ? 'Edit Crop Details' : 'Register New Crop'}
              </h2>
              <button
                onClick={() => setModalOpen(false)}
                className="text-[#666666] hover:text-[#222222] p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCrop} className="p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#222222] mb-1">
                    Crop Type *
                  </label>
                  <select
                    name="cropName"
                    value={cropForm.cropName}
                    onChange={handleFormChange}
                    required
                    className="w-full px-2.5 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
                  >
                    {CROP_OPTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#222222] mb-1">
                    Variety / Cultivar
                  </label>
                  <input
                    type="text"
                    name="variety"
                    value={cropForm.variety}
                    onChange={handleFormChange}
                    placeholder="e.g. Basmati PB-1121"
                    className="w-full px-2.5 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#222222] mb-1">
                    Planted Date *
                  </label>
                  <input
                    type="date"
                    name="plantingDate"
                    value={cropForm.plantingDate}
                    onChange={handleFormChange}
                    required
                    className="w-full px-2.5 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#222222] mb-1">
                    Growth Stage *
                  </label>
                  <select
                    name="growthStage"
                    value={cropForm.growthStage}
                    onChange={handleFormChange}
                    required
                    className="w-full px-2.5 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
                  >
                    {STAGES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#222222] mb-1">
                    Land Area *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      name="landArea"
                      value={cropForm.landArea}
                      onChange={handleFormChange}
                      required
                      className="w-full px-2.5 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
                    />
                    <select
                      name="areaUnit"
                      value={cropForm.areaUnit}
                      onChange={handleFormChange}
                      className="w-24 px-2 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
                    >
                      <option value="acres">Acres</option>
                      <option value="hectares">Hectares</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#222222] mb-1">
                    Soil Type *
                  </label>
                  <select
                    name="soilType"
                    value={cropForm.soilType}
                    onChange={handleFormChange}
                    required
                    className="w-full px-2.5 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
                  >
                    {SOIL_TYPES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#222222] mb-1">
                    Irrigation Method
                  </label>
                  <select
                    name="irrigationMethod"
                    value={cropForm.irrigationMethod}
                    onChange={handleFormChange}
                    className="w-full px-2.5 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
                  >
                    <option value="Drip">Drip Irrigation</option>
                    <option value="Sprinkler">Sprinkler</option>
                    <option value="Flood/Furrow">Flood / Furrow</option>
                    <option value="Rainfed">Rainfed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#222222] mb-1">
                    Field Notes
                  </label>
                  <input
                    type="text"
                    name="notes"
                    value={cropForm.notes}
                    onChange={handleFormChange}
                    placeholder="e.g. North plot near canal"
                    className="w-full px-2.5 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E0E0E0]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3 py-1.5 border border-[#E0E0E0] text-xs font-medium text-[#666666] hover:bg-[#F5F6F4] rounded transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-4 py-1.5 bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold rounded transition-colors disabled:opacity-50"
                >
                  {formSubmitting ? 'Saving...' : editingCrop ? 'Save Changes' : 'Register Crop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
