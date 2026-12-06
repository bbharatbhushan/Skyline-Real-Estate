import React, { useState } from 'react';
import { ArrowUpRight, BedDouble, Maximize2, X, Check } from 'lucide-react';
import {
  DUBAI_RESIDENCES,
  PropertyCategory,
  ResidenceProperty,
  formatAEDShort,
  formatINRCrore,
} from '../data/properties';

interface PropertyShowcase3DProps {
  onBookViewing: (propertyTitle: string) => void;
}

type FilterOption = 'All' | PropertyCategory;
type CurrencyLead = 'AED' | 'INR';

interface TiltCardProps {
  property: ResidenceProperty;
  currencyLead: CurrencyLead;
  onSelect: (p: ResidenceProperty) => void;
}

const TiltPropertyCard: React.FC<TiltCardProps> = ({ property, currencyLead, onSelect }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 10;
    const rx = (0.5 - py) * 8;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, hovered: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
  };

  const aedShort = formatAEDShort(property.priceAED);
  const inrShort = formatINRCrore(property.priceINR);
  const primaryPrice = currencyLead === 'AED' ? aedShort : inrShort;
  const secondaryPrice = currencyLead === 'AED' ? inrShort : aedShort;

  return (
    <div className="perspective-3d">
      <article
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={() => onSelect(property)}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateZ(${
            tilt.hovered ? '10px' : '0px'
          })`,
          transition: tilt.hovered
            ? 'transform 120ms ease-out'
            : 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="group relative rounded-2xl overflow-hidden bg-[#06120D] border border-[#D4AF37]/20 hover:border-[#D4AF37]/60 cursor-pointer will-change-transform flex flex-col h-full"
      >
        {/* Dynamic Cursor Emerald-Gold Specular Reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
          style={{
            opacity: tilt.hovered ? 0.32 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(245, 225, 164, 0.38), rgba(16, 185, 129, 0.14) 45%, transparent 75%)`,
          }}
        />

        {/* Residence Media */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#030A07]">
          <img
            src={property.image}
            alt={property.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06120D] via-transparent to-transparent" />
        </div>

        {/* Clean Typographic Metadata (Zero Pills) */}
        <div className="p-6 sm:p-7 flex flex-col flex-1 justify-between gap-5 relative z-20">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6EE7B7]">
              <span>{property.district}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#D4AF37]">{property.category}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#94A3B8]">{property.completionStatus}</span>
            </div>

            <h3 className="font-display text-2xl sm:text-[26px] font-semibold text-[#F4F6F4] tracking-tight leading-snug group-hover:text-[#F5E1A4] transition-colors">
              {property.title}
            </h3>

            <p className="text-sm text-[#94A3B8] leading-relaxed line-clamp-2">
              {property.headline}
            </p>
          </div>

          {/* Footer Specs + Tabular Price */}
          <div className="pt-4 border-t border-[#D4AF37]/15 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-xs text-[#CBD5E1] font-mono-data">
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="w-3.5 h-3.5 text-[#10B981]" />
                {property.bedrooms} Bed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Maximize2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                {property.areaSqFt.toLocaleString()} sq ft
              </span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 text-right">
              <div>
                <div className="font-mono-data text-base font-medium text-[#F5E1A4] leading-tight">
                  {primaryPrice}
                </div>
                <div className="font-mono-data text-xs text-[#6EE7B7] leading-tight mt-0.5">
                  {secondaryPrice}
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#D4AF37] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </div>
      </article>
    </div>
  );
};

export const PropertyShowcase3D: React.FC<PropertyShowcase3DProps> = ({ onBookViewing }) => {
  const [filter, setFilter] = useState<FilterOption>('All');
  const [currencyLead, setCurrencyLead] = useState<CurrencyLead>('AED');
  const [selectedProperty, setSelectedProperty] = useState<ResidenceProperty | null>(null);

  const filterTabs: FilterOption[] = ['All', 'Penthouse', 'Beachfront Villa', 'Waterfront'];

  const visibleProperties =
    filter === 'All'
      ? DUBAI_RESIDENCES
      : DUBAI_RESIDENCES.filter((item) => item.category === filter);

  return (
    <section id="residences" className="relative z-10 py-20 sm:py-28 px-4 sm:px-8 max-w-[1280px] mx-auto">
      {/* Section Header + Interactive Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs font-mono-data tracking-[0.22em] uppercase text-[#10B981]">
            01. Curated Trophy Portfolio
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-semibold text-[#F4F6F4] tracking-tight text-balance">
            Architectural Residences of <span className="text-gold-metallic">Dubai</span>
          </h2>
          <p className="text-sm sm:text-base text-[#94A3B8] leading-relaxed max-w-xl">
            Every mandate is privately vetted for structural provenance, unobstructed skyline sightlines, and long-term capital resilience.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Category Segmented Filter */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#05120D] border border-[#10B981]/25 overflow-x-auto">
            {filterTabs.map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#10B981]/20 text-[#F5E1A4] border border-[#D4AF37]/40'
                      : 'text-[#94A3B8] hover:text-[#F4F6F4] border border-transparent'
                  }`}
                >
                  {tab === 'All' ? 'All Residences' : tab}
                </button>
              );
            })}
          </div>

          {/* Primary Currency Order Toggle (Both AED & INR always shown) */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#05120D] border border-[#D4AF37]/25">
            {(['AED', 'INR'] as const).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => setCurrencyLead(unit)}
                className={`px-3 py-1.5 rounded-md text-xs font-mono-data transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  currencyLead === unit
                    ? 'bg-[#D4AF37] text-[#020806] font-semibold'
                    : 'text-[#94A3B8] hover:text-[#F4F6F4]'
                }`}
              >
                {unit}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3D Interactive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-7 sm:gap-8">
        {visibleProperties.map((property) => (
          <TiltPropertyCard
            key={property.id}
            property={property}
            currencyLead={currencyLead}
            onSelect={setSelectedProperty}
          />
        ))}
      </div>

      {/* Residence Dossier Modal */}
      {selectedProperty && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dossier-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#020806]/85"
          onClick={() => setSelectedProperty(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-2xl bg-[#05120D] border border-[#D4AF37]/40 overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.8)] max-h-[90vh] overflow-y-auto"
          >
            <div className="relative aspect-[16/9] w-full bg-[#020806]">
              <img
                src={selectedProperty.image}
                alt={selectedProperty.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#05120D] via-transparent to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                aria-label="Close property dossier"
                className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-[#020806]/90 border border-[#D4AF37]/40 text-[#F5E1A4] flex items-center justify-center hover:bg-[#0B231A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-[#6EE7B7]">
                    <span>{selectedProperty.district}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#D4AF37]">{selectedProperty.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#94A3B8]">{selectedProperty.completionStatus}</span>
                  </div>
                  <h3
                    id="dossier-title"
                    className="font-display text-3xl font-semibold text-[#F4F6F4]"
                  >
                    {selectedProperty.title}
                  </h3>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <div className="font-mono-data text-2xl font-medium text-[#F5E1A4]">
                    AED {selectedProperty.priceAED.toLocaleString()}
                  </div>
                  <div className="font-mono-data text-sm text-[#6EE7B7] mt-0.5">
                    ₹{selectedProperty.priceINR.toLocaleString('en-IN')} ({formatINRCrore(selectedProperty.priceINR)})
                  </div>
                  <div className="font-mono-data text-xs text-[#94A3B8] mt-1">
                    {selectedProperty.projectedYield}
                  </div>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                {selectedProperty.description}
              </p>

              {/* Key Specifications Row */}
              <div className="grid grid-cols-3 gap-4 py-4 border-y border-[#D4AF37]/15 font-mono-data">
                <div>
                  <div className="text-xs text-[#94A3B8]">Interior Area</div>
                  <div className="text-base text-[#F4F6F4] mt-1">
                    {selectedProperty.areaSqFt.toLocaleString()} sq ft
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#94A3B8]">Configuration</div>
                  <div className="text-base text-[#F4F6F4] mt-1">
                    {selectedProperty.bedrooms} Bed / {selectedProperty.bathrooms} Bath
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#94A3B8]">Handover</div>
                  <div className="text-base text-[#F5E1A4] mt-1">
                    {selectedProperty.completionStatus}
                  </div>
                </div>
              </div>

              {/* Architectural Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedProperty.highlights.map((hl) => (
                  <div key={hl} className="flex items-center gap-2.5 text-sm text-[#CBD5E1]">
                    <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProperty(null)}
                  className="px-4 py-2.5 rounded-lg border border-[#10B981]/30 text-sm text-[#CBD5E1] hover:text-[#F4F6F4] cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedProperty.title;
                    setSelectedProperty(null);
                    onBookViewing(title);
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#D4AF37] hover:bg-[#E8C85E] text-[#020806] font-semibold text-sm transition-colors cursor-pointer"
                >
                  Schedule Private Viewing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
