import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { CatechumenResponse } from '../../../data/catechumen/CatechumenResponse';
import { getCurrentLiturgicalYear, type LiturgicalYear } from '../../../data/liturgicalCalendar/liturgicalYear';
import type { MassResponse } from '../../../data/mass/MassResponse';
import type { PresenceResponse } from '../../../data/presence/PresenceResponse';
import useCatechumenService from '../../../hooks/useCatechumenService';
import useMassService from '../../../hooks/useMassService';
import usePresenceService from '../../../hooks/usePresenceService';
import { getErrorMessage } from '../../../utils/getMessageError';

export interface History {
  catechumen: CatechumenResponse | null;
  mass: MassResponse;
  presence: PresenceResponse | null;
  status: 'present' | 'absent';
}

type AttendanceFilter = 'all' | 'presents' | 'absents';

function useInvidualPresence() {
  const [activeFilter, setActiveFilter] = useState<AttendanceFilter>('all');
  const [selectedYear, setSelectedYear] = useState<LiturgicalYear>(getCurrentLiturgicalYear);
  const [descending, setDescending] = useState(true);
  const { catechumenId } = useParams();
  const id = Number(catechumenId);
  const now = useMemo(() => {
    const date = new Date();
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
  }, []);

  const catechumenService = useCatechumenService();
  const presenceService = usePresenceService();
  const massService = useMassService();

  const queryCatechumen = useQuery({
    queryKey: ['catechumen', id],
    queryFn: () => catechumenService.getById(id),
    enabled: Number.isSafeInteger(id) && id > 0,
  });
  const queryPresences = useQuery({
    queryKey: ['presences', 'catechumen', id],
    queryFn: () => presenceService.getAll({ catechumenId: id }),
    enabled: Number.isSafeInteger(id) && id > 0,
  });
  const queryMasses = useQuery({
    queryKey: ['masses', 'history', selectedYear, now],
    queryFn: () => massService.getAll({ yearLiturgicalCalendar: selectedYear, occurredUntil: now }),
  });

  const history = useMemo<History[]>(() => {
    const massesByCalendar = new Map<number, MassResponse[]>();
    for (const mass of queryMasses.data ?? []) {
      const calendarId = mass.massOfLiturgicalCalendar.id;
      massesByCalendar.set(calendarId, [...(massesByCalendar.get(calendarId) ?? []), mass]);
    }
    const presentByMass = new Map(
      (queryPresences.data ?? [])
        .filter(presence => presence.status !== 'ABSENT')
        .map(presence => [presence.mass.id, presence])
    );
    return [...massesByCalendar.values()].map(masses => {
      const mass = masses.find(candidate => presentByMass.has(candidate.id))
        ?? [...masses].sort((a, b) => b.dateTime.localeCompare(a.dateTime))[0];
      const presence = presentByMass.get(mass.id) ?? null;
      return {
        catechumen: queryCatechumen.data ?? null,
        mass,
        presence,
        status: presence ? 'present' : 'absent',
      };
    });
  }, [queryMasses.data, queryPresences.data, queryCatechumen.data]);

  const filteredHistory = useMemo(() => {
    const selected = history.filter(record =>
      activeFilter === 'all'
      || (activeFilter === 'presents' && record.status === 'present')
      || (activeFilter === 'absents' && record.status === 'absent')
    );
    return [...selected].sort((a, b) => descending
      ? b.mass.dateTime.localeCompare(a.mass.dateTime)
      : a.mass.dateTime.localeCompare(b.mass.dateTime));
  }, [history, activeFilter, descending]);

  const onRetry = useCallback(() => {
    void queryCatechumen.refetch();
    void queryPresences.refetch();
    void queryMasses.refetch();
  }, [queryCatechumen.refetch, queryPresences.refetch, queryMasses.refetch]);

  const queryError = queryCatechumen.error ?? queryPresences.error ?? queryMasses.error;
  return {
    catechumen: queryCatechumen.data ?? null,
    onRetry,
    retrying: queryCatechumen.isFetching || queryPresences.isFetching || queryMasses.isFetching,
    filter: setActiveFilter,
    activeFilter,
    selectedYear,
    setSelectedYear,
    descending,
    invertOrder: () => setDescending(value => !value),
    history,
    filteredHistory,
    error: queryError ? getErrorMessage(queryError) : null,
    loading: queryPresences.isLoading || queryMasses.isLoading || queryCatechumen.isLoading,
  };
}

export default useInvidualPresence;
