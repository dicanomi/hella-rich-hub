import { HellaRichSEO } from '../components/HellaRichSEO';

export default function HellaVoxPage() {
  return <>
    <HellaRichSEO title="HELLA.VOX" description="Seven geometric voices. One increasingly questionable choir." keywords="HELLA.VOX, hella.rich, vocal synthesizer" />
    <iframe title="HELLA.VOX" src={import.meta.env.BASE_URL + 'hella-vox-app/index.html?v=1.0.0'} allow="autoplay; fullscreen; microphone" allowFullScreen style={{position:'fixed', inset:0, width:'100%', height:'100%', border:0, background:'#dbdbdb', zIndex:1}} />
  </>;
}
