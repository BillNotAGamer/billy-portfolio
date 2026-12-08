// Scoped here so the Threshold stylesheet is only sent with intentional Studio entry.
export const thresholdStyle = `
.billy-threshold {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  isolation: isolate;
  overflow: clip;
  pointer-events: none;
  color: #f5ecdc;
  background: radial-gradient(
    ellipse at 50% 37%,
    #2b2119,
    #171412 60%,
    #11100f 93%
  );
}
.billy-threshold .billy-threshold__drawing {
  position: absolute;
  width: 100%;
  height: 100%;
  color: #d8ad78;
  fill: none;
}
.billy-threshold .billy-threshold__drawing path {
  stroke: currentColor;
  stroke-width: 1;
  vector-effect: non-scaling-stroke;
  stroke-dasharray: 1;
  animation: threshold-engrave var(--engrave-duration)
    cubic-bezier(0.23, 1, 0.32, 1)
    calc(var(--threshold-offset, 0ms) + var(--engrave-start)) both;
}
.billy-threshold .billy-threshold__structure {
  --engrave-duration: 1380ms;
  --engrave-start: 45ms;
  opacity: 0.77;
}
.billy-threshold .billy-threshold__depth {
  --engrave-duration: 1580ms;
  --engrave-start: 245ms;
  opacity: 0.55;
}
.billy-threshold .billy-threshold__beyond {
  --engrave-duration: 1700ms;
  --engrave-start: 470ms;
  opacity: 0.29;
}
.billy-threshold .billy-threshold__light {
  --engrave-duration: 1100ms;
  --engrave-start: 720ms;
  color: #f5cf94;
  opacity: 0.9;
  filter: drop-shadow(0 0 5px #d39451);
}
.billy-threshold .billy-threshold__caption {
  isolation: isolate;
  margin: auto auto clamp(22px, 8svh, 82px);
  width: min(100% - 2rem, 38rem);
  position: relative;
  padding: 0.6rem 0;
  text-align: center;
}
.billy-threshold .billy-threshold__caption::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: -20% -14%;
  background: radial-gradient(
    ellipse,
    #161311 33%,
    #161311dc 56%,
    transparent 75%
  );
}
.billy-threshold .billy-threshold__chapter,
.billy-threshold .billy-threshold__title,
.billy-threshold .billy-threshold__invitation,
.billy-threshold .billy-threshold__status {
  margin: 0;
}
.billy-threshold .billy-threshold__chapter {
  color: #e0b780;
  font-size: 0.68rem;
  letter-spacing: 0.21em;
  text-transform: uppercase;
}
.billy-threshold .billy-threshold__title {
  margin-top: 0.45rem;
  font:
    400 clamp(1.8rem, 4.2vw, 4.55rem) / 1.02 var(--font-serif),
    Georgia,
    serif;
  text-wrap: balance;
}
.billy-threshold .billy-threshold__invitation {
  margin: 0.8rem auto 0;
  max-width: 36ch;
  color: #eadac6;
  font:
    400 clamp(1rem, 1.65vw, 1.4rem) / 1.28 var(--font-serif),
    Georgia,
    serif;
  text-wrap: balance;
}
.billy-threshold .billy-threshold__status {
  margin-top: clamp(0.65rem, 2.8svh, 1.35rem);
  color: #e0b780;
  font-size: 0.72rem;
  letter-spacing: 0.055em;
  line-height: 1.45;
}
.billy-threshold .billy-threshold__status[data-threshold-status]::before {
  content: "";
  display: inline-block;
  width: 1.25rem;
  height: 1px;
  margin-inline-end: 0.5rem;
  vertical-align: middle;
  background: currentColor;
  animation: threshold-breathe 2.8s ease-in-out infinite alternate;
}
.billy-threshold[data-studio-threshold="revealing"] {
  animation: threshold-reveal 550ms cubic-bezier(0.2, 0.75, 0.28, 1) both;
}
.billy-threshold[data-studio-threshold="revealing"] .billy-threshold__status::before {
  animation: none;
}
@keyframes threshold-engrave {
  from {
    stroke-dashoffset: 1;
  }
  to {
    stroke-dashoffset: 0;
  }
}
@keyframes threshold-breathe {
  from {
    opacity: 0.42;
  }
  to {
    opacity: 1;
  }
}
@keyframes threshold-reveal {
  to {
    opacity: 0;
    visibility: hidden;
  }
}
@media (orientation: portrait) {
  .billy-threshold .billy-threshold__drawing {
    inset-block: 0;
    margin-block: auto;
    height: min(100%, 105vw);
    transform: scale(0.965);
  }
  .billy-threshold .billy-threshold__caption {
    margin-bottom: clamp(28px, 8svh, 90px);
  }
}
@media (max-height: 450px) {
  .billy-threshold .billy-threshold__caption {
    margin-bottom: 10px;
  }
  .billy-threshold .billy-threshold__title {
    font-size: clamp(1.45rem, 3.1vw, 2.55rem);
  }
  .billy-threshold .billy-threshold__invitation {
    margin-top: 0.38rem;
  }
}
@media (prefers-reduced-motion: reduce) {
  .billy-threshold .billy-threshold__drawing path,
  .billy-threshold .billy-threshold__status[data-threshold-status]::before {
    animation: none;
  }
  .billy-threshold[data-studio-threshold="revealing"] {
    animation: none;
    visibility: hidden;
  }
}
`;
