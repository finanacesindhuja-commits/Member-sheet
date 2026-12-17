import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserTie, FaUserCheck } from 'react-icons/fa';
import { supabase } from '../supabaseClient';

export default function Login() {
  const [loginMode, setLoginMode] = useState('staff'); // 'staff' | 'verifier'
  const [staffId, setStaffId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const isVerifierMode = loginMode === 'verifier';

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const cleanStaffId = (staffId || '').trim();
      const cleanPassword = (password || '').trim();

      if (!cleanStaffId || !cleanPassword) {
        setError(`Please enter both ${isVerifierMode ? 'Verifier' : 'Staff'} ID and Password!`);
        setLoading(false);
        return;
      }

      const { data: staffList, error: fetchError } = await supabase
        .from('staff')
        .select('*')
        .ilike('staff_id', cleanStaffId);

      if (fetchError) {
        console.error('Fetch error:', fetchError);
        setError('Connection error! Please try again.');
        return;
      }

      if (!staffList || staffList.length === 0) {
        setError(`${isVerifierMode ? 'Verifier' : 'Staff'} ID not found!`);
        return;
      }

      const matchedStaff = staffList.find(s => String(s.password || '').trim() === cleanPassword);
      if (!matchedStaff) {
        setError('Invalid Password!');
        return;
      }

      const resolvedRole = matchedStaff.role || (isVerifierMode ? 'Verifier' : '');
      sessionStorage.setItem('staffId', matchedStaff.staff_id);
      sessionStorage.setItem('staffName', matchedStaff.name);
      sessionStorage.setItem('staffRole', resolvedRole);
      localStorage.setItem('staffId', matchedStaff.staff_id);
      localStorage.setItem('staffName', matchedStaff.name);
      localStorage.setItem('staffRole', resolvedRole);
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      setError('Connection error: ' + (err.message || 'Please try again'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
      <div className="bg-slate-900 p-8 rounded-3xl w-full max-w-md border border-white/10 shadow-2xl">
        <div className="bg-slate-950 p-1.5 rounded-2xl border border-white/10 grid grid-cols-2 gap-1.5 mb-6">
          <button
            type="button"
            onClick={() => { setLoginMode('staff'); setError(''); }}
            className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              !isVerifierMode
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FaUserTie size={13} /> Staff Login
          </button>
          <button
            type="button"
            onClick={() => { setLoginMode('verifier'); setError(''); }}
            className={`py-2.5 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isVerifierMode
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FaUserCheck size={13} /> Verifier Login
          </button>
        </div>

        <h2 className="text-3xl font-black text-white mb-2 text-center">
          {isVerifierMode ? 'Verifier Login' : 'Staff Login'}
        </h2>
        <p className="text-slate-400 text-center text-sm mb-8">
          {isVerifierMode ? 'Access member sheets for verification' : 'Access your collection members'}
        </p>
        
        {error && <div className="bg-red-500/10 text-red-500 p-3 rounded-lg text-sm mb-4 text-center">{error}</div>}
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
              {isVerifierMode ? 'Verifier ID' : 'Staff ID'}
            </label>
            <input 
              type="text" 
              value={staffId}
              onChange={(e) => setStaffId(e.target.value)}
              placeholder={isVerifierMode ? 'Enter Verifier ID (e.g. STF008)' : 'Enter Staff ID'}
              className={`w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none transition-colors placeholder:text-slate-600 ${
                isVerifierMode ? 'focus:border-emerald-500' : 'focus:border-blue-500'
              }`}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter Password"
              className={`w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none transition-colors placeholder:text-slate-600 ${
                isVerifierMode ? 'focus:border-emerald-500' : 'focus:border-blue-500'
              }`}
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className={`w-full disabled:opacity-50 text-white font-bold py-4 rounded-xl transition-colors mt-6 uppercase tracking-widest text-sm cursor-pointer ${
              isVerifierMode
                ? 'bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-500/20'
                : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/20'
            }`}
          >
            {loading ? 'Logging in...' : (isVerifierMode ? 'Login as Verifier' : 'Login')}
          </button>
        </form>
      </div>
    </div>
  );
}
