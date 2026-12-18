import React, { useState, useCallback } from 'react';
import { APIProvider, Map as GoogleMap, AdvancedMarker, Pin, InfoWindow, useAdvancedMarkerRef } from '@vis.gl/react-google-maps';
import { MapPin, ShieldCheck, ArrowUpRight } from 'lucide-react';
import type { AgriProject, Language } from '../types';
import { tField } from '../utils/i18n';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

type MarkerAnchor = NonNullable<ReturnType<typeof useAdvancedMarkerRef>[1]>;

function ProjectMarker({
  project,
  isSelected,
  onSelect,
}: {
  project: AgriProject;
  isSelected: boolean;
  onSelect: (project: AgriProject, marker: MarkerAnchor) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <AdvancedMarker
      ref={markerRef}
      position={{ lat: project.lat, lng: project.lng }}
      zIndex={isSelected ? 1000 : 10}
      onClick={() => {
        if (marker) {
          onSelect(project, marker);
        }
      }}
    >
      <Pin
        background={isSelected ? '#F2C94C' : project.auditStatus === 'audited' ? '#688B44' : '#0D2537'}
        borderColor="#0D2537"
        glyphColor={isSelected ? '#0D2537' : '#F8F7F2'}
      />
    </AdvancedMarker>
  );
}

export function InvestmentMap({
  projects,
  lang,
  onBookMeeting,
  selectedProjectId,
  onSelectProjectId,
}: {
  projects: AgriProject[];
  lang: Language;
  onBookMeeting: (projectTitle: string, location: string) => void;
  selectedProjectId: string | null;
  onSelectProjectId: (id: string | null) => void;
}) {
  const [anchorMarker, setAnchorMarker] = useState<MarkerAnchor | null>(null);
  const activeProject = projects.find((p) => p.id === selectedProjectId) ?? null;

  const handleMarkerSelect = useCallback(
    (project: AgriProject, marker: MarkerAnchor) => {
      onSelectProjectId(project.id);
      setAnchorMarker(marker);
    },
    [onSelectProjectId]
  );

  if (!MAPS_API_KEY) {
    return (
      <div className="h-[460px] w-full rounded-xl border border-[#C49A6C]/35 bg-[#0D2537]/5 flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-8 h-8 text-[#688B44] mb-3" />
        <p className="text-sm font-medium text-[#0D2537]">
          {lang === 'fr'
            ? 'Carte Google Maps prête (Biougra & Chtouka-Aït Baha · 30.2144, -9.3708)'
            : 'Google Maps ready (Biougra & Chtouka-Ait Baha · 30.2144, -9.3708)'}
        </p>
        <p className="text-xs text-[#0D2537]/65 mt-1 max-w-md">
          {lang === 'fr'
            ? 'Configurez VITE_GOOGLE_MAPS_API_KEY pour afficher les tuiles interactives.'
            : 'Configure VITE_GOOGLE_MAPS_API_KEY to render interactive tiles.'}
        </p>
      </div>
    );
  }

  return (
    <div className="h-[460px] w-full rounded-xl overflow-hidden border border-[#C49A6C]/35 bg-white">
      <APIProvider apiKey={MAPS_API_KEY} language={lang} region="MA">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={{ lat: 30.2144, lng: -9.3708 }}
          defaultZoom={10}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {projects.map((proj) => (
            <ProjectMarker
              key={proj.id}
              project={proj}
              isSelected={proj.id === selectedProjectId}
              onSelect={handleMarkerSelect}
            />
          ))}

          {activeProject && anchorMarker && (
            <InfoWindow anchor={anchorMarker} onCloseClick={() => onSelectProjectId(null)}>
              <div className="max-w-[260px] p-1 text-[#0D2537]">
                <div className="text-[11px] font-medium text-[#688B44] mb-1">
                  {activeProject.location} · {activeProject.hectares}
                </div>
                <h4 className="text-sm font-semibold leading-snug mb-1.5">
                  {tField(lang, activeProject.titleFr, activeProject.titleEn)}
                </h4>
                <div className="text-xs text-[#0D2537]/75 mb-2 tabular-nums">
                  {lang === 'fr' ? 'Ticket min :' : 'Min ticket:'}{' '}
                  <strong>{activeProject.minBudgetMad.toLocaleString('fr-FR')} MAD</strong> · ROI{' '}
                  <strong>{activeProject.projectedRoi}</strong>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-neutral-200">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#688B44]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {activeProject.auditStatus === 'audited'
                      ? lang === 'fr'
                        ? 'Audité'
                        : 'Audited'
                      : lang === 'fr'
                        ? 'En revue'
                        : 'In review'}
                  </span>
                  <button
                    onClick={() =>
                      onBookMeeting(
                        tField(lang, activeProject.titleFr, activeProject.titleEn),
                        activeProject.location
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D2537] hover:text-[#688B44]"
                  >
                    {lang === 'fr' ? 'Planifier RDV' : 'Book Meeting'}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
