import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { type StatusBannerVariant } from "../components/feedback/StatusBanner";

type StatusBannerContextType = {
	openStatusBanner: boolean;
	variant: StatusBannerVariant;
	message: string;
	showStatusBanner: (variant: StatusBannerVariant, message: string) => void;
	clearStatusFlow: () => void;
};

const StatusBannerContext = createContext<StatusBannerContextType | null>(null);

type StatusBannerProviderProps = {
	children: ReactNode;
};

export function StatusBannerProvider({ children }: StatusBannerProviderProps) {
	const [openStatusBanner, setOpenStatusBanner] = useState(false);
	const [variant, setVariant] = useState<StatusBannerVariant>('info');
	const [message, setMessage] = useState('');
	const statusBannerTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const showStatusBanner = useCallback((variant: StatusBannerVariant, message: string) => {
		if (statusBannerTimeoutRef.current) {
			clearTimeout(statusBannerTimeoutRef.current);
		}

		setOpenStatusBanner(true);
		setVariant(variant);
		setMessage(message);

		statusBannerTimeoutRef.current = setTimeout(() => {
			setOpenStatusBanner(false);
			setVariant('info');
			setMessage('');
			statusBannerTimeoutRef.current = null;
		}, 10000);
	}, []);

	const clearStatusFlow = useCallback(() => {
		if (statusBannerTimeoutRef.current) {
			clearTimeout(statusBannerTimeoutRef.current);
			statusBannerTimeoutRef.current = null;
		}

		setOpenStatusBanner(false);
		setVariant('info');
		setMessage('');
	}, []);

	useEffect(() => {
		return () => {
			if (statusBannerTimeoutRef.current) {
				clearTimeout(statusBannerTimeoutRef.current);
			}
		};
	}, []);

	return (
		<StatusBannerContext.Provider
			value={{
				openStatusBanner,
				variant,
				message,
				showStatusBanner,
				clearStatusFlow
			}}
		>
			{children}
		</StatusBannerContext.Provider>
	);
}

export function useStatusBannerContext() {
	const context = useContext(StatusBannerContext);

	if (!context) {
		throw new Error("useStatusBannerContext deve ser usado dentro de StatusBannerContext");
	}

	return context;
}
