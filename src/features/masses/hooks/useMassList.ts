import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { MassFeedback } from '../data/massFeedback';
import useLoadMasses from './useLoadMasses';
import useMass from './useMass';

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export default function useMassList() {
  const location = useLocation();
  const navigate = useNavigate();
  const [openConfirmDelete, setOpenConfirmDelete] = useState(false);
  const [massIdDeleted, setMassIdDeleted] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<MassFeedback | null>(() =>
    (location.state as { massFeedback?: MassFeedback } | null)?.massFeedback ?? null
  );
  const { masses, initialLoading, error: loadError, loadMasses } = useLoadMasses();
  const { deleteMass, loading } = useMass();
  const filteredMasses = useMemo(() => {
    const terms = normalize(search).split(/\s+/).filter(Boolean);
    if (!terms.length) return masses;

    return masses.filter(mass => {
      const searchable = normalize([
        mass.title,
        mass.location.replaceAll('_', ' '),
        mass.dateTime.slice(11, 16),
      ].join(' '));
      return terms.every(term => searchable.includes(term));
    });
  }, [masses, search]);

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
