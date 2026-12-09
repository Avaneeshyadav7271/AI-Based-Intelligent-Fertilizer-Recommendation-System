import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Download, ArrowRight, Sprout } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { generateRecommendationPDF } from '../utils/generatePdf';

export default function DashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await dashboardAPI.getStats();
        if (res.data && res.data.stats) {
          setStats(res.data.stats);
        }
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-xs text-[#666666]">
        <div className="w-6 h-6 border-2 border-[#2E6B45] border-t-transparent rounded-full animate-spin mb-2" />
        <span>Loading dashboard data...</span>
      </div>
    );
  }

  const nutrientChartData = stats?.nutrientComparison?.map((item) => ({
    name: item.nutrient.split(' ')[0], // 'Nitrogen', 'Phosphorus', etc.
    'Your Soil': item.current,
    'Target Baseline': item.optimalMin,
  })) || [];

  return (
    <div className="space-y-5">
      {/* Overview Header */}
      <div className="bg-white border border-[#E0E0E0] p-4 sm:p-5 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#222222]">Farmer Dashboard</h2>
          <p className="text-xs text-[#666666]">
            Welcome back, <span className="font-semibold text-[#222222]">{user?.name}</span> ({user?.district || 'General'}, {user?.state || 'State'})
          </p>
        </div>

        <Link
          to="/recommendations/new"
          className="px-3.5 py-2 rounded bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-medium inline-flex items-center gap-1.5 self-start sm:self-auto transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Recommendation</span>
        </Link>
      </div>

      {/* 4 Metric Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E0E0E0] p-4 rounded">
          <span className="text-[11px] font-semibold uppercase text-[#666666] block">Recommendations</span>
          <span className="text-2xl font-bold text-[#222222] mt-1 block">
            {stats?.totalRecommendations || 0}
          </span>
          <span className="text-[11px] text-[#666666]">Completed reports</span>
        </div>

        <div className="bg-white border border-[#E0E0E0] p-4 rounded">
          <span className="text-[11px] font-semibold uppercase text-[#666666] block">Registered Crops</span>
          <span className="text-2xl font-bold text-[#222222] mt-1 block">
            {stats?.totalCrops || 0}
          </span>
          <span className="text-[11px] text-[#666666]">Active field plots</span>
        </div>

        <div className="bg-white border border-[#E0E0E0] p-4 rounded">
          <span className="text-[11px] font-semibold uppercase text-[#666666] block">Farm Land Area</span>
          <span className="text-2xl font-bold text-[#222222] mt-1 block">
            {user?.landArea || 2.5} <span className="text-xs font-normal text-[#666666]">{user?.areaUnit || 'acres'}</span>
          </span>
          <span className="text-[11px] text-[#666666]">Configured land size</span>
        </div>

        <div className="bg-white border border-[#E0E0E0] p-4 rounded">
          <span className="text-[11px] font-semibold uppercase text-[#666666] block">Soil Health Index</span>
          <span className="text-2xl font-bold text-[#2E6B45] mt-1 block">
            {stats?.soilHealthIndex || 80}<span className="text-xs text-[#666666] font-normal"> / 100</span>
          </span>
          <span className="text-[11px] text-[#666666]">Based on soil test values</span>
        </div>
      </div>

      {/* Main Charts & Overview Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Nutrient Status Chart (2 cols) */}
        <div className="md:col-span-2 bg-white border border-[#E0E0E0] p-4 sm:p-5 rounded">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#E0E0E0]">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222]">Soil Nutrient Levels vs Target Baseline</h3>
              <p className="text-[11px] text-[#666666]">Measured in kg/ha (N, P, K) and pH value</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#666666]">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#2E6B45] inline-block" /> Your Soil
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#A0A0A0] inline-block" /> Target
              </span>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={nutrientChartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#666666' }} />
                <YAxis tick={{ fontSize: 11, fill: '#666666' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '4px',
                    border: '1px solid #E0E0E0',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="Your Soil" fill="#2E6B45" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Target Baseline" fill="#A0A0A0" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Agronomic Best Practices (1 col) */}
        <div className="bg-white border border-[#E0E0E0] p-4 sm:p-5 rounded flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222] mb-1">
              Field Practices
            </h3>
            <p className="text-[11px] text-[#666666] mb-3">Core agronomic recommendations for fertilizer efficiency:</p>

            <ul className="space-y-2 text-xs text-[#666666]">
              <li className="border-l-2 border-[#2E6B45] pl-2">
                <strong className="text-[#222222] block">Split Nitrogen:</strong>
                Apply Urea in 2-3 split doses instead of a single heavy application to avoid leaching.
              </li>
              <li className="border-l-2 border-[#2E6B45] pl-2">
                <strong className="text-[#222222] block">Deep Placement for Phosphorus:</strong>
                Place DAP or SSP 5 cm below the seed line at sowing for optimal root contact.
              </li>
              <li className="border-l-2 border-[#2E6B45] pl-2">
                <strong className="text-[#222222] block">Avoid Fertilizer Mixing:</strong>
                Do not mix Zinc Sulphate directly with DAP in the same bag to prevent insoluble precipitates.
              </li>
            </ul>
          </div>

          <Link
            to="/weather"
            className="mt-4 pt-2 border-t border-[#E0E0E0] text-xs text-[#2E6B45] font-semibold hover:underline flex items-center justify-between"
          >
            <span>View Weather Advisory</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Recent Recommendations Table */}
      <div className="bg-white border border-[#E0E0E0] p-4 sm:p-5 rounded">
        <div className="flex items-center justify-between pb-3 border-b border-[#E0E0E0] mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#222222]">
            Recent Fertilizer Prescriptions
          </h3>
          <Link to="/history" className="text-xs text-[#2E6B45] font-semibold hover:underline">
            View All History →
          </Link>
        </div>

        {stats?.recentRecommendations && stats.recentRecommendations.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E0E0E0] text-[#666666] font-semibold">
                  <th className="py-2">Crop</th>
                  <th className="py-2">Land Area</th>
                  <th className="py-2">Recommended Fertilizer</th>
                  <th className="py-2">Date</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0E0E0]">
                {stats.recentRecommendations.map((rec) => (
                  <tr key={rec._id} className="hover:bg-[#FAFAFA]">
                    <td className="py-2.5 font-semibold text-[#222222]">
                      {rec.cropData?.cropName}
                    </td>
                    <td className="py-2.5 text-[#666666]">
                      {rec.cropData?.landArea} {rec.cropData?.areaUnit}
                    </td>
                    <td className="py-2.5 font-medium text-[#245438]">
                      {rec.prediction?.primaryFertilizer}
                    </td>
                    <td className="py-2.5 text-[#666666]">
                      {new Date(rec.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-2.5 text-right space-x-2">
                      <Link
                        to={`/recommendations/${rec._id}`}
                        className="text-[#2E6B45] font-semibold hover:underline"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => generateRecommendationPDF(rec)}
                        className="text-[#666666] hover:text-[#222222]"
                        title="Download PDF"
                      >
                        <Download className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-xs text-[#666666]">
            No recommendations generated yet.
            <div className="mt-2">
              <Link
                to="/recommendations/new"
                className="inline-block px-3 py-1.5 bg-[#2E6B45] text-white rounded text-xs font-medium"
              >
                Create Recommendation
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
