import { HellaRichSEO } from '../components/HellaRichSEO';

export default function HellaVoxPage() {
  return <>
    <HellaRichSEO title="HELLA.VOX" description="Five strange little organisms. One increasingly questionable choir." keywords="HELLA.VOX, hella.rich, vocal synthesizer" />
    <iframe title="HELLA.VOX" src={import.meta.env.BASE_URL + 'hella-vox-app/index.html'} allow="autoplay; fullscreen" allowFullScreen style={{position:'fixed', inset:0, width:'100%', height:'100%', border:0, background:'#0d0e0e', zIndex:1}} />
  </>;
}
