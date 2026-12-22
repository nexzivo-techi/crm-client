import React from 'react';
import { Outlet } from 'react-router-dom';
import logo from '../assets/logo.png';

export default function AuthLayout() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[radial-gradient(ellipse_at_top_left,#0E2A5C_0%,#071426_48%,#040B18_100%)] flex items-center">
      {/* Diagonal electric blue geometric accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rotate-45 bg-gradient-to-br from-[#2864EB]/35 to-transparent blur-[2px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 right-[12%] h-[420px] w-36 rotate-[35deg] bg-gradient-to-b from-[#2864EB]/25 via-[#00A6F0]/10 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-12 h-80 w-80 rotate-45 bg-gradient-to-tl from-[#2864EB]/45 via-[#00A6F0]/20 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/4 h-[340px] w-[520px] rounded-full bg-[#2864EB]/20 blur-[120px]"
      />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 lg:px-12 py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* LEFT SECTION: Branding & Headline */}
        <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
          <div>
            <img
              src={logo}
              alt="NEXZIVO - Build What's Next."
              className="h-28 sm:h-32 w-auto object-contain object-left"
            />
          </div>

          <div className="space-y-2.5 max-w-xl">
            <h1 className="text-2xl sm:text-[26px] lg:text-[28px] font-normal tracking-tight leading-snug text-white">
              Enterprise CRM &amp;
              <span className="block font-bold text-[#00A6F0] mt-0.5">
                Business Management Platform
              </span>
            </h1>
            <p className="text-xs sm:text-[13px] text-slate-300 leading-relaxed max-w-md">
              One unified platform for sales pipelines, client operations, finance, and recurring digital assets.
            </p>
          </div>
        </div>

        {/* RIGHT SECTION: Floating White Login Card */}
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <div className="w-full max-w-[430px]">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
