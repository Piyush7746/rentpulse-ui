import { useEffect, useState } from 'react';
import { API_URL } from '../../config/api';

export const BUCKET_LABELS = {
    room: 'Room',
    studio: 'Studio',
    1: '1 bed',
    2: '2 bed',
    3: '3 bed',
    '4+': '4+ bed',
};

export const formatRent = (value) =>
    value == null ? '—' : new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(value);

/** Loads the public, anonymised rent report from the API. */
export default function useRentReport() {
    const [state, setState] = useState({ report: null, loading: true, error: null });

    useEffect(() => {
        const controller = new AbortController();
        fetch(`${API_URL}/rent-report`, { signal: controller.signal })
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.json();
            })
            .then((report) => setState({ report, loading: false, error: null }))
            .catch((error) => {
                if (error.name !== 'AbortError') setState({ report: null, loading: false, error });
            });
        return () => controller.abort();
    }, []);

    return state;
}
