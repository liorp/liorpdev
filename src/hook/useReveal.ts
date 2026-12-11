import { createContext, useContext, useEffect, useState } from "react";

// True once the typing sequence is skipped. Everything timed shows at once.
export const SkipContext = createContext(false);

// True after `delay` ms, or right away when the sequence is skipped.
export const useReveal = (delay: number) => {
	const skipped = useContext(SkipContext);
	const [visible, setVisible] = useState(delay === 0);

	useEffect(() => {
		if (skipped || delay <= 0) return;
		const timer = setTimeout(() => setVisible(true), delay);
		return () => clearTimeout(timer);
	}, [delay, skipped]);

	return visible || skipped;
};
