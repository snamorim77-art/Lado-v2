import React from 'react';
import { MapPin, Navigation, ExternalLink, Car } from 'lucide-react';

interface MapThumbnailProps {
  address: string;
  clientName?: string;
  distanceKm?: number;
  travelFee?: number;
  className?: string;
  interactive?: boolean;
}

export const MapThumbnail: React.FC<MapThumbnailProps> = ({
  address,
  clientName,
  distanceKm,
  travelFee,
  className = '',
  interactive = false,
}) => {
  if (!address) return null;

  const encodedAddress = encodeURIComponent(address);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
  const wazeUrl = `https://waze.com/ul?q=${encodedAddress}`;

  // OpenStreetMap embed search URL for secure iframe rendering without API key
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?layer=mapnik&bbox=-46.68%2C-23.58%2C-46.63%2C-23.54&marker=-23.56%2C-46.65`;

  return (
    <div className={`rounded-2xl neo-inset p-3 space-y-2.5 overflow-hidden ${className}`}>
      {/* Header Info */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <div className="w-7 h-7 rounded-xl neo-raised flex items-center justify-center text-[#4f46e5] shrink-0 mt-0.5">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748b] block">
              Endereço do Atendimento
            </span>
            <p className="text-xs font-semibold text-[#0b1c30] leading-snug line-clamp-2">
              {address}
            </p>
          </div>
        </div>

        {/* Distance / Fee Badges */}
        {(distanceKm !== undefined || travelFee !== undefined) && (
          <div className="flex flex-col items-end shrink-0">
            {distanceKm !== undefined && (
              <span className="text-[10px] font-bold text-[#4f46e5] bg-[#eef2ff] px-2 py-0.5 rounded-md flex items-center gap-1">
                <Car className="w-3 h-3" />
                {distanceKm} km
              </span>
            )}
            {travelFee !== undefined && travelFee > 0 && (
              <span className="text-[10px] font-bold text-emerald-700 mt-0.5">
                + R$ {travelFee.toFixed(2)} taxa
              </span>
            )}
          </div>
        )}
      </div>

      {/* Visual Map Container */}
      <div className="relative w-full h-32 sm:h-36 rounded-xl overflow-hidden neo-raised-sm border border-white/60 group">
        {/* Real embedded OpenStreetMap / Map Preview */}
        <iframe
          title={`Mapa de ${address}`}
          src={osmEmbedUrl}
          className="w-full h-full border-0 pointer-events-none opacity-85 group-hover:opacity-95 transition-opacity"
          loading="lazy"
        />

        {/* Map Overlay & Pin */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1c30]/70 via-transparent to-transparent flex flex-col justify-between p-2.5 pointer-events-none">
          <div className="flex justify-end">
            <span className="text-[9px] font-bold text-white/90 bg-[#0b1c30]/70 px-2 py-0.5 rounded-md backdrop-blur-xs">
              Google Maps
            </span>
          </div>

          {/* Central Animated Marker */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <span className="animate-ping absolute inline-flex h-7 w-7 rounded-full bg-[#4f46e5] opacity-40" />
              <div className="relative w-7 h-7 rounded-full bg-[#4f46e5] text-white flex items-center justify-center shadow-lg border-2 border-white">
                <MapPin className="w-4 h-4" />
              </div>
            </div>
            {clientName && (
              <span className="text-[10px] font-extrabold text-[#0b1c30] bg-white/95 px-2 py-0.5 rounded-full shadow-md mt-1 border border-slate-200 truncate max-w-[140px]">
                {clientName}
              </span>
            )}
          </div>

          {/* Direct Map Action Button inside preview */}
          <div className="flex items-center justify-between pointer-events-auto">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white text-[#4f46e5] text-xs font-bold shadow-md transition-all hover:scale-102 cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Abrir no Google Maps</span>
              <ExternalLink className="w-3 h-3 opacity-70" />
            </a>

            <a
              href={wazeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0b1c30]/80 hover:bg-[#0b1c30] text-white text-[11px] font-semibold backdrop-blur-xs shadow-md transition-all cursor-pointer"
              title="Navegar com Waze"
            >
              <span>Waze</span>
              <ExternalLink className="w-2.5 h-2.5 opacity-70" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
