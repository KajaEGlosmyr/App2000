/**
 * SI og chatGPT, laget for å kunne bruke suspense
 */

'use client'

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

export default function URLParams({ setId, setNyBane }) {
    const searchParams = useSearchParams();

    useEffect(() => {
        const _id = searchParams.get('_id');

        console.log(_id);

        if (_id) {
            setId(_id);
            setNyBane(false);
        }
    }, [searchParams, setId]);

    return null;
}