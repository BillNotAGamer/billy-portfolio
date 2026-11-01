type SectionIntroProps = {
  eyebrow: string;
  title: string;
  intro?: string;
  id?: string;
};

export function SectionIntro({ eyebrow, title, intro, id }: SectionIntroProps) {
  return (
    <header className="section-intro">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id}>{title}</h2>
      {intro ? <p className="section-intro__copy">{intro}</p> : null}
    </header>
  );
}
