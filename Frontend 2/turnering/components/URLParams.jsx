'use client'

// KG
import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

/* Måtte ha for å kunne ha nettside ved bruk av url til id. 
   Dette var noe Heroku måtte ha */

export default function URLParams({ setId, setNyArrangement }) {
    const searchParams = useSearchParams();

    useEffect(() => {
        const _id = searchParams.get('_id');

        console.log(_id);

        if (_id) {
            setId(_id);
            setNyArrangement(false);
        }
    }, [searchParams, setId]);

    return null;
}