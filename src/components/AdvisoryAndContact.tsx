import React, { useEffect, useState } from 'react';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { DUBAI_RESIDENCES } from '../data/properties';

interface AdvisoryAndContactProps {
  preselectedProperty: string;
}

export const AdvisoryAndContact: React.FC<AdvisoryAndContactProps> = ({
  preselectedProperty,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [residence, setResidence] = useState(
    preselectedProperty || DUBAI_RESIDENCES[0].title
  );
  const [horizon, setHorizon] = useState<'Immediate Acquisition' | 'Portfolio Yield' | 'Off-Plan Allocation'>('Immediate Acquisition');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedProperty) {
      setResidence(preselectedProperty);
      setSubmitted(false);
    }
  }, [preselectedProperty]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please provide a valid phone or WhatsApp number.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <>
      {/* 03. Private Advisory & Quantitative Proof */}
      <section
        id="advisory"
        className="relative z-10 py-16 sm:py-24 px-4 sm:px-8 max-w-[1280px] mx-auto"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Portrait Column */}
          <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-[#D4AF37]/25 bg-[#05120D] flex flex-col">
            <div className="relative aspect-[3/4] lg:aspect-auto lg:flex-1 min-h-[360px]">
              <img
                src="/src/assets/images/lead_advisor_portrait_1796585972616.jpg"
                alt="Amira Al-Mansoor, Managing Partner at Skyline Real Estate"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full lg:h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05120D] via-transparent to-transparent" />
              <div className="absolute bottom-5 left-6 right-6">
                <div className="font-display text-2xl font-semibold text-[#F5E1A4]">
                  Amira Al-Mansoor
                </div>
                <div className="text-xs text-[#CBD5E1] mt-0.5">
                  Managing Partner · RERA Certified Senior Advisor
                </div>
              </div>
            </div>
          </div>

          {/* Editorial Thesis + Adjacent Proof Metrics */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8 py-2">
            <div className="space-y-4">
              <p className="text-xs font-mono-data tracking-[0.22em] uppercase text-[#10B981]">
                03. Sovereign &amp; Private Office Advisory
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F6F4] tracking-tight text-balance">
                Discreet Brokerage Built on <span className="text-gold-metallic">Architectural Provenance</span>
              </h2>
              <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed max-w-2xl">
                Skyline Real Estate represents ultra-high-net-worth families, institutional mandates, and international buyers seeking off-market penthouses, beachfront villas, and trophy floors across Dubai&apos;s premier districts.
              </p>
              <p className="text-sm text-[#94A3B8] leading-relaxed max-w-2xl">
                From confidential title due diligence and Golden Visa structuring to bespoke post-handover asset management, our principals oversee every acquisition personally from initial viewing to key handover.
              </p>
            </div>

            {/* Adjacent Claim-to-Proof Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 border-t border-[#D4AF37]/20">
              <div className="p-5 rounded-xl bg-[#05120D] border border-[#10B981]/20">
                <div className="font-mono-data text-2xl sm:text-3xl font-medium text-[#F5E1A4]">
                  AED 4.8B+
                </div>
                <div className="text-xs text-[#94A3B8] mt-1.5 leading-snug">
                  Closed residential volume across Downtown &amp; Palm Jumeirah since 2019
                </div>
              </div>

              <div className="p-5 rounded-xl bg-[#05120D] border border-[#10B981]/20">
                <div className="font-mono-data text-2xl sm:text-3xl font-medium text-[#6EE7B7]">
                  14 Days
                </div>
                <div className="text-xs text-[#94A3B8] mt-1.5 leading-snug">
                  Median turnaround from private viewing to verified DLD transfer
                </div>
              </div>

              <div className="p-5 rounded-xl bg-[#05120D] border border-[#10B981]/20">
                <div className="font-mono-data text-2xl sm:text-3xl font-medium text-[#F5E1A4]">
                  340+
                </div>
                <div className="text-xs text-[#94A3B8] mt-1.5 leading-snug">
                  Cross-border acquisitions completed with 98.4% repeat family mandates
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04. Private Viewing & Consultation Form */}
      <section
        id="contact"
        className="relative z-10 py-16 sm:py-24 px-4 sm:px-8 max-w-[1280px] mx-auto"
      >
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#05120D] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-mono-data tracking-[0.22em] uppercase text-[#D4AF37]">
              04. Private Concierge Desk
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F4F6F4] tracking-tight text-balance">
              Arrange a Private Residence Viewing
            </h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              Request floorplans, yield projections, or chauffeur-assisted private tours across Downtown Dubai, Palm Jumeirah, and Dubai Marina.
            </p>

            <div className="pt-4 space-y-2.5 text-xs text-[#CBD5E1] font-mono-data border-t border-[#D4AF37]/15">
              <div>Office · Boulevard Plaza Tower 1, Level 29, Downtown Dubai</div>
              <div>Desk · +971 4 550 8820 · private@skyline-dubai.example</div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="h-full flex flex-col justify-center items-start gap-4 p-6 sm:p-8 rounded-xl bg-[#030C09] border border-[#10B981]/40">
                <CheckCircle2 className="w-9 h-9 text-[#10B981]" />
                <div className="space-y-1.5">
                  <h3 className="font-display text-2xl font-semibold text-[#F5E1A4]">
                    Private Viewing Request Confirmed
                  </h3>
                  <p className="text-sm text-[#CBD5E1] leading-relaxed">
                    Thank you, {name}. Our senior desk will reach out within 2 hours regarding{' '}
                    <span className="text-[#F5E1A4] font-medium">{residence}</span> ({horizon}).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName('');
                    setEmail('');
                    setPhone('');
                  }}
                  className="px-4 py-2 rounded-lg border border-[#D4AF37]/35 text-xs font-medium text-[#F5E1A4] hover:bg-[#081F16] cursor-pointer"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#CBD5E1]">Full Name</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Tariq Al-Hashimi"
                      className="w-full px-4 py-2.5 rounded-lg bg-[#020806] border border-[#10B981]/30 focus:border-[#D4AF37] focus:outline-none text-sm text-[#F4F6F4] placeholder:text-[#475569]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#CBD5E1]">Email Address</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tariq@familyoffice.ae"
                      className="w-full px-4 py-2.5 rounded-lg bg-[#020806] border border-[#10B981]/30 focus:border-[#D4AF37] focus:outline-none text-sm text-[#F4F6F4] placeholder:text-[#475569]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#CBD5E1]">Phone or WhatsApp</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+971 50 000 0000"
                      className="w-full px-4 py-2.5 rounded-lg bg-[#020806] border border-[#10B981]/30 focus:border-[#D4AF37] focus:outline-none text-sm text-[#F4F6F4] placeholder:text-[#475569]"
                    />
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#CBD5E1]">Residence of Interest</span>
                    <select
                      value={residence}
                      onChange={(e) => setResidence(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-lg bg-[#020806] border border-[#10B981]/30 focus:border-[#D4AF37] focus:outline-none text-sm text-[#F4F6F4]"
                    >
                      {DUBAI_RESIDENCES.map((item) => (
                        <option key={item.id} value={item.title}>
                          {item.title}
                        </option>
                      ))}
                      <option value="Custom Off-Market Mandate">Custom Off-Market Mandate</option>
                    </select>
                  </label>
                </div>

                <div className="space-y-1.5">
                  <span className="text-xs font-medium text-[#CBD5E1]">Mandate Objective</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(
                      ['Immediate Acquisition', 'Portfolio Yield', 'Off-Plan Allocation'] as const
                    ).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setHorizon(option)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap truncate ${
                          horizon === option
                            ? 'bg-[#10B981]/20 border-[#D4AF37]/60 text-[#F5E1A4]'
                            : 'bg-[#020806] border-[#10B981]/20 text-[#94A3B8] hover:text-[#F4F6F4]'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-xs text-[#FCA5A5] font-medium">
                    {error}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#D4AF37] hover:bg-[#E8C85E] text-[#020806] font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <span>Request Private Dossier</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};
