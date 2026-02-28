"use client";

import React, { useContext, useState, useEffect } from "react";
import "./klubberInformasjon.css";
import Mellomrom from "../../components/mellomromComp/page";
import Footer from "../../components/footer/page";
import BanerPlate from "../../components/banerPlate/page";
import axios from "axios";
import BanerPlateAdmin from "../../components/banerPlateAdmin/page";
import InputTextBoxIkkeMedlem from '../../components/inputTextBoxIkkeMedlem/page';
import InputTextBoxMedlem from '../../components/inputTextBoxMedlem/page';
import ViewIkkeMedlemNyheter from '../../components/viewIkkeMedlemNyheter/page';
import ViewMedlemNyheter from '../../components/viewMedlemNyheter/page';
import PdfKlubbNedlastning from '../../components/pdfKlubbNedlastning/page';
import PdfKlubbViewer from '../../components/pdfKlubbViewer/page';
import { BrukerContext } from "@/app/context/BrukerProvider";
import RedigerViewIkkeMedlemNyheter from "@/app/components/redigerViewIkkeMedlemNyheter/page";
import RedigerViewMedlemNyheter from "@/app/components/redigerViewMedlemNyheter/page";
import TurneringPlateAdmin from "@/app/components/turneringPlateAdmin/page";
import LagNyKlubb from "@/app/components/lagNyKlubb/page";
import SlettKlubb from "../../components/slettKlubb/page";
import KlubbValgtPlate from "@/app/components/klubbValgtPlate/page";
import PdfSletter from "@/app/components/pdfSletter/page";
import EndreBrukertypePlate from "@/app/components/endreBrukertypePlate/endreBrukertypePlate";
// import { Suspense } from "react"; Denne hvis heroku sliter med URL henting! 
import { useKlubbId } from "@/app/components/urlHondterer/page";
import PdfKlubbDisplay from "@/app/components/pdfNYViewFremvisning/page";
import BlogListe from "@/app/components/blogListe/page";

/*
AM Her er klubb bruker siden, som viser informasjon om klubben med allr de forsjellige rettighetene.
ALle kompnentene er impoementer og alt er avhengig av bruker type og klubbid/valgKlubb du er for hva du kan gjøre, se og trykke på!

*/




 export default function KlubbBrukerContent () {

    const { bruker, loggetInn, setBruker } = useContext(BrukerContext);
    const [pdfList, setPdfList] = useState([]);
    const BASE_URL = process.env.NEXT_PUBLIC_DATABASE_URL;
    const [klubbNavn, setKlubbNavn] = useState("Ingen klubb valgt");
    
    
    const klubbId = useKlubbId();
   
// Fetch klubbnavn (men ikke sett klubbId her)
useEffect(() => {
  const fetchKlubbNavn = async () => {
    if (!klubbId) {
      setKlubbNavn("Ingen klubb valgt");
      return;
    }

    try {
      const response = await axios.get(`${BASE_URL}/klubb/${klubbId}`);
      setKlubbNavn(response.data.klubbNavn || "Ukjent klubb");
    } catch (error) {
      console.error("Error fetching klubbNavn:", error);
      setKlubbNavn("Kunne ikke hente klubbnavn");
    }
  };

  fetchKlubbNavn();
}, [klubbId]);

    


  const handleDeleteSuccess = (deletedPdfId) => {
  setPdfList(pdfList.filter(pdf => pdf.id !== deletedPdfId));
};
    

   
    const handleUploadSuccess = () => {
      // Increment key to force re-render of PdfKlubbViewer
      setRefreshKey(prev => prev + 1);
    };
    const [refreshKey, setRefreshKey] = useState(0);

    console.log("KlubbId:", klubbId, "Valgtklubb" , bruker?.valgtKlubb);
    
    //endrer brukers valgtKlubb ved trykk på klubbknappen
    const endreValgtKlubb = async (nyKlubb) => {
      try{
        const response = await axios.put(`${BASE_URL}/users/putValgtKlubb/${bruker._id}`, {
            valgtKlubb: nyKlubb
          });
          console.log(response.data);
          setBruker(prev => ({
            ...prev,
            valgtKlubb: nyKlubb
          }));
      } catch (e){
          console.error('feil i oppdatering av valgtklubb: ', e);
      }
    }
   
    return (
      <div>
       { /* <Suspense fallback={<div>Loading...</div>}> */}
       <Mellomrom />
        <KlubbValgtPlate klubbId={klubbId} >
        </KlubbValgtPlate>
      {/* Hoved text for klubbadmin */}
        {["admin"].includes(bruker?.brukerType) && (klubbId === bruker?.valgtKlubb) && (
        <div className="admin-container">
          <div className="admin-box">ADMIN</div>
        </div>)}
      
      
        {/** Lage ny klubb */}
        <Mellomrom />
        {["super"].includes(bruker?.brukerType) && (
        <LagNyKlubb>
          <Mellomrom />
        </LagNyKlubb> 
        )}

        
           {/** Viser baner for klubben */}  
        <BanerPlate klubbId={klubbId}>
          <Mellomrom />
        </BanerPlate> 

        {/** Banerplate admin og klubb administrator, legge til og fjrne baner i egen klubb. */}
        {(["admin", "super"].includes(bruker?.brukerType) && (klubbId === bruker?.valgtKlubb)) && (
            <BanerPlateAdmin klubbId={klubbId}>
              <Mellomrom />
            </BanerPlateAdmin> )}
        
        
      
      
        {/**  Viser klubb inofomasjon til alle!*/}
          <div>
            <ViewIkkeMedlemNyheter klubbId={klubbId} >
              <Mellomrom />
            </ViewIkkeMedlemNyheter>  
          </div>
    
          <Mellomrom />

           {/** Viser medlemsinformasjon KUN til medlemmer! */}
         {["Bruker","admin"].includes(bruker?.brukerType) && (klubbId === bruker?.valgtKlubb) && ( 
            <div>
              <ViewMedlemNyheter klubbId={klubbId}>
                <Mellomrom />
              </ViewMedlemNyheter> 
            </div>  
         )}


      {/** Legge til Ikkemedlem Informasjon */}
       {["admin"].includes(bruker?.brukerType)&& (klubbId === bruker?.valgtKlubb) && (    
        <InputTextBoxIkkeMedlem klubbId={klubbId}>
          <Mellomrom />
        </InputTextBoxIkkeMedlem> )}
       
        
     {/** Legge til Medlem Informasjon */}
       {["admin"].includes(bruker?.brukerType) && (klubbId === bruker?.valgtKlubb) && (   
        <InputTextBoxMedlem klubbId={klubbId}>
          <Mellomrom />
        </InputTextBoxMedlem> )}
        
        
        {/** Rediger boks IKKE medlem*/}
        {["admin"].includes(bruker?.brukerType)&& (klubbId === bruker?.valgtKlubb)  && (   
        <RedigerViewIkkeMedlemNyheter klubbId={klubbId} >
          <Mellomrom />
        </RedigerViewIkkeMedlemNyheter>)}

        <Mellomrom />

        
        {/** Rediger boks Medlem*/}
        {["admin"].includes(bruker?.brukerType) && (klubbId === bruker?.valgtKlubb) && (   
        <RedigerViewMedlemNyheter klubbId={klubbId} >
          <Mellomrom />
        </RedigerViewMedlemNyheter>)}

        <Mellomrom />

        {/**  Turnering laging */}
        {["admin"].includes(bruker?.brukerType) && (klubbId === bruker?.valgtKlubb) && (
        <TurneringPlateAdmin klubbId={klubbId} ></TurneringPlateAdmin>)}

       
        
        {/** Kun klubbadmin og Super admin som kan modifisere PDF filer!  */}
        {["admin"].includes(bruker?.brukerType)&& (klubbId === bruker?.valgtKlubb)  && ( 
        <PdfKlubbNedlastning klubbId={klubbId} >
        </PdfKlubbNedlastning>)}


        {/** Lese opplastet PDF */}
        {["Bruker","admin"].includes(bruker?.brukerType) && (klubbId === bruker?.valgtKlubb) && ( 
        <PdfKlubbViewer klubbId={klubbId} ></PdfKlubbViewer>
        )}

       
        {/* Kun klubbadmin kan slette pdf */}
        {["admin"].includes(bruker?.brukerType)&& (klubbId === bruker?.valgtKlubb)  && ( 
          
          <PdfSletter klubbId={klubbId}></PdfSletter>
          
         
        )}
           <Mellomrom />
        {/* Hente og lese Pdf fil*/}
        {["Bruker","admin"].includes(bruker?.brukerType) && (klubbId === bruker?.valgtKlubb) && ( 
          
         <PdfKlubbDisplay klubbId={klubbId} ></PdfKlubbDisplay> 
          
        )}

        
        
       
      
        <BlogListe> 

        {/** Super Admin kan slette klubber med en kobobox!  */}
         {bruker?.brukerType === "super" &&
          <SlettKlubb klubbId={klubbId} ></SlettKlubb> }

          
         {/* Super kan endre brukerype til brukere */}
        {bruker?.brukerType === "super" &&  
        <EndreBrukertypePlate klubbId={klubbId}></EndreBrukertypePlate>}

        {bruker?.valgtKlubb === klubbId &&
          <button className="meld" onClick={() => endreValgtKlubb("")}>Meld ut av klubb</button>
        }

        {bruker?.valgtKlubb === null || bruker?.valgtKlubb === "" &&
          <button className="meld" onClick={() => endreValgtKlubb(klubbId)}>Meld inn i klubb</button>
        }
          </BlogListe>
         <Mellomrom />
          <Footer />
          
        
      {/*  </Suspense> */}
      </div>
    );
}



