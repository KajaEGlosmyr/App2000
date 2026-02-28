'use client';

// KG 
import { useRouter } from 'next/navigation';
import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import './arrangement.css';
import './arrangresultat.css';
import { BrukerContext } from '@/app/context/BrukerProvider';
import { Suspense } from 'react';
import URLParams from '../components/URLParams';
import Link from 'next/link';
import BlogListe from '@/app/components/blogListe/page';
import Mellomrom from '@/app/components/mellomromComp/page';

/* Man får informasjonene om den enkelte arrangemanget.
 Man kan trykke på knappen til bane og blir sendt til banesiden.
 Vis man er admin eller super så vil det komme en knapp helt nede på siden
 som sletter hele arrangementet */

const ArrangementPage = () => {
  const [id, setId] = useState(null);
  const [arrangement, setArrangement] = useState(null);
  const [bane, setBane] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ikkeIBruk, setIkkeIBruk] = useState(false);
  const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;
  const context = useContext(BrukerContext);
  const { bruker, loggetInn, setBruker } = useContext(BrukerContext);
  const router = useRouter();
  const [resultat, setResultat] = useState([]);

  /* Henter både fra bane og arrangement tabellen i databasen */
  useEffect(() => {
    const fetchArrangement = async () => {
      try {
        setLoading(true);
        if (!id) return;

        const response = await axios.get(`${BASE_URL}/arrangements/${id}`);
        if (response.status === 200) {
          setArrangement(response.data);
        } else {
          setError('Arrangement not found');
        }
      } catch (err) {
        console.error('Error fetching arrangement:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchArrangement();
  }, [id]);

  useEffect(() => {
    const fetchBane = async () => {
      if (arrangement?.bane) {
        try {
          const baneResponse = await axios.get(`${BASE_URL}/baner/baneid/${arrangement.bane}`);
          setBane(baneResponse?.data);
        } catch (err) {
          console.error('Feil ved henting av bane:', err);
        }
      }
    };
    fetchBane();
    hentResultat();
  }, [arrangement]);

  const handleKlikk = (e) => {
    e.preventDefault(); 
    if (!arrangement.bane) {
      console.error('Mangler arrangement ID');
      return;
    }
    router.push(`/baner?_id=${arrangement.bane}`);
  };

  const deleteArrangement = async (e) => {
    e.preventDefault();
  
    try {
      const response = await axios.delete(
        `${BASE_URL}/arrangements/delete/${id}`
      );
      console.log('Slettet arransement', response.data);
      router.push(`/turnering/turneringer`);

    } catch (error) {
      console.error('Error av sletting av arransement', error.response?.data?.message || error.message);
    }
  };

  /**
   * SI hente spill med samme spillnr som turneringen, omtrent lik som i spillresultatboks
   */
  const hentResultat = async() => {
    if (arrangement?.spillNr){
      try{
        const response = await axios.get(`${BASE_URL}/spill/search?query=${arrangement.spillNr}`);
        const res = response.data;
            const hjelpeTab = [];
            for (let i=0; i<res.length; i++) {
                if(res[i].spillPågår === false){
                    const totPar = res[i].hull?.reduce((sum, o) => sum + o.par, 0); //Gjennomsnittspar
                    hjelpeTab.push({brukerid: res[i].brukerid,
                                    par: totPar,
                                    brukernavn: res[i].brukernavn });
                }
            }
            hjelpeTab.sort((a, b) => a.par - b.par);
        setResultat(hjelpeTab);
      }catch (error) {
        console.error('Feil i finnMotstanderresultat(i Spillresultatboks)',error)
      }
    }
  }


  return (
    <>
      <Suspense fallback={<div>Laster parametere...</div>}>
        <URLParams setId={setId} setNyArrangement={setIkkeIBruk} />
      </Suspense>
  
      {arrangement && (
        <div className="container">
          <div className="blogListe2">
            <h1>{arrangement.hovedText}</h1>
            <p 
              className='link-til-bane' style={{ marginTop: '5px', cursor: 'pointer'}} 
              onClick={handleKlikk}
            >
              <img className="ikon" src="/spillikon/hull.png" alt="klubb" />
              {bane?.navn}
            </p>
            <p style={{ marginTop: '5px' }}>
              <img className="ikon" src="/baneikon/posisjonsmarkør.png" alt="bane" />
              {bane?.kommune}, {bane?.fylke}
            </p>
            <p>{new Date(arrangement.dato).toLocaleDateString()}</p>
          </div>
          

          {context?.bruker?._id && arrangement?.spillNr && <button className='btn-start-turnering'>
            <Link href={`/spill?_id=${arrangement.bane}&spillNr=${arrangement.spillNr}`}>Start turnering</Link>
          </button>}
  
          <div className="blogListe2">
            <h2>OM</h2>
            <p>{arrangement.subText}</p>
          </div>          
          

          {/* SI & KK */}
          <Mellomrom />          
          {!resultat.length == 0 && <div className='turnering-resultat-wrapper'>
            <h2 className='turnering-resultat-headline'>Turneringsresultat</h2>
            <BlogListe>
              <div className="resultat-toppfelt">
                <p>Nr</p>
                <p>Navn</p>
                <p>Score</p>
              </div>            
              {resultat?.map((e, i) => {
                return( 
                  <div className='turnerings-resultat-linje' key={i}>
                    <p key={i}>{i+1}.</p>
                    <p >{e.brukernavn}</p>
                    <p>{e.par}</p>
                  </div>
                )
              })}
            </BlogListe>
          </div>}
          <Mellomrom />
          

          {["admin", "super"].includes(bruker?.brukerType) && (
            <div className="blogListe2">
              <form onSubmit={deleteArrangement}>
                <button className="clean-button">Slett Arrangement</button>
              </form>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default ArrangementPage;