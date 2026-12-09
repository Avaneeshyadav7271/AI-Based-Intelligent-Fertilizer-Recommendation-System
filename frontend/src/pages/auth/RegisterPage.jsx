import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Navbar from '../../layouts/Navbar';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    state: 'Punjab',
    district: 'Ludhiana',
    landArea: 2.5,
    areaUnit: 'acres',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const statesAndDistricts = {
    Punjab: ['Ludhiana', 'Amritsar', 'Patiala', 'Jalandhar', 'Bathinda'],
    Haryana: ['Karnal', 'Hisar', 'Ambala', 'Kurukshetra', 'Rohtak'],
    'Uttar Pradesh': ['Varanasi', 'Lucknow', 'Kanpur', 'Agra', 'Meerut', 'Prayagraj'],
    Maharashtra: ['Pune', 'Nashik', 'Nagpur', 'Aurangabad', 'Kolhapur'],
    Gujarat: ['Ahmedabad', 'Rajkot', 'Surat', 'Vadodara', 'Bhavnagar'],
    'Madhya Pradesh': ['Indore', 'Bhopal', 'Ujjain', 'Jabalpur', 'Gwalior'],
    Rajasthan: ['Jaipur', 'Jodhpur', 'Kota', 'Udaipur', 'Bikaner'],
    Karnataka: ['Bengaluru Rural', 'Mysuru', 'Belagavi', 'Dharwad', 'Ballari'],
    'Andhra Pradesh': ['Guntur', 'Krishna', 'Godavari', 'Kurnool', 'Chittoor'],
    'Tamil Nadu': ['Coimbatore', 'Thanjavur', 'Madurai', 'Salem', 'Tiruchirappalli'],
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'state') {
        updated.district = statesAndDistricts[value]?.[0] || 'District';
      }
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match. Please re-enter.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters in length.');
      return;
    }

    setLoading(true);

    try {
      await register({
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        password: formData.password,
        state: formData.state,
        district: formData.district,
        landArea: parseFloat(formData.landArea),
        areaUnit: formData.areaUnit,
      });

      navigate('/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed. Please review your input.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6F4] flex flex-col justify-between">
      <Navbar />

      <div className="flex-1 flex items-center justify-center py-10 px-4">
        <div className="max-w-xl w-full bg-white border border-[#E0E0E0] rounded-md p-6 sm:p-8">
          <div className="text-center mb-6">
            <h1 className="text-xl font-bold text-[#222222]">Create Farmer Account</h1>
            <p className="text-xs text-[#666666] mt-1">
              Register to save soil profiles and generate precision fertilizer recommendations
            </p>
          </div>

          {error && (
            <div className="mb-4 p-2.5 bg-[#FEF2F2] border border-[#FCA5A5] rounded text-xs text-[#991B1B]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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
                placeholder="e.g. Ramesh Patel"
                className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#222222] mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="ramesh@example.com"
                  className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
                />
              </div>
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
                  placeholder="+91 9876543210"
                  className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#222222] mb-1">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#222222] mb-1">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  required
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] focus:outline-none focus:border-[#2E6B45]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#222222] mb-1">
                  State *
                </label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
                >
                  {Object.keys(statesAndDistricts).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#222222] mb-1">
                  District *
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded text-xs text-[#222222] bg-white focus:outline-none focus:border-[#2E6B45]"
                >
                  {(statesAndDistricts[formData.state] || []).map((dst) => (
                    <option key={dst} value={dst}>
                      {dst}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#222222] mb-1">
                  Cultivated Land Area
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
                  Unit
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-[#2E6B45] hover:bg-[#245438] text-white text-xs font-semibold rounded transition-colors disabled:opacity-50 mt-2"
            >
              {loading ? 'Creating Account...' : 'Register Account'}
            </button>
          </form>

          <div className="mt-5 text-center text-xs text-[#666666]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#2E6B45] font-semibold hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>

      <footer className="text-center py-4 text-xs text-[#888888] border-t border-[#E0E0E0] bg-white">
        AgroFert – Intelligent Fertilizer Recommendation System
      </footer>
    </div>
  );
}
