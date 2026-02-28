/**
 * SI og chatGPT
 */

'use client'

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

export default function URLParams({ setId, setSpillNr }) {
    const searchParams = useSearchParams();

    useEffect(() => {
        const _id = searchParams.get('_id');
        const spillnummer = searchParams.get('spillNr');

        if (_id) {
            setId(_id);
        }

        if (spillnummer) {
            setSpillNr(spillnummer);
            console.log("fant spillnummer i URL:", spillnummer);
        }
    }, [searchParams, setId, setSpillNr]);

    return null;
}