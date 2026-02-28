/**
 * SI Lite element som inneholder info om baner, disse vises som små bokser i en liste eller på kart
 */

import Link from 'next/link';
import s from './infoboks.module.css';

//INNEHOLDE KORT/FORHÅNDSVISNING MED INFO OM EN ENKELT BANE
const Infoboks = ({ _id, navn, status, rating, antallHull, besøk, fylke, kommune, vanskelighetsgrad, avstand, setHooverId }) => { //funka ikkje med ein prop av ein eller anna grunn

    return (
        <>
            <div onMouseEnter={()=>setHooverId(_id)}
                 onMouseLeave={()=>setHooverId(null)}    
                className={s.infoboks}>
                <div className={s.banenavnbeholder}>
                    <div style={{ display: 'inline-flex', alignItems: 'center' }}>
                        <Link   className={s.overskriftknapp} 
                                href={{ pathname: "/baner",
                                        query: {_id} }}>
                            {navn}</Link>
                        <p style={{marginLeft: '5px'}}><i>({besøk} besøk)</i></p>
                    </div>
                    <p style={{ color: status === 'åpen' ? 'green' : 'red' }}><b>{status}</b></p>
                </div>
                <p><img className={s.ikon} src='../baneikon/posisjonsmarkør.png' alt='posisjon'/>{kommune}, {fylke}
                    {avstand && <i> ({parseFloat(avstand * 111).toFixed(1)}km)</i>}
                </p>
                <div className={s.banenavnbeholder}>
                    <div>
                        <p style={{marginTop: '5px'}}><img className={s.ikon} src='../spillikon/hull.png' alt='kurv'/> {antallHull}</p>
                        <p><img className={s.ikon} src={`../baneikon/${vanskelighetsgrad}.png`} alt='vanskelighetsgrad'/> {vanskelighetsgrad}</p>
                        <p><img className={s.ikon} src='../baneikon/gul_stjerne.png' alt='stjerne'/> <b>{rating <= 0 || rating == null ? '-' : rating}</b>/5</p>
                    </div>
                    {antallHull > 0 && status === 'åpen'  &&
                        <Link href={{   pathname: "/spill", //ingen spillknapp for baner uten hull
                                        query: {_id} }}>
                            <button className={s.spillknapp}>Start spill</button>
                        </Link>
                    }
                </div>
            </div>
        </>
    );
};

export default Infoboks;