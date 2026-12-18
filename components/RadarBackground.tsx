import type { CSSProperties } from "react";
import styles from "./RadarBackground.module.css";

/**
 * Radar ancré dans le coin inférieur droit : on n'en voit qu'un quart,
 * et le centre de l'écran, où vit le contenu, reste calme.
 * Les distances sont en vmax pour suivre la taille de la fenêtre.
 */
const RING_STEP = 10; // vmax entre deux anneaux
const RINGS = [1, 2, 3, 4, 5, 6];
const SPOKES = [0, -15, -30, -45, -60, -75, -90]; // degrés : 0 vers le haut, -90 vers la gauche

/** Contacts : [angle en degrés, distance en vmax depuis le coin]. */
const CONTACTS = [
  [-12, 27], [-28, 47], [-40, 18], [-55, 38], [-63, 55], [-78, 24], [-84, 44],
] as const;

/** La cible change toutes les 3,2 s, dans cet ordre (indices de CONTACTS) : cycle de 16 s. */
const TARGETS = [1, 4, 0, 6, 3];
const LOCK_STEP = 3.2;

function place(angle: number, distance: number): CSSProperties {
  const rad = (angle * Math.PI) / 180;
  const x = Math.round(distance * Math.sin(rad) * 100) / 100;
  const y = Math.round(-distance * Math.cos(rad) * 100) / 100;
  return { left: `${x}vmax`, top: `${y}vmax` };
}

/** Fond animé en CSS pur : aucun JavaScript côté client. */
export function RadarBackground() {
  return (
    <div aria-hidden="true" className={styles.root}>
      <div className={styles.origin}>
        {RINGS.map((k) => {
          const r = k * RING_STEP;
          return (
            <span
              key={k}
              className={k % 2 ? styles.ring : styles.ringDashed}
              style={{ width: `${2 * r}vmax`, height: `${2 * r}vmax`, left: `${-r}vmax`, top: `${-r}vmax` }}
            />
          );
        })}
        {SPOKES.map((a) => (
          <span key={a} className={styles.spoke} style={{ transform: `rotate(${a}deg)` }} />
        ))}

        <div className={styles.beam}>
          <span className={styles.beamLine} />
        </div>

        {CONTACTS.map(([angle, distance], i) => (
          <span key={angle} className={styles.contact} style={place(angle, distance)}>
            <span className={styles.ping} style={{ animationDelay: `${-i * 0.45}s` }} />
          </span>
        ))}

        {TARGETS.map((index, n) => {
          const [angle, distance] = CONTACTS[index];
          return (
            <span
              key={angle}
              data-first={n === 0 || undefined}
              className={styles.target}
              style={{ ...place(angle, distance), animationDelay: `${n * LOCK_STEP - TARGETS.length * LOCK_STEP}s` }}
            >
              <svg viewBox="0 0 30 30">
                <path d="M1 8V1h7M22 1h7v7M29 22v7h-7M8 29H1v-7" />
                <rect x="12" y="12" width="6" height="6" />
              </svg>
            </span>
          );
        })}
      </div>
    </div>
  );
}
