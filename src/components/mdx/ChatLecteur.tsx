"use client";

import { useEffect, useRef } from "react";

const PIXEL = 2;
const LARGEUR = 34;
const HAUTEUR = 26;

/** Le chat avance en bas de l'écran au rythme de la lecture : à gauche au début, à droite à la fin. */
export function ChatLecteur({ nuit }: { nuit: boolean }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const trace = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = toile.current;
    const contexte = canvas?.getContext("2d");
    const ligne = trace.current;
    if (!canvas || !contexte || !ligne) return;

    const fin = new AbortController();
    let image = 0;
    let repos = 0;

    import("../balade/moteur/chat").then(({ C, CL }) => {
      if (fin.signal.aborted) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const poses = nuit ? CL : C;
      const cible = () => {
        const { scrollHeight, clientHeight } = document.documentElement;
        const avancee = Math.min(1, Math.max(0, window.scrollY / Math.max(1, scrollHeight - clientHeight)));
        return avancee * (document.documentElement.clientWidth - LARGEUR * PIXEL);
      };
      let x = cible();
      let sens = 1;
      let avant = 0;

      const dessiner = (pose: HTMLCanvasElement & { flip?: HTMLCanvasElement }) => {
        contexte.clearRect(0, 0, LARGEUR, HAUTEUR);
        contexte.drawImage((sens < 0 && pose.flip) || pose, Math.round((LARGEUR - pose.width) / 2), HAUTEUR - pose.height);
        canvas.style.transform = `translateX(${Math.round(x / PIXEL) * PIXEL}px)`;
        ligne.style.transform = `scaleX(${(x + (LARGEUR * PIXEL) / 2) / document.documentElement.clientWidth})`;
      };
      const seReposer = () => {
        dessiner(poses.sit[0]);
        // Il cligne des yeux de temps en temps.
        repos = window.setTimeout(() => {
          dessiner(poses.sit[1]);
          repos = window.setTimeout(seReposer, 160);
        }, 2600);
      };
      const courir = (maintenant: number) => {
        const f = avant ? Math.min(3, (maintenant - avant) / 33) : 1;
        avant = maintenant;
        const ecart = cible() - x;
        if (Math.abs(ecart) < 0.6) {
          image = avant = 0;
          seReposer();
          return;
        }
        sens = ecart > 0 ? 1 : -1;
        x += ecart * (1 - 0.84 ** f);
        dessiner(poses.run[Math.floor(maintenant / 90) & 1]);
        image = requestAnimationFrame(courir);
      };
      const partir = () => {
        window.clearTimeout(repos);
        if (still) {
          x = cible();
          dessiner(poses.sit[0]);
        } else image ||= requestAnimationFrame(courir);
      };

      if (still) partir();
      else seReposer();
      canvas.hidden = false;
      window.addEventListener("scroll", partir, { passive: true, signal: fin.signal });
      window.addEventListener("resize", partir, { signal: fin.signal });
    });

    return () => {
      fin.abort();
      cancelAnimationFrame(image);
      window.clearTimeout(repos);
    };
  }, [nuit]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-30">
      <canvas
        ref={toile}
        hidden
        width={LARGEUR}
        height={HAUTEUR}
        style={{ width: LARGEUR * PIXEL, height: HAUTEUR * PIXEL }}
        className="block [image-rendering:pixelated]"
      />
      <div className="h-1.5 bg-relief">
        <div ref={trace} className="h-full origin-left scale-x-0 bg-encre" />
      </div>
    </div>
  );
}
