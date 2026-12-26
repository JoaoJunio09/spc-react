import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { MassFeedback } from '../data/massFeedback';
import { getCurrentLiturgicalYear, type LiturgicalYear } from '../../../data/liturgicalCalendar/liturgicalYear';
import useLoadMasses from './useLoadMasses';
import useMass from './useMass';

export default function useMassList() {
  const location = useLocation();
  const navigate = useNavigate();
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [massIdDeleted, setMassIdDeleted] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [selectedYear, setSelectedYear] = useState<LiturgicalYear>(getCurrentLiturgicalYear);
  const [feedback, setFeedback] = useState<MassFeedback | null>(() =>
    (location.state as { massFeedback?: MassFeedback } | null)?.massFeedback ?? null
  );
  const { masses, initialLoading, error: loadError, loadMasses } = useLoadMasses();
  const { deleteMass, loading } = useMass();
  const filteredMasses = useMemo(() => {
    const massesOfYear = masses.filter(mass => mass.massOfLiturgicalCalendar.yearLiturgicalCalendar === selectedYear);
    const id = Number(search.trim());
    return search.trim() ? massesOfYear.filter(mass => mass.id === id) : massesOfYear;
  }, [masses, search, selectedYear]);

  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  function requestDelete(id: number) {
    setMassIdDeleted(id);
    setOpenConfirmDelete(true);
  }

  async function confirmDelete() {
    if (massIdDeleted === null) return;
    const error = await deleteMass(massIdDeleted, loadMasses);
    setFeedback(error
      ? { variant: 'error', title: 'Erro ao remover', message: error }
      : { variant: 'success', title: 'Missa removida', message: 'A missa foi removida com sucesso.' }
    );
    
    requestAnimationFrame(() => {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    });
  }

  return {
    masses,
    initialLoading,
    filteredMasses,
    search,
    setSearch,
    selectedYear,
    setSelectedYear,
    loading,
    feedback: loadError
      ? { variant: 'error' as const, title: 'Erro ao carregar', message: loadError }
      : feedback,
    openConfirmDelete,
    setOpenConfirmDelete,
    requestDelete,
    confirmDelete,
  };
}
