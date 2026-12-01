import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import BASE_URL from '../config';
import logo from '../assets/logo.jpg';

export default function PrintableMemberSlip({ member, centerName, isPreview = false, schedules = [] }) {
  if (!member) return null;

  const parseLocalDate = (dateVal) => {
    if (!dateVal) return null;
    const s = String(dateVal).split('T')[0];
    const parts = s.split('-').map(Number);
    if (parts.length === 3 && parts.every(n => !isNaN(n))) {
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    const d = new Date(dateVal);
    return isNaN(d) ? null : d;
  };

  const formatDateGB = (dateVal) => {
    if (!dateVal) return '';
    const d = parseLocalDate(dateVal);
    return d ? d.toLocaleDateString('en-GB') : '';
  };

  // Determine if this is a saving plan loan
  const isSavingPlan = Boolean(member.is_saving_plan) ||
    String(member.scheme_name || '').toLowerCase().includes('saving') ||
    schedules.some(s => Number(s.saving_amount) > 0 || String(s.plan_name || '').toLowerCase().includes('saving'));

  // Standard scheme lookup - weeks for each loan amount
  const SCHEME_STANDARDS = {
    10000: { weeks: 12, emi: 1100 },
    11000: { weeks: 15, emi: 1100 },
    12000: { weeks: 16, emi: 1020 },
    13000: { weeks: 18, emi: 990 },
    15000: { weeks: 22, emi: 1100 },
  };

  // Dedicated saving plan standards (10k -> 15 wks, 13k -> 20 wks, 15k -> 25 wks)
  const SAVING_STANDARDS = {
    10000: { weeks: 15, emi: 890, saving: 100, total: 990 },
    13000: { weeks: 20, emi: 890, saving: 100, total: 990 },
    15000: { weeks: 25, emi: 890, saving: 100, total: 990 },
  };

  const loanAmount = Number(member.amount_sanctioned) || 0;
  const savingStandard = SAVING_STANDARDS[loanAmount] || { weeks: 15, emi: 890, saving: 100, total: 990 };
  const standardScheme = SCHEME_STANDARDS[loanAmount];

  // Total weeks: schedules length > 0, or saving scheme (15 for 10k, 20 for 13k, 25 for 15k), or standard scheme
  const totalWeeks = schedules.length > 0 
    ? schedules.length 
    : (isSavingPlan ? savingStandard.weeks : (standardScheme ? standardScheme.weeks : 16));

  // Use actual schedules, fallback to empty array of totalWeeks length
  const rows = schedules.length > 0 ? schedules : Array.from({ length: totalWeeks });

  // Get collection day from database or calculate from first schedule
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const firstSchedDate = schedules.length > 0 ? parseLocalDate(schedules[0].scheduled_date) : null;
  const collectionDay = schedules.length > 0
    ? (schedules[0].scheduled_day || (firstSchedDate ? days[firstSchedDate.getDay()] : 'N/A'))
    : 'N/A';

  // Principal per week = Loan Amount ÷ Total Weeks (same for every week)
  const principalPerWeek = totalWeeks > 0 ? Math.floor(loanAmount / totalWeeks) : 0;

  // Saving amount per week
  const savingPerWeek = isSavingPlan 
    ? (Number(member.saving_per_week) || (schedules[0]?.saving_amount ? Number(schedules[0].saving_amount) : savingStandard.saving))
    : 0;

  // Dynamic scaling classes sized for full A4 portrait sheet (width + full height fit)
  const isCompact = totalWeeks > 12;
  const isSuperCompact = totalWeeks > 16;
  const isUltraCompact = totalWeeks > 20;

  const containerPadding = isUltraCompact ? 'p-3' : isSuperCompact ? 'p-3' : isCompact ? 'p-3.5' : 'p-4';
  const rowHeight = isUltraCompact ? 'h-[25px]' : isSuperCompact ? 'h-[28px]' : isCompact ? 'h-[31px]' : 'h-9';
  const cellPadding = isUltraCompact ? 'py-0.5 px-1' : isSuperCompact ? 'py-0.5 px-1.5' : isCompact ? 'py-1 px-1.5' : 'py-1.5 px-2';
  const tableFontSize = isUltraCompact ? 'text-[10px] leading-tight' : isSuperCompact ? 'text-[10.5px]' : isCompact ? 'text-[11px]' : 'text-xs';
  const numberFontSize = isUltraCompact ? 'text-[11px]' : isSuperCompact ? 'text-xs' : 'text-sm';
  const emiFontSize = isUltraCompact ? 'text-[11px] font-black' : isSuperCompact ? 'text-xs font-black' : isCompact ? 'text-sm font-black' : 'text-sm font-black';
  
  const headerSpacing = isUltraCompact ? 'pb-1 mb-1 min-h-[60px]' : isSuperCompact ? 'pb-1.5 mb-1.5 min-h-[70px]' : isCompact ? 'pb-1.5 mb-1.5 min-h-[70px]' : 'pb-2 mb-2 min-h-[76px]';
  const logoSize = isUltraCompact ? 'w-16 h-16' : isSuperCompact ? 'w-18 h-18' : 'w-20 h-20';
  const infoGridMargin = isUltraCompact ? '-mt-1' : isSuperCompact ? '-mt-2' : '-mt-3';
  const infoGridPadding = isUltraCompact ? 'p-2 mb-1.5' : isSuperCompact ? 'p-2.5 mb-1.5' : isCompact ? 'p-2.5 mb-2' : 'p-3 mb-2';
  const infoGridGapY = isUltraCompact ? 'gap-y-1.5' : isSuperCompact ? 'gap-y-2' : isCompact ? 'gap-y-2.5' : 'gap-y-3';
  const infoGridFontSize = isUltraCompact ? 'text-[10.5px]' : isSuperCompact ? 'text-[10.5px]' : 'text-[11px]';
  const infoValueSize = isUltraCompact ? 'text-sm leading-tight' : isSuperCompact ? 'text-sm leading-tight' : 'text-base leading-tight';
  const titleMargin = isUltraCompact ? 'mb-1 text-xs' : isSuperCompact ? 'mb-1 text-sm' : isCompact ? 'mb-1.5 text-sm' : 'mb-2.5 text-sm';
  const footerMargin = isUltraCompact ? 'mt-auto pt-1.5 leading-snug' : isSuperCompact ? 'mt-auto pt-2' : 'mt-auto pt-2';
  const photoHeight = isUltraCompact ? 'w-24 h-28' : isSuperCompact ? 'w-24 h-28' : isCompact ? 'w-26 h-30' : 'w-28 h-32';
  const qrCodeSize = isUltraCompact ? 112 : isSuperCompact ? 128 : isCompact ? 140 : 160;

  return (
    <div className={`${containerPadding} flex flex-col ${isPreview ? 'w-[210mm] min-h-[297mm] shadow-2xl border border-gray-300' : 'print-only w-full max-w-[210mm]'} mx-auto bg-white text-black font-sans box-border relative`}>

      {/* Header */}
      <div className={`flex items-center justify-center relative ${headerSpacing}`}>
        {/* Logo - Left aligned, vertically centered */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2">
          <img src={logo} alt="Logo" className={`${logoSize} object-contain`} />
        </div>

        <div className={`text-center ${isUltraCompact ? 'px-16' : 'px-20'}`}>
          <h1 className={`${isUltraCompact ? 'text-2xl' : isSuperCompact ? 'text-2xl' : 'text-3xl'} font-black uppercase tracking-[0.2em] text-black`}>Sindhuja Finance</h1>
          <p className={`${isUltraCompact ? 'text-[9px]' : isSuperCompact ? 'text-[9px]' : 'text-[10px]'} font-bold text-gray-700 uppercase leading-relaxed max-w-[600px] mx-auto mt-0.5`}>
            NO-1/23,MAYILADUTHURAI ROAD, SENTHAMANGALAM,THIRUVARUR, 610001
          </p>
        </div>
      </div>

      {/* Member Info Grid */}
      <div className={`border-2 border-black bg-gray-50/30 rounded-sm ${infoGridPadding} ${infoGridMargin}`}>
        <div className={`flex justify-between items-start ${isUltraCompact ? 'gap-5' : 'gap-8'}`}>
          <div className={`flex-1 min-w-0 grid grid-cols-3 ${isUltraCompact ? 'gap-x-4' : 'gap-x-6'} ${infoGridGapY} ${infoGridFontSize}`}>
            <div className="border-b border-gray-100 pb-0.5 min-w-0">
              <span className="font-bold block text-gray-800 uppercase text-[9px]">Member Name</span>
              <span className={`font-black ${infoValueSize} block break-words`}>{member.member_name}</span>
            </div>
            <div className="border-b border-gray-100 pb-0.5">
              <span className="font-bold block text-gray-800 uppercase text-[9px]">Loan Amount</span>
              <span className={`font-black ${infoValueSize}`}>₹{Number(member.amount_sanctioned).toLocaleString()}</span>
            </div>
            <div className="border-b border-gray-100 pb-0.5 min-w-0">
              <span className="font-bold block text-gray-800 uppercase text-[9px]">Center Name</span>
              <span className="font-bold uppercase text-blue-800 block break-words leading-tight">{centerName || 'N/A'}</span>
            </div>

            <div className="border-b border-gray-100 pb-0.5">
              <span className="font-bold block text-gray-800 uppercase text-[9px]">Member Mobile</span>
              <span className="font-bold">{member.mobile_no || 'N/A'}</span>
            </div>
            <div className="border-b border-gray-100 pb-0.5">
              <span className="font-bold block text-gray-800 uppercase text-[9px]">Nominee Mobile</span>
              <span className="font-bold">{member.nominee_mobile || 'N/A'}</span>
            </div>
            <div className="border-b border-gray-100 pb-0.5">
              <span className="font-bold block text-gray-800 uppercase text-[9px]">Disbursement Date</span>
              <span className="font-bold">{member.credited_at ? new Date(member.credited_at).toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata' }) : 'N/A'}</span>
            </div>

            <div className="border-b border-gray-100 pb-0.5">
              <span className="font-bold block text-gray-800 uppercase text-[9px]">Collection Day</span>
              <span className="font-bold uppercase text-blue-600">{collectionDay}</span>
            </div>
            <div className="border-b border-gray-100 pb-0.5">
              <span className="font-bold block text-gray-800 uppercase text-[9px]">Collection Time</span>
              <div className={`${isUltraCompact ? 'w-26 h-5 mt-0.5' : 'w-28 h-6 mt-1'} border border-black rounded-sm bg-white`}></div>
            </div>
            <div className="border-b border-gray-100 pb-0.5">
              <span className="font-bold block text-gray-800 uppercase text-[9px]">Member ID</span>
              <span className={`font-black ${infoValueSize} text-red-600`}>{member.member_no || member.id}</span>
            </div>
          </div>

          {/* Photo Box & Signature */}
          <div className="flex flex-col items-center shrink-0">
            <div className={`${photoHeight} border-2 border-black flex items-center justify-center bg-white overflow-hidden shadow-inner`}>
              {member.member_photo_url ? (
                <img src={member.member_photo_url} alt="Member" className="w-full h-full object-cover" />
              ) : (
                <span className="text-[10px] text-gray-600 font-bold uppercase p-2 text-center leading-tight">Photo</span>
              )}
            </div>
            <div className={`${isUltraCompact ? 'mt-1.5' : 'mt-2'} flex flex-col items-center`}>
              <div className={`border-b border-black ${isUltraCompact ? 'w-24' : 'w-28'} mb-0.5`}></div>
              <p className="text-[8px] font-black uppercase tracking-tighter">Member Signature</p>
            </div>
          </div>
        </div>
      </div>

      <h3 className={`font-black text-black border-b-2 border-black inline-block self-start uppercase tracking-widest ${titleMargin}`}>Collection Schedule</h3>

      {/* Collection Table */}
      <table className={`w-full table-fixed border-collapse border-2 border-black ${tableFontSize}`}>
        <thead>
          {isSavingPlan ? (
            <tr className="bg-gray-50">
              <th className={`border-2 border-black text-center w-[5%] uppercase ${cellPadding}`}>No</th>
              <th className={`border-2 border-black text-left w-[12%] uppercase ${cellPadding}`}>Date</th>
              <th className={`border-2 border-black text-right w-[11%] uppercase font-black ${cellPadding}`}>Principal</th>
              <th className={`border-2 border-black text-right w-[11%] uppercase font-black ${cellPadding}`}>Interest</th>
              <th className={`border-2 border-black text-right w-[9%] uppercase font-black ${cellPadding}`}>EMI</th>
              <th className={`border-2 border-black text-right w-[10%] uppercase font-black text-emerald-800 ${cellPadding}`}>Saving</th>
              <th className={`border-2 border-black text-right w-[12%] uppercase font-black whitespace-nowrap ${cellPadding}`}>Total Due</th>
              <th className={`border-2 border-black text-center w-[12%] uppercase ${cellPadding}`}>Sign</th>
              <th className={`border-2 border-black text-center w-[18%] uppercase ${cellPadding}`}>Remark</th>
            </tr>
          ) : (
            <tr className="bg-gray-50">
              <th className={`border-2 border-black text-center w-[6%] uppercase ${cellPadding}`}>No</th>
              <th className={`border-2 border-black text-left w-[14%] uppercase ${cellPadding}`}>Date</th>
              <th className={`border-2 border-black text-right w-[13%] uppercase font-black ${cellPadding}`}>Principal</th>
              <th className={`border-2 border-black text-right w-[13%] uppercase font-black ${cellPadding}`}>Interest</th>
              <th className={`border-2 border-black text-right w-[14%] uppercase font-black whitespace-nowrap ${cellPadding}`}>Total EMI</th>
              <th className={`border-2 border-black text-center w-[16%] uppercase ${cellPadding}`}>Sign</th>
              <th className={`border-2 border-black text-center w-[24%] uppercase ${cellPadding}`}>Remark</th>
            </tr>
          )}
        </thead>
        <tbody>
          {rows.map((sch, index) => {
            const isSchedule = sch && sch.scheduled_date;

            if (isSavingPlan) {
              const savingAmt = isSchedule && sch.saving_amount !== undefined && sch.saving_amount !== null && Number(sch.saving_amount) > 0
                ? Number(sch.saving_amount)
                : savingPerWeek;
              const hasExplicitEmi = isSchedule && sch.emi_amount !== undefined && sch.emi_amount !== null && Number(sch.emi_amount) > 0;
              const emiAmt = hasExplicitEmi
                ? Number(sch.emi_amount)
                : (savingStandard.emi || 890);
              // When saving plan breakdown (EMI + Saving) is active, Total Due must always equal EMI + Saving
              const totalWeekly = hasExplicitEmi
                ? (emiAmt + savingAmt)
                : (isSchedule && sch.amount && Number(sch.amount) > 0 ? Number(sch.amount) : (emiAmt + savingAmt));
              const principal = isSchedule ? principalPerWeek : (isPreview ? principalPerWeek : null);
              const interest = (isSchedule || isPreview) && emiAmt ? Math.max(0, emiAmt - principalPerWeek) : null;

              return (
                <tr key={index} className={rowHeight}>
                  <td className={`border-2 border-black text-center font-black ${numberFontSize} ${cellPadding}`}>
                    {isSchedule ? (sch.week_number ?? index + 1) : index + 1}
                  </td>
                  <td className={`border-2 border-black font-mono font-bold ${cellPadding}`}>
                    {isSchedule ? formatDateGB(sch.scheduled_date) : ''}
                  </td>
                  <td className={`border-2 border-black text-right font-bold text-black ${cellPadding}`}>
                    {principal ? `₹${principal.toLocaleString()}` : ''}
                  </td>
                  <td className={`border-2 border-black text-right font-bold text-black ${cellPadding}`}>
                    {interest !== null ? (interest > 0 ? `₹${interest.toLocaleString()}` : '—') : ''}
                  </td>
                  <td className={`border-2 border-black text-right font-bold text-black ${cellPadding}`}>
                    {emiAmt ? `₹${emiAmt.toLocaleString()}` : ''}
                  </td>
                  <td className={`border-2 border-black text-right font-black text-emerald-700 ${cellPadding}`}>
                    {savingAmt ? `₹${savingAmt.toLocaleString()}` : ''}
                  </td>
                  <td className={`border-2 border-black text-right font-black ${emiFontSize} ${cellPadding}`}>
                    {totalWeekly ? `₹${totalWeekly.toLocaleString()}` : ''}
                  </td>
                  <td className={`border-2 border-black ${cellPadding}`}></td>
                  <td className={`border-2 border-black ${cellPadding}`}></td>
                </tr>
              );
            }

            // Step 1: EMI = directly from database
            const emiAmount = isSchedule && sch.amount ? Number(sch.amount) : null;

            // Step 2: Principal = Loan Amount ÷ Total Weeks (same every week)
            const principal = emiAmount ? principalPerWeek : null;

            // Step 3: Interest = EMI − Principal
            const interest = emiAmount ? (emiAmount - principalPerWeek) : null;

            return (
              <tr key={index} className={rowHeight}>
                <td className={`border-2 border-black text-center font-black ${numberFontSize} ${cellPadding}`}>
                  {isSchedule ? (sch.week_number ?? index + 1) : index + 1}
                </td>
                <td className={`border-2 border-black font-mono font-bold ${cellPadding}`}>
                  {isSchedule ? formatDateGB(sch.scheduled_date) : ''}
                </td>
                <td className={`border-2 border-black text-right font-bold text-black ${cellPadding}`}>
                  {principal ? `₹${principal.toLocaleString()}` : ''}
                </td>
                <td className={`border-2 border-black text-right font-bold text-black ${cellPadding}`}>
                  {interest !== null ? (interest > 0 ? `₹${interest.toLocaleString()}` : '—') : ''}
                </td>
                <td className={`border-2 border-black text-right font-black ${emiFontSize} ${cellPadding}`}>
                  {emiAmount ? `₹${emiAmount.toLocaleString()}` : ''}
                </td>
                <td className={`border-2 border-black ${cellPadding}`}></td>
                <td className={`border-2 border-black ${cellPadding}`}></td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Footer / Terms */}
      <div className={`flex justify-between items-end gap-4 ${isUltraCompact ? 'text-[8px]' : 'text-[8.5px]'} ${footerMargin}`}>
        <div className="flex-1">
          <p className="font-black uppercase mb-0.5">General Instructions:</p>
          <ul className={`list-disc ml-4 ${isUltraCompact ? 'space-y-0.5 leading-snug' : 'space-y-0.5'}`}>
            <li>உறுப்பினர்கள் ஒவ்வொரு கட்டணத்திற்கும் இந்த பாஸ்புக்கில் பணியாளர்களிடம் கையொப்பம் பெற வேண்டும்.</li>
            <li>இந்த புத்தகத்தில் பதிவு செய்யாமல் செய்யப்பட்ட கட்டணங்களுக்கு Sindhuja Finance பொறுப்பாக இருக்காது.</li>
            <li>இந்த பாஸ்புக்கை எதிர்கால பயன்பாட்டிற்காக பாதுகாப்பாக வைத்திருக்கவும்.</li>
            <li>கடன் வாங்கியவர் மட்டுமே கடன் தொகையை பயன்படுத்த வேண்டும்</li>
            <li>எந்த சூழ்நிலையிலும் யாருக்கும் லஞ்சமோ, அன்பளிப்போ வழங்குதல் கூடாது</li>
            {isSavingPlan && (
              <li className="font-bold text-emerald-950">சேமிப்பு தொகை (Savings ₹{savingPerWeek}/wk) கடன் காலம் முடிந்தவுடன் உரிய விதிகளின்படி திரும்ப வழங்கப்படும்.</li>
            )}
          </ul>
        </div>

        {/* QR Code - Positioned between Instructions and Signature */}
        <div className="flex flex-col items-center shrink-0 mx-2">
          <div className="border-2 border-black p-1 bg-white shadow-sm">
            <QRCodeSVG
              value={`${BASE_URL}/verify/${encodeURIComponent(member.member_no || member.id)}`}
              size={qrCodeSize}
              level="L"
              includeMargin={true}
            />
          </div>
          <p className="text-[7px] font-black mt-0.5 uppercase">Scan for Details</p>
        </div>

        <div className={`flex-1 min-w-0 text-right flex flex-col justify-end ${isUltraCompact ? 'pt-2' : 'pt-4'} relative`}>
          <p className={`font-black italic ${isUltraCompact ? 'mb-1.5' : 'mb-2'}`}>Verified & Authorized by</p>
          <div className="flex justify-end items-center relative">
            {/* Company Seal - Positioned behind */}
            <div className="absolute right-4 bottom-0 opacity-20 pointer-events-none">
              <div className={`${isUltraCompact ? 'w-20 h-20 text-[9px] p-3' : 'w-24 h-24 text-[10px] p-4'} border-4 border-double border-gray-400 rounded-full flex items-center justify-center text-gray-600 font-bold uppercase text-center transform -rotate-12`}>
                Company Seal
              </div>
            </div>

            <div className="flex flex-col items-end z-10">
              <div className={`border-b border-black ${isUltraCompact ? 'w-44' : 'w-48'} mb-1`}></div>
              <p className={`${isUltraCompact ? 'text-[9px]' : 'text-[10px]'} font-black uppercase tracking-wider`}>Sindhuja Finance Management</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
