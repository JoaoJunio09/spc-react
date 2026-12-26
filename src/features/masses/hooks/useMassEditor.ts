import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import type { LiturgicalCalendarResponse } from '../../../data/liturgicalCalendar/LiturgicalCalendarResponse';
import type { LiturgicalYear } from '../../../data/liturgicalCalendar/liturgicalYear';
import type { MassRequest } from '../../../data/mass/MassRequest';
import useLiturgicalCalendarService from '../../../hooks/useLiturgicalCalendarService';
import useMassService from '../../../hooks/useMassService';
import { UtilsDate } from '../../../utils/UtilsDate';
import { emptyMassForm, isMassFormComplete, type MassFormValues } from '../data/massFormValues';
import type { MassFeedback } from '../data/massFeedback';

export type MassEditorMode = 'create' | 'edit';

function toRequest(form: MassFormValues, id: number | null): MassRequest {
  return {
    id,
    massOfLiturgicalCalendarId: Number(form.calendarId),
    dateTime: `${form.date}T${form.time}`,
    location: form.location,
    communityOrParish: form.location === 'MATRIZ' ? 'SAO_SEBASTIAO' : 'DIVINO_ESPIRITO_SANTO',
  };
}

export default function useMassEditor(mode: MassEditorMode) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawId = searchParams.get('id');
  const id = rawId && /^[1-9]\d*$/.test(rawId) && Number.isSafeInteger(Number(rawId))
    ? Number(rawId)
    : null;

  const massService = useMassService();
  const calendarService = useLiturgicalCalendarService();
  const [calendars, setCalendars] = useState<LiturgicalCalendarResponse[]>([]);
  const [forms, setForms] = useState<MassFormValues[]>([emptyMassForm(0)]);
  const [loading, setLoading] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [feedback, setFeedback] = useState<MassFeedback | null>(null);
  const nextKey = useRef(1);
  const latestForm = useRef<HTMLDivElement>(null);
  const shouldScroll = useRef(false);

  useEffect(() => {
    let active = true;

    async function load() {
      if (mode === 'edit' && id === null) {
        setLoadError('ID de missa inválido.');
        setLoading(false);
        return;
      }

      try {
        const [calendarData, mass] = await Promise.all([
          calendarService.getAll({}),
          mode === 'edit' ? massService.getById(id!) : Promise.resolve(null),
        ]);
        if (!active) return;

        setCalendars(calendarData);
        if (mass) {
          setForms([{
            key: 0,
            yearLiturgicalCalendar: mass.massOfLiturgicalCalendar.yearLiturgicalCalendar,
            calendarId: String(mass.massOfLiturgicalCalendar.id),
            date: UtilsDate.formatDateTimeThisMissaForDate(mass.dateTime),
            time: UtilsDate.formatDateTimeThisMissaForTime(mass.dateTime),
            location: mass.location,
          }]);
        }
      } catch {
        if (active) setLoadError('Não foi possível carregar os dados da missa.');
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, [mode, id, calendarService, massService]);

  useEffect(() => {
    if (!shouldScroll.current) return;
    shouldScroll.current = false;

    const frame = requestAnimationFrame(() => {
      latestForm.current?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'center',
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [forms.length]);

  function changeField(key: number, event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setForms(current => current.map(form => {
      if (form.key !== key) return form;
      if (name === 'yearLiturgicalCalendar') {
        return { ...form, yearLiturgicalCalendar: value as LiturgicalYear, calendarId: '', date: '' };
      }
      if (name === 'calendarId') {
        const calendar = calendars.find(item => String(item.id) === value);
        return { ...form, calendarId: value, date: calendar?.date.slice(0, 10) ?? '' };
      }
      return { ...form, [name]: value };
    }));
  }

  function addForm() {
    if (!forms.every(isMassFormComplete)) return;
    shouldScroll.current = true;
    setForms(current => [...current, emptyMassForm(nextKey.current++)]);
  }

  function removeForm(key: number) {
    setForms(current => current.filter(form => form.key !== key));
  }

  function cancel() {
    navigate('/missas');
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !forms.length || !forms.every(isMassFormComplete)) return;
    setFeedback(null);
    setSaving(true);

    if (mode === 'edit') {
      try {
        await massService.update(toRequest(forms[0], id));
        navigate('/missas', { state: { massFeedback: { variant: 'success', title: 'Missa atualizada', message: 'A missa foi atualizada com sucesso.' } satisfies MassFeedback } });
      } catch {
        setFeedback({ variant: 'error', title: 'Erro ao atualizar', message: 'Não foi possível atualizar a missa. Tente novamente.' });
      } finally {
        setSaving(false);
      }
      return;
    }

    let saved = 0;
    for (const form of forms) {
      try {
        await massService.create(toRequest(form, null));
        saved += 1;
        setForms(current => current.filter(item => item.key !== form.key));
      } catch {
        setFeedback({ variant: 'error', title: 'Erro ao salvar', message: `Não foi possível salvar a missa ${saved + 1}. As demais permanecem no formulário.` });
        break;
      }
    }

    setSaving(false);
    if (saved === forms.length) {
      navigate('/missas', { state: { massFeedback: { variant: 'success', title: 'Missas registradas', message: saved === 1 ? 'A missa foi registrada com sucesso.' : `${saved} missas foram registradas com sucesso.` } satisfies MassFeedback } });
    } else if (saved > 0) {
      setFeedback({ variant: 'warning', title: 'Salvamento parcial', message: `${saved} missa${saved > 1 ? 's' : ''} salva${saved > 1 ? 's' : ''}. Revise as restantes e tente novamente.` });
    }
  }

  const complete = forms.length > 0 && forms.every(isMassFormComplete);

  return {
    calendars,
    forms,
    loading,
    saving,
    loadError,
    feedback,
    latestForm,
    canAdd: mode === 'create' && !loading && !saving && complete,
    canSave: !saving && complete,
    saveLabel: saving ? 'Salvando...' : mode === 'edit'
      ? 'Salvar alterações'
      : forms.length === 1 ? 'Salvar missa' : `Salvar ${forms.length} missas`,
    changeField,
    addForm,
    removeForm,
    cancel,
    save,
  };
}
