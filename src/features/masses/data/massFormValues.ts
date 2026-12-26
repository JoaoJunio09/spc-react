import { getCurrentLiturgicalYear, type LiturgicalYear } from '../../../data/liturgicalCalendar/liturgicalYear';

export type MassFormValues = {
  key: number;
  yearLiturgicalCalendar: LiturgicalYear;
  calendarId: string;
  date: string;
  time: string;
  location: string;
};

export const emptyMassForm = (key: number): MassFormValues => ({ key, yearLiturgicalCalendar: getCurrentLiturgicalYear(), calendarId: '', date: '', time: '', location: '' });
export const isMassFormComplete = (form: MassFormValues) => Boolean(form.calendarId && form.date && form.time && form.location);
