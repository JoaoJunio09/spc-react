import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import useMassService from '../../../hooks/useMassService';
import { UtilsDate } from '../../../utils/UtilsDate';
import type { Event } from '../../home/hooks/useLoadEvent';

function todayDateString() {
	const today = new Date();
	return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

function useConfirmPresenceMasses(enabled: boolean) {
	const [selectedDate, setSelectedDate] = useState(todayDateString);
	const [isCalendarOpen, setIsCalendarOpen] = useState(false);

	const massService = useMassService();
	
	const { data: masses = [], isPending, isError } = useQuery({
		queryKey: ['masses'],
		queryFn: () => massService.getAll({}),
		enabled,
		retry: 3
	});

	const massesDates = useMemo(
		() => [...new Set(masses.map(mass => UtilsDate.formatDateTimeThisMissaForDate(mass.dateTime)))],
		[masses]
	);

	const events = useMemo<Event[]>(() => masses
		.filter(mass => UtilsDate.formatDateTimeThisMissaForDate(mass.dateTime) === selectedDate)
		.sort((a, b) => a.dateTime.localeCompare(b.dateTime))
		.map(mass => ({
			massId: mass.id,
			liturgicalCalendarId: mass.massOfLiturgicalCalendar.id,
			yearLiturgicalCalendar: mass.massOfLiturgicalCalendar.yearLiturgicalCalendar,
			title: mass.title,
			massDate: `${mass.dateTime.slice(8, 10)} de ${UtilsDate.returnsMonthAsAString(mass.dateTime.slice(5, 7))}`,
			massDateTime: mass.dateTime,
			massLocation: mass.location === 'MATRIZ'
				? 'Matriz Paróquia São Sebastião'
				: 'Capela do Divino Espírito Santo',
			isEvent: true
		})), [masses, selectedDate]);

	const isToday = selectedDate === todayDateString();
	const dateLabel = isToday
		? 'Missas de hoje'
		: `Missas de ${selectedDate.slice(8, 10)}/${selectedDate.slice(5, 7)}/${selectedDate.slice(0, 4)}`;
	const emptyMessage = isToday
		? 'Não existe missa no dia de hoje'
		: `Não existe missa no dia ${selectedDate.slice(8, 10)}/${selectedDate.slice(5, 7)}/${selectedDate.slice(0, 4)}`;

	return {
		selectedDate,
		setSelectedDate,
		isCalendarOpen,
		setIsCalendarOpen,
		massesDates,
		events,
		dateLabel,
		emptyMessage,
		isLoading: enabled && isPending,
		isError: enabled && isError
	};
}

export default useConfirmPresenceMasses;
