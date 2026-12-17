export type MassFormValues = {
  key: number;
  calendarId: string;
  date: string;
  time: string;
  location: string;
};

export const emptyMassForm = (key: number): MassFormValues => ({ key, calendarId: '', date: '', time: '', location: '' });
export const isMassFormComplete = (form: MassFormValues) => Boolean(form.calendarId && form.date && form.time && form.location);
