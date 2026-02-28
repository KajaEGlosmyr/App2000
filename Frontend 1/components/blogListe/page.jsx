'use client';

import React from 'react';
import s from './blogListe.module.css';


/** 
AM En liste som viser "Children" i en liste. Children er en liste av komponenter som er sendt inn som props.
Den tar også inn en filter som er en tekststreng som brukes til å filtrere listen.
AI hjelp:  Hjelp til filteredChildren og hvordan bruke filter på children.
@returns {JSX.Element} BlogListe
@param {React.ReactNode} children - Komponentene som skal vises i listen.
@param {string} filter - Tekststrengen som brukes til å filtrere listen.
*/


const BlogListe = ({ children, filter }) => {
   
    const filterText = filter ? filter.toLowerCase() : '';
    // Filterer children basert på filterText
    const filteredChildren = React.Children.toArray(children).filter((child) => {
   
    const childText = child.props.children ? child.props.children.toString().toLowerCase() : '';
    
    return childText.includes(filterText);
  });
  return (
    <div className={s.blogListe}>
      {filteredChildren.map((child, index) => (
        <div key={index} className={`${s['blog-item']} ${index % 2 === 0 ? s.odd : s.even}`}>
          {child}
        </div>
      ))}
    </div>
  );
};

export default BlogListe;
