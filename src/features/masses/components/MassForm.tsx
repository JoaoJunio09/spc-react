import type { ChangeEvent } from 'react';
import type { LiturgicalCalendarResponse } from '../../../data/liturgicalCalendar/LiturgicalCalendarResponse';
import { LITURGICAL_YEARS } from '../../../data/liturgicalCalendar/liturgicalYear';
import type { MassFormValues } from '../data/massFormValues';

type Props = {
  value: MassFormValues;
  index: number;
  mode: 'create' | 'edit';
  calendars: LiturgicalCalendarResponse[];
  onChange: (key: number, event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onRemove?: (key: number) => void;
};

export default function MassForm({ value, index, mode, calendars, onChange, onRemove }: Props) {
  return (
    <section className="mass-form-card" aria-label={`Missa ${index + 1}`}>
      {mode === 'create' && <div className="mass-form-heading">
        <div>
          <span className="mass-form-eyebrow">CELEBRAÇÃO {String(index + 1).padStart(2, '0')}</span>
        </div>
        {onRemove && (
          <button
            type="button"
            className="mass-form-remove"
            onClick={() => onRemove(value.key)}
            aria-label={`Remover formulário da missa ${index + 1}`}
          >
            Remover
          </button>
        )}
      </div>}

      <div className="mass-form-fields">
        <label className="mass-form-field">
          Ano litúrgico
          <select name="yearLiturgicalCalendar" value={value.yearLiturgicalCalendar}
            onChange={event => onChange(value.key, event)} required>
            {LITURGICAL_YEARS.map(year => <option key={year} value={year}>Ano {year}</option>)}
          </select>
        </label>
        <label className="mass-form-field mass-form-field--wide">
          Missa do calendário litúrgico
          <select name="calendarId" value={value.calendarId} onChange={event => onChange(value.key, event)} required>
            <option value="">Selecione a missa</option>
            {calendars.filter(calendar => calendar.yearLiturgicalCalendar === value.yearLiturgicalCalendar).map(calendar => (
              <option key={calendar.id} value={calendar.id}>
                {calendar.title}
              </option>
            ))}
          </select>
        </label>

        <label className="mass-form-field">
          Data
          <input name="date" type="date" value={value.date} onChange={event => onChange(value.key, event)} required />
        </label>

        <label className="mass-form-field">
          Horário
          <input name="time" type="time" value={value.time} onChange={event => onChange(value.key, event)} required />
        </label>

        <label className="mass-form-field mass-form-field--wide">
          Local
          <select name="location" value={value.location} onChange={event => onChange(value.key, event)} required>
            <option value="">Selecione o local</option>
            <option value="MATRIZ">Matriz</option>
            <option value="CAPELA_DO_DIVINO">Capela do Divino</option>
          </select>
        </label>
      </div>
    </section>
  );
}
