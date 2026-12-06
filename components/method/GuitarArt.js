import { GUITAR_ART } from '../../lib/method/genreGuitars';

const SIZES = '(max-width: 520px) 92vw, 560px';

export default function GuitarArt(props) {
  const id = (props.genre && GUITAR_ART[props.genre]) ? props.genre : 'rock';
  const meta = GUITAR_ART[id];
  const base = '/images/course/' + meta.slug;
  const avif = base + '-640.avif 640w, ' + base + '-960.avif 960w, ' + base + '-1280.avif 1280w';
  const webp = base + '-640.webp 640w, ' + base + '-960.webp 960w, ' + base + '-1280.webp 1280w';
  return (
    <picture className="mGuitarArt">
      <source type="image/avif" srcSet={avif} sizes={SIZES} />
      <source type="image/webp" srcSet={webp} sizes={SIZES} />
      <img
        src={base + '-960.jpg'}
        srcSet={base + '-960.jpg 960w'}
        sizes={SIZES}
        width={1280}
        height={720}
        alt={meta.alt}
        decoding="async"
        fetchPriority="high"
      />
    </picture>
  );
}
