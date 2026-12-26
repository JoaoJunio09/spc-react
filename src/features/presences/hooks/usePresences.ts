import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { getCurrentLiturgicalYear, type LiturgicalYear } from '../../../data/liturgicalCalendar/liturgicalYear';
import useDebounce from '../../../hooks/useDebounce';
import useMassService from '../../../hooks/useMassService';
import usePresenceService from '../../../hooks/usePresenceService';

function usePresences() {
  const [selectedYear, setSelectedYear] = useState<LiturgicalYear>(getCurrentLiturgicalYear);
  const [liturgicalCalendarId, setLiturgicalCalendarId] = useState<number | null>(null);
  const [fullName, setFullName] = useState('');
  const [massId, setMassId] = useState<number | null>(null);
  const massService = useMassService();
  const presenceService = usePresenceService();
  const debouncedName = useDebounce(fullName, 2000);

  const queryMasses = useQuery({
    queryKey: ['masses', 'liturgicalCalendar', liturgicalCalendarId],
    queryFn: () => massService.getAll({ liturgicalCalendarId: liturgicalCalendarId! }),
    enabled: liturgicalCalendarId !== null,
  });

  const queryPresences = useQuery({
    queryKey: ['presences', 'liturgicalCalendar', liturgicalCalendarId, massId, debouncedName],
    queryFn: ({ signal }) => presenceService.getAll({
      liturgicalCalendarId: liturgicalCalendarId!,
      massId: massId ?? undefined,
      fullName: debouncedName || undefined,
      signal,
    }),
    enabled: liturgicalCalendarId !== null,
    staleTime: 1000 * 60 * 5,
  });

  function selectYear(year: LiturgicalYear) {
    setSelectedYear(year);
    setLiturgicalCalendarId(null);
    setMassId(null);
  }

  function selectCalendar(id: number | null) {
    setLiturgicalCalendarId(id);
    setMassId(null);
  }

  return {
    masses: queryMasses.data ?? [],
    presences: queryPresences.data ?? [],
    loadingMasses: queryMasses.isLoading,
    errorMasses: queryMasses.isError,
    loadingPresences: queryPresences.isLoading,
    errorPresences: queryPresences.isError,
    selectedYear,
    liturgicalCalendarId,
    selectYear,
    selectCalendar,
    filterByFullName: setFullName,
    filterByMass: setMassId,
  };
}

export default usePresences;
