import pro from '../data/pro-photos.json';

// Fotos oficiais do fabricante quando existem; senão as da loja.
export const photosFor = (p) => pro[p.id] ?? p.gallery;
export const mainPhoto = (p) => photosFor(p)[0];
export const hasPro = (p) => Boolean(pro[p.id]);
