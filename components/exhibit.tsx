import { DRAWINGS, type Drawing } from "@/lib/drawings";
import { SHOTS } from "@/lib/shots";

/** A screenshot or a drawing standing on the ground line. */
export function Stand({ art, shot, alt }: { art?: Drawing; shot?: keyof typeof SHOTS; alt: string }) {
  return (
    <div className="stand">
      {shot ? (
        <figure data-hang data-label={`the ${shot} screen`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized and compressed */}
          <img src={SHOTS[shot].img.src} width={SHOTS[shot].img.width} height={SHOTS[shot].img.height} alt={SHOTS[shot].alt} />
        </figure>
      ) : (
        <svg className="art" viewBox="0 0 240 160" role="img" aria-label={alt} dangerouslySetInnerHTML={{ __html: DRAWINGS[art!] }} />
      )}
      <i className="ground" />
    </div>
  );
}
