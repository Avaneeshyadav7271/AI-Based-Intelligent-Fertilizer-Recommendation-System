import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useNotification } from '../context/NotificationContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { lang, setLang } = useLanguage();
  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    mobile: user?.mobile || '',
    state: user?.state || 'Punjab',
    district: user?.district || 'Ludhiana',
    landArea: user?.landArea || 2.5,
    areaUnit: user?.areaUnit || 'acres',
    language: user?.language || lang,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await updateProfile(formData);
      if (formData.language !== lang) {
        setLang(formData.language);
      }
      showNotification('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile settings.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white border border-[#E0E0E0] rounded-md p-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-[#222222]">Farmer Profile & Preferences</h1>
          <p className="text-xs text-[#666666] mt-1">
            Manage your personal contact details, default land area, and regional settings.
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#EBF3ED] text-[#245438] border border-[#C5DEC8]">
          {user?.role === 'admin' ? 'Administrator' : 'Farmer'}
        </span>
      </div>

      {error && (
        <div className="p-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded text-xs text-[#991B1B]">
          {error}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white border border-[#E0E0E0] rounded-md p-6 space-y-4">
        <h2 className="text-sm font-bold text-[#222222] pb-2 border-b border-[#E0E0E0]">
          Contact & Location Information
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#222222] mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222] mb-1">
              Email Address (Account Identifier)
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#888888] bg-[#F5F6F4] cursor-not-allowed"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#222222] mb-1">
              Mobile Number *
            </label>
            <input
              type="tel"
              required
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222] mb-1">
              Preferred Language
            </label>
            <select
              name="language"
              value={formData.language}
              onChange={handleChange}
              className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#222222] mb-1">
              State / Province
            </label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleChange}
              className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222] mb-1">
              District
            </label>
            <input
              type="text"
              name="district"
              value={formData.district}
              onChange={handleChange}
              className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
            />
          </div>
        </div>

        <h2 className="text-sm font-bold text-[#222222] pt-3 pb-2 border-b border-[#E0E0E0]">
          Farm Operational Dimensions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#222222] mb-1">
              Default Land Area
            </label>
            <input
              type="number"
              step="0.1"
              min="0.1"
              name="landArea"
              value={formData.landArea}
              onChange={handleChange}
              className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#222222] mb-1">
              Measurement Unit
            </label>
            <select
              name="areaUnit"
              value={formData.areaUnit}
              onChange={handleChange}
              className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
            >
              <option value="acres">Acres</option>
              <option value="hectares">Hectares</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-[#E0E0E0] flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold rounded transition-colors disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Save Profile Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
