import type { EntriTemplate } from '../index';
import Bingkai from './bingkai';
import { dataHtml } from './data';

/** Template yang halamannya berupa HTML mandiri di public/prototipe/<kode>/ (docs/product/prototipe-20.md). */
export const templateHtml = (kode: string, nama: string): EntriTemplate => ({
  kode, nama, Komponen: (props) => <Bingkai kode={kode} data={dataHtml(props)} />,
});
