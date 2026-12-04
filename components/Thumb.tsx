export default function Thumb({ src, alt, className = '', ratio = 'aspect-[4/3]', eager = false, noImg }: { src?: string | null; alt: string; className?: string; ratio?: string; eager?: boolean; noImg: string }) {
  return (
    <div className={`${ratio} w-full overflow-hidden bg-[#EDEDEA] ${className}`}>
      {src
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className="h-full w-full object-contain mix-blend-multiply" />
        : <div className="grid h-full w-full place-items-center text-xs font-bold tracking-wide text-mute" role="img" aria-label={noImg}>{noImg}</div>}
    </div>
  );
}
