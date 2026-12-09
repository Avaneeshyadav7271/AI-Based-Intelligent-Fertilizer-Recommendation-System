import React, { useState } from 'react';
import {
  MapPin,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const REGIONAL_WEATHER = {
  Punjab: {
    temp: 29,
    humidity: 72,
    rainfall: 140,
    condition: 'Overcast & Moderate Showers',
    alert: 'Precipitation forecasted. Postpone surface broadcasting of Urea for 48 hours to avoid nitrogen runoff and leaching losses into groundwater.',
    alertType: 'warning',
  },
  Haryana: {
    temp: 31,
    humidity: 58,
    rainfall: 35,
    condition: 'Partly Sunny',
    alert: 'Favorable field conditions. Suitable for basal application of DAP and MOP before sowing.',
    alertType: 'success',
  },
  'Uttar Pradesh': {
    temp: 28,
    humidity: 65,
    rainfall: 60,
    condition: 'Clear Sky',
    alert: 'Adequate soil moisture. Proceed with scheduled top-dressing of nitrogen followed by light irrigation.',
    alertType: 'success',
  },
  Maharashtra: {
    temp: 35,
    humidity: 52,
    rainfall: 15,
    condition: 'Hot & Dry',
    alert: 'High midday temperature. Avoid daytime urea application; broadcast during late evening to reduce ammonia volatilization.',
    alertType: 'warning',
  },
  Gujarat: {
    temp: 36,
    humidity: 45,
    rainfall: 10,
    condition: 'Bright Sunshine',
    alert: 'Low soil moisture. Apply water-soluble fertilizers through drip fertigation to avoid root salt burn.',
    alertType: 'warning',
  },
  'Madhya Pradesh': {
    temp: 30,
    humidity: 60,
    rainfall: 50,
    condition: 'Mild Agricultural Climate',
    alert: 'Optimal growing temperature. High nutrient uptake window for active vegetative stages.',
    alertType: 'success',
  },
};

export default function WeatherAdvisoryPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [selectedState, setSelectedState] = useState(user?.state || 'Punjab');

  const weather = REGIONAL_WEATHER[selectedState] || REGIONAL_WEATHER.Punjab;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white border border-[#E0E0E0] rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#222222]">Weather & Fertilizer Advisory</h1>
          <p className="text-xs text-[#666666] mt-1">
            Regional agrometeorological guidance to align fertilizer application with local rainfall and temperature.
          </p>
        </div>

        {/* State Selector */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-[#666666]">Region:</label>
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="px-3 py-1.5 border border-[#E0E0E0] rounded text-xs font-medium text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
          >
            {Object.keys(REGIONAL_WEATHER).map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Current Weather Card */}
      <div className="bg-white border border-[#E0E0E0] rounded-md p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-semibold text-[#2E6B45]">
              Field Observation • {selectedState}
            </span>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="text-3xl font-bold text-[#222222]">{weather.temp}°C</span>
              <span className="text-sm text-[#666666]">{weather.condition}</span>
            </div>
            <p className="text-xs text-[#666666] mt-1">
              Data synchronized with standard regional agro-climatic stations.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-[#F5F6F4] border border-[#E0E0E0] rounded text-center">
              <span className="text-[11px] text-[#666666] block">Relative Humidity</span>
              <span className="text-base font-bold text-[#222222] mt-0.5 block">{weather.humidity}%</span>
            </div>
            <div className="p-3 bg-[#F5F6F4] border border-[#E0E0E0] rounded text-center">
              <span className="text-[11px] text-[#666666] block">Precipitation</span>
              <span className="text-base font-bold text-[#222222] mt-0.5 block">{weather.rainfall} mm</span>
            </div>
            <div className="p-3 bg-[#F5F6F4] border border-[#E0E0E0] rounded text-center">
              <span className="text-[11px] text-[#666666] block">Wind Speed</span>
              <span className="text-base font-bold text-[#222222] mt-0.5 block">12 km/h</span>
            </div>
          </div>
        </div>
      </div>

      {/* Advisory Banner */}
      <div
        className={`p-4 rounded-md border text-xs leading-relaxed flex items-start gap-3 ${
          weather.alertType === 'warning'
            ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
            : 'bg-[#EBF3ED] border-[#C5DEC8] text-[#245438]'
        }`}
      >
        {weather.alertType === 'warning' ? (
          <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-[#2E6B45] shrink-0 mt-0.5" />
        )}
        <div>
          <span className="font-bold block text-xs mb-0.5">
            {weather.alertType === 'warning'
              ? 'Agronomic Precaution'
              : 'Suitable Application Window'}
          </span>
          <p>{weather.alert}</p>
        </div>
      </div>

      {/* 5-Day Agricultural Application Schedule */}
      <div className="bg-white border border-[#E0E0E0] rounded-md p-5">
        <h3 className="text-sm font-bold text-[#222222] mb-3">
          5-Day Field Application Window Outlook
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#F5F6F4] border-b border-[#E0E0E0] text-[#666666]">
                <th className="py-2.5 px-3 font-semibold">Forecast Day</th>
                <th className="py-2.5 px-3 font-semibold">Expected Temp</th>
                <th className="py-2.5 px-3 font-semibold">Field Condition</th>
                <th className="py-2.5 px-3 font-semibold">Application Suitability</th>
                <th className="py-2.5 px-3 font-semibold">Guideline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0E0E0]">
              {[
                {
                  day: 'Today',
                  temp: `${weather.temp}°C`,
                  cond: 'Overcast / Mild',
                  status: 'Suitable',
                  safe: true,
                  guide: 'Ideal for soil incorporation and balanced basal fertilizer application.',
                },
                {
                  day: 'Tomorrow',
                  temp: `${weather.temp - 1}°C`,
                  cond: 'Partly Cloudy',
                  status: 'Suitable',
                  safe: true,
                  guide: 'Safe for basal application and soil drilling before planned irrigation.',
                },
                {
                  day: 'Day 3',
                  temp: `${weather.temp + 1}°C`,
                  cond: 'Rain Expected',
                  status: 'Caution',
                  safe: false,
                  guide: 'Do not broadcast urea or nitrate fertilizers; high risk of runoff.',
                },
                {
                  day: 'Day 4',
                  temp: `${weather.temp}°C`,
                  cond: 'Showers Clearing',
                  status: 'Wait for Drainage',
                  safe: false,
                  guide: 'Inspect field moisture. Wait for standing water to drain completely.',
                },
                {
                  day: 'Day 5',
                  temp: `${weather.temp - 2}°C`,
                  cond: 'Clear & Sunny',
                  status: 'Optimal',
                  safe: true,
                  guide: 'Good assimilation window for foliar micronutrient and top-dress nitrogen.',
                },
              ].map((item, idx) => (
                <tr key={idx} className="hover:bg-[#F9FAF9]">
                  <td className="py-2.5 px-3 font-semibold text-[#222222]">{item.day}</td>
                  <td className="py-2.5 px-3 font-mono text-[#666666]">{item.temp}</td>
                  <td className="py-2.5 px-3 text-[#666666]">{item.cond}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[11px] font-medium border ${
                        item.safe
                          ? 'bg-[#EBF3ED] text-[#245438] border-[#C5DEC8]'
                          : 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-[#666666]">{item.guide}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
