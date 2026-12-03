import { CatIcon } from './icons';
export default function PartThumb({ slug, image, alt, oem }: { slug: string; image?: string | null; alt: string; oem?: string }) {
  if (image) return <img src={image} alt={alt} loading="lazy" decoding="async" className="aspect-square w-full bg-white object-contain" />;
  return (
    <div className="tilegrid relative grid aspect-square w-full place-items-center bg-[#E9EBE7] text-ink" role="img" aria-label={alt}>
      <CatIcon slug={slug || 'accessories'} className="h-1/2 w-1/2" />
      {oem && <span className="ltr absolute bottom-2 start-2 font-mono text-[10px] tracking-wide text-mute">{oem}</span>}
    </div>
  );
}
