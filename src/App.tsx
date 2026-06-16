import {
  Atom,
  BookOpen,
  ChevronRight,
  Dna,
  FlaskConical,
  Flower2,
  Gem,
  Microscope,
  RefreshCcw,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState, type CSSProperties } from 'react';

type Base = 'A' | 'T' | 'C' | 'G';
type RnaBase = 'A' | 'U' | 'C' | 'G';
type LabMode = 'dna' | 'genes';
type TraitKey = 'peas' | 'flower' | 'eyes';
type CustomStyle = CSSProperties & Record<`--${string}`, string>;

type Trait = {
  key: TraitKey;
  name: string;
  context: string;
  dominant: string;
  recessive: string;
  dominantSymbol: string;
  recessiveSymbol: string;
  genotypes: string[];
  parentA: string;
  parentB: string;
  insight: string;
};

const baseColors: Record<Base | RnaBase, string> = {
  A: '#4fd1c5',
  T: '#f97316',
  C: '#8b5cf6',
  G: '#22c55e',
  U: '#f43f5e',
};

const complement: Record<Base, Base> = {
  A: 'T',
  T: 'A',
  C: 'G',
  G: 'C',
};

const transcription: Record<Base, RnaBase> = {
  A: 'U',
  T: 'A',
  C: 'G',
  G: 'C',
};

const aminoAcids: Record<string, { short: string; name: string; note: string }> = {
  AUG: { short: 'Met', name: 'Metionin', note: 'Startsignal' },
  UUU: { short: 'Phe', name: 'Fenylalanin', note: 'Bygger protein' },
  UUC: { short: 'Phe', name: 'Fenylalanin', note: 'Samme aminosyre som UUU' },
  GCU: { short: 'Ala', name: 'Alanin', note: 'Stabil byggestein' },
  GCC: { short: 'Ala', name: 'Alanin', note: 'Stabil byggestein' },
  GAA: { short: 'Glu', name: 'Glutaminsyre', note: 'Ladet aminosyre' },
  GAG: { short: 'Glu', name: 'Glutaminsyre', note: 'Ladet aminosyre' },
  UGG: { short: 'Trp', name: 'Tryptofan', note: 'Sjelden aminosyre' },
  CAA: { short: 'Gln', name: 'Glutamin', note: 'Polar byggestein' },
  CAG: { short: 'Gln', name: 'Glutamin', note: 'Polar byggestein' },
  AAA: { short: 'Lys', name: 'Lysin', note: 'Basisk aminosyre' },
  AAG: { short: 'Lys', name: 'Lysin', note: 'Basisk aminosyre' },
  UAA: { short: 'Stopp', name: 'Stoppkodon', note: 'Avslutter proteinet' },
  UAG: { short: 'Stopp', name: 'Stoppkodon', note: 'Avslutter proteinet' },
  UGA: { short: 'Stopp', name: 'Stoppkodon', note: 'Avslutter proteinet' },
};

const sampleSequences: { name: string; sequence: Base[]; story: string }[] = [
  {
    name: 'Start + egenskap',
    sequence: ['T', 'A', 'C', 'A', 'A', 'A', 'C', 'G', 'A', 'C', 'T', 'T'],
    story: 'Viser startkodon og flere vanlige aminosyrer.',
  },
  {
    name: 'Kort protein',
    sequence: ['T', 'A', 'C', 'C', 'G', 'A', 'C', 'C', 'T', 'A', 'C', 'T'],
    story: 'En liten oppskrift med tydelig kodonrytme.',
  },
  {
    name: 'Med stopp',
    sequence: ['T', 'A', 'C', 'C', 'C', 'A', 'A', 'T', 'T', 'G', 'C', 'G'],
    story: 'Inneholder et stoppkodon når mRNA leses.',
  },
];

const traits: Record<TraitKey, Trait> = {
  peas: {
    key: 'peas',
    name: 'Mendels erter: frøform',
    context: 'Runde frø er dominante over rynkete frø.',
    dominant: 'Rund',
    recessive: 'Rynkete',
    dominantSymbol: 'R',
    recessiveSymbol: 'r',
    genotypes: ['RR', 'Rr', 'rr'],
    parentA: 'Rr',
    parentB: 'Rr',
    insight: 'To friske bærere kan få avkom med recessiv egenskap fordi hvert avkom får ett allel fra hver forelder.',
  },
  flower: {
    key: 'flower',
    name: 'Mendels erteblomster',
    context: 'Lilla blomster er dominante over hvite blomster i dette klassiske eksempelet.',
    dominant: 'Lilla',
    recessive: 'Hvit',
    dominantSymbol: 'P',
    recessiveSymbol: 'p',
    genotypes: ['PP', 'Pp', 'pp'],
    parentA: 'PP',
    parentB: 'pp',
    insight: 'Når en homozygot dominant krysses med en homozygot recessiv, blir alle avkom heterozygote.',
  },
  eyes: {
    key: 'eyes',
    name: 'Øyefarge, forenklet modell',
    context: 'Brune øyne behandles her som dominante over blå, selv om ekte øyefarge styres av flere gener.',
    dominant: 'Brun',
    recessive: 'Blå',
    dominantSymbol: 'B',
    recessiveSymbol: 'b',
    genotypes: ['BB', 'Bb', 'bb'],
    parentA: 'Bb',
    parentB: 'bb',
    insight: 'Modellen er pedagogisk, ikke full biologi: virkelige øyenfarger påvirkes av mange gener og pigmentmengde.',
  },
};

function splitCodons(sequence: RnaBase[]) {
  const codons: string[] = [];
  for (let index = 0; index < sequence.length; index += 3) {
    codons.push(sequence.slice(index, index + 3).join(''));
  }
  return codons;
}

function gametes(genotype: string) {
  return genotype.split('');
}

function normalizeGenotype(genotype: string, dominantSymbol: string) {
  return genotype
    .split('')
    .sort((a) => (a === dominantSymbol ? -1 : 1))
    .join('');
}

export function App() {
  const [mode, setMode] = useState<LabMode>('dna');
  const [sequences, setSequences] = useState(sampleSequences);
  const [sampleIndex, setSampleIndex] = useState(0);
  const [activeBase, setActiveBase] = useState(0);
  const [traitKey, setTraitKey] = useState<TraitKey>('peas');
  const [parentA, setParentA] = useState(traits.peas.parentA);
  const [parentB, setParentB] = useState(traits.peas.parentB);

  const dna = sequences[sampleIndex].sequence;
  const pairedDna = dna.map((base) => complement[base]);
  const mrna = dna.map((base) => transcription[base]);
  const codons = splitCodons(mrna);
  const protein = codons.map((codon) => aminoAcids[codon] ?? { short: '?', name: 'Ukjent', note: 'Prøv en annen kombinasjon' });
  const trait = traits[traitKey];

  const punnett = useMemo(() => {
    const a = gametes(parentA);
    const b = gametes(parentB);
    return b.map((fromB) =>
      a.map((fromA) => normalizeGenotype(`${fromA}${fromB}`, trait.dominantSymbol)),
    );
  }, [parentA, parentB, trait.dominantSymbol]);

  const counts = useMemo(() => {
    const flat = punnett.flat();
    return flat.reduce<Record<string, number>>((acc, genotype) => {
      acc[genotype] = (acc[genotype] ?? 0) + 1;
      return acc;
    }, {});
  }, [punnett]);

  const dominantCount = punnett.flat().filter((genotype) => genotype.includes(trait.dominantSymbol)).length;
  const recessiveCount = 4 - dominantCount;

  function chooseTrait(nextTraitKey: TraitKey) {
    const nextTrait = traits[nextTraitKey];
    setTraitKey(nextTraitKey);
    setParentA(nextTrait.parentA);
    setParentB(nextTrait.parentB);
  }

  function mutateBase(nextBase: Base) {
    const updated = [...sequences[sampleIndex].sequence];
    updated[activeBase] = nextBase;
    setSequences((currentSequences) =>
      currentSequences.map((sample, index) =>
        index === sampleIndex ? { ...sample, sequence: updated } : sample,
      ),
    );
  }

  return (
    <main className="genetics-app">
      <section className="hero-band">
        <div className="hero-copy">
          <p className="eyebrow"><Sparkles size={16} /> Interaktiv genetikk-lab</p>
          <h1>Utforsk DNA, proteiner og arv med øynene først.</h1>
          <p>
            Bygg basepar, transkriber DNA til mRNA, les kodoner og test hvordan alleler fordeles i
            krysningsskjemaer.
          </p>
        </div>
        <div className="hero-visual" aria-hidden="true">
          {dna.map((base, index) => (
            <span
              className="hero-rung"
              style={{
                '--delay': `${index * 90}ms`,
                '--base-color': baseColors[base],
              } as CustomStyle}
              key={`${base}-${index}`}
            />
          ))}
        </div>
      </section>

      <nav className="lab-tabs" aria-label="Hoveddeler">
        <button className={mode === 'dna' ? 'active' : ''} onClick={() => setMode('dna')}>
          <Dna size={20} /> DNA og proteinsyntese
        </button>
        <button className={mode === 'genes' ? 'active' : ''} onClick={() => setMode('genes')}>
          <Flower2 size={20} /> Gener og krysningsskjema
        </button>
      </nav>

      {mode === 'dna' ? (
        <section className="lab-grid dna-lab">
          <div className="panel wide">
            <div className="panel-heading">
              <div>
                <p className="eyebrow"><Microscope size={15} /> DNA-modell</p>
                <h2>Baseparene låser seg sammen</h2>
              </div>
              <button className="icon-button" onClick={() => setSampleIndex((sampleIndex + 1) % sampleSequences.length)}>
                <RefreshCcw size={18} /> Ny sekvens
              </button>
            </div>

            <div className="sequence-picker">
                {sequences.map((sample, index) => (
                <button
                  key={sample.name}
                  className={sampleIndex === index ? 'selected' : ''}
                  onClick={() => {
                    setSampleIndex(index);
                    setActiveBase(0);
                  }}
                >
                  {sample.name}
                </button>
              ))}
            </div>

            <div className="helix-stage">
              <div className="strand left">
                {dna.map((base, index) => (
                  <button
                    key={`${base}-${index}-left`}
                    className={`base-token ${activeBase === index ? 'active' : ''}`}
                    style={{ '--base-color': baseColors[base] } as CustomStyle}
                    onClick={() => setActiveBase(index)}
                  >
                    {base}
                  </button>
                ))}
              </div>
              <div className="rungs">
                {dna.map((base, index) => (
                  <span
                    key={`${base}-${index}-rung`}
                    className={activeBase === index ? 'active' : ''}
                    style={{ '--base-color': baseColors[base] } as CustomStyle}
                  />
                ))}
              </div>
              <div className="strand right">
                {pairedDna.map((base, index) => (
                  <span
                    key={`${base}-${index}-right`}
                    className={`base-token ${activeBase === index ? 'active' : ''}`}
                    style={{ '--base-color': baseColors[base] } as CustomStyle}
                  >
                    {base}
                  </span>
                ))}
              </div>
            </div>

            <div className="mutation-dock">
              <div>
                <h3>Eksperimenter med base {activeBase + 1}</h3>
                <p>{sequences[sampleIndex].story} Endre én base og se mRNA/protein endre seg umiddelbart.</p>
              </div>
              <div className="base-buttons">
                {(['A', 'T', 'C', 'G'] as Base[]).map((base) => (
                  <button
                    key={base}
                    className={dna[activeBase] === base ? 'selected' : ''}
                    style={{ '--base-color': baseColors[base] } as CustomStyle}
                    onClick={() => mutateBase(base)}
                  >
                    {base}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="panel">
            <p className="eyebrow"><Atom size={15} /> Fra DNA til mRNA</p>
            <h2>Transkripsjon</h2>
            <div className="flow-line">
              <span>DNA</span>
              <ChevronRight />
              <span>mRNA</span>
              <ChevronRight />
              <span>Protein</span>
            </div>
            <div className="rna-strip">
              {mrna.map((base, index) => (
                <span
                  key={`${base}-${index}-rna`}
                  className={activeBase === index ? 'active' : ''}
                  style={{ '--base-color': baseColors[base] } as CustomStyle}
                >
                  {base}
                </span>
              ))}
            </div>
            <p className="teaching-note">
              I RNA brukes U i stedet for T. Ribosomet leser tre og tre baser som kodoner.
            </p>
          </div>

          <div className="panel protein-panel">
            <p className="eyebrow"><FlaskConical size={15} /> Proteinsyntese</p>
            <h2>Kodoner blir aminosyrer</h2>
            <div className="codon-grid">
              {codons.map((codon, index) => (
                <article key={`${codon}-${index}`} className={protein[index].short === 'Stopp' ? 'stop' : ''}>
                  <strong>{codon}</strong>
                  <span>{protein[index].short}</span>
                  <small>{protein[index].note}</small>
                </article>
              ))}
            </div>
            <div className="protein-chain">
              {protein.map((acid, index) => (
                <span key={`${acid.short}-${index}`}>{acid.short}</span>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="lab-grid gene-lab">
          <div className="panel wide">
            <div className="panel-heading">
              <div>
                <p className="eyebrow"><BookOpen size={15} /> Arv i praksis</p>
                <h2>Krysningsskjema</h2>
              </div>
            </div>

            <div className="trait-tabs">
              {(Object.values(traits) as Trait[]).map((item) => (
                <button
                  key={item.key}
                  className={traitKey === item.key ? 'selected' : ''}
                  onClick={() => chooseTrait(item.key)}
                >
                  {item.key === 'eyes' ? <Gem size={18} /> : <Flower2 size={18} />}
                  {item.name}
                </button>
              ))}
            </div>

            <div className="parent-controls">
              <label>
                Forelder 1
                <select value={parentA} onChange={(event) => setParentA(event.target.value)}>
                  {trait.genotypes.map((genotype) => (
                    <option key={genotype} value={genotype}>{genotype}</option>
                  ))}
                </select>
              </label>
              <label>
                Forelder 2
                <select value={parentB} onChange={(event) => setParentB(event.target.value)}>
                  {trait.genotypes.map((genotype) => (
                    <option key={genotype} value={genotype}>{genotype}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="punnett-wrap">
              <div className="punnett-label top">
                {gametes(parentA).map((allele, index) => <span key={`${allele}-${index}`}>{allele}</span>)}
              </div>
              <div className="punnett-label side">
                {gametes(parentB).map((allele, index) => <span key={`${allele}-${index}`}>{allele}</span>)}
              </div>
              <div className="punnett-square">
                {punnett.flat().map((genotype, index) => (
                  <div key={`${genotype}-${index}`} className={genotype.includes(trait.dominantSymbol) ? 'dominant' : 'recessive'}>
                    <strong>{genotype}</strong>
                    <span>{genotype.includes(trait.dominantSymbol) ? trait.dominant : trait.recessive}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="panel">
            <p className="eyebrow"><Sparkles size={15} /> Fenotype</p>
            <h2>{trait.name}</h2>
            <p className="trait-context">{trait.context}</p>
            <div className="ratio-bars">
              <div>
                <span>{trait.dominant}</span>
                <strong>{dominantCount}/4</strong>
                <meter min="0" max="4" value={dominantCount} />
              </div>
              <div>
                <span>{trait.recessive}</span>
                <strong>{recessiveCount}/4</strong>
                <meter min="0" max="4" value={recessiveCount} />
              </div>
            </div>
            <p className="teaching-note">{trait.insight}</p>
          </div>

          <div className="panel">
            <p className="eyebrow"><Dna size={15} /> Genotype</p>
            <h2>Fordeling</h2>
            <div className="genotype-list">
              {trait.genotypes.map((genotype) => (
                <div key={genotype}>
                  <span>{genotype}</span>
                  <strong>{counts[genotype] ?? 0}/4</strong>
                </div>
              ))}
            </div>
            <div className="concept-card">
              <h3>Huskeregel</h3>
              <p>Store bokstaver viser dominante alleler. Små bokstaver viser recessive alleler.</p>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
