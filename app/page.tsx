import { Header } from "@/components/Header";
import { Ecg } from "@/components/Logo";
import { Foto, hasImage } from "@/components/Foto";
import { AdmissionForm } from "@/components/AdmissionForm";
import { MobileBar, Profiles, RevealObserver, Symptoms, Tuesday, WhatsAppButton } from "@/components/Interactive";
import {
  IconArrow,
  IconCamera,
  IconCheck,
  IconHandshake,
  IconMagnifier,
  IconMegaphone,
  IconPeople,
  IconPlus,
  IconShield,
  IconSpark,
  IconWhatsApp,
} from "@/components/icons";
import { PROFILES, SITE, waLink } from "@/lib/site";

function Eyebrow({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="eyebrow">
      <span className="eyebrow__n">{n}</span> · {children}
    </p>
  );
}

const TICKER = [
  "Consulta de admisión sin costo",
  "Compra directa al desarrollador",
  "Proyectos revisados con números claros",
  "Cenas entre colegas",
  "Sesiones fiscales para médicos",
  "Generación Fundadora: 30 lugares",
  "Admisión por invitación",
];

const FAQ = [
  {
    q: "¿El club administra o recibe mi dinero?",
    a: "No. Doctors Investing Club es una comunidad educativa y de networking. No capta, no junta y no administra dinero. Cada compra es directa entre tú y el desarrollador, con tu propio contrato.",
  },
  {
    q: "¿Cuánto cuesta entrar?",
    a: "La consulta de admisión no tiene costo. Entras como Member al invertir en un proyecto seleccionado por el club, con el plan de pagos que ofrece cada desarrollador.",
  },
  {
    q: "¿Tengo que invertir para ir a la conferencia?",
    a: "No. La conferencia Diagnóstico Patrimonial del Médico es para aprender. Aprender no te compromete a invertir; invertir siempre es tu decisión.",
  },
  {
    q: "¿Cómo gana dinero Legacy Capital?",
    a: "Legacy Capital actúa como comercializador y puede recibir una comisión pagada por el desarrollador, no por ti. Te lo decimos abiertamente desde la primera consulta.",
  },
  {
    q: "¿El club garantiza rendimientos?",
    a: "No. Ningún proyecto tiene rendimientos garantizados. Te presentamos números claros, contrato y visita a obra para que decidas con información, y si quieres, con la segunda opinión de tu asesor.",
  },
  {
    q: "¿Por qué Baja California?",
    a: "Turismo médico, cercanía con San Diego y desarrollos frente al Pacífico. Es donde ejerces, donde conoces el mercado y donde puedes visitar tu inversión.",
  },
  {
    q: "Soy médico en San Diego o extranjero. ¿Puedo entrar?",
    a: "Sí, si tienes vínculo con Baja California. Si eres extranjero, la compra se hace con la estructura correcta (por ejemplo, fideicomiso bancario) y te guiamos en español o inglés.",
  },
  {
    q: "¿Qué pasa con mis datos?",
    a: "Los usamos solo para agendar tu consulta y darte seguimiento. No los compartimos con desarrolladores sin tu consentimiento expreso. Consulta el aviso de privacidad.",
  },
];

export default function Home() {
  const heroM = hasImage("hero-movil.jpg");
  const heroD = hasImage("hero-escritorio.jpg");
  const logo = hasImage("logo-oscuro.png") ? "/img/logo-oscuro.png" : undefined;

  const profileMedia = Object.fromEntries(
    PROFILES.map((p) => [
      p.id,
      <Foto
        key={p.id}
        name={p.image}
        alt={p.label}
        sizes="(min-width: 820px) 40vw, 100vw"
        fallback={
          <div className="profile__art" aria-hidden="true">
            <b>Dr.</b>
          </div>
        }
      />,
    ]),
  );

  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <Header logoSrc={logo} />

      <main id="contenido">
        {/* ---------------- HERO ---------------- */}
        <section id="inicio" className="hero" aria-labelledby="hero-t">
          <div className="hero__bg">
            <div className="hero__art" />
            <div className="hero__grid" />
            {heroM && (
              <div className="hero__photo--m" style={{ position: "absolute", inset: 0 }}>
                <Foto name="hero-movil.jpg" alt="" priority sizes="100vw" position="center bottom" fallback={null} />
              </div>
            )}
            {heroD && (
              <div className="hero__photo--d" style={{ position: "absolute", inset: 0 }}>
                <Foto name="hero-escritorio.jpg" alt="" priority sizes="100vw" position="right center" fallback={null} />
              </div>
            )}
          </div>
          {(heroM || heroD) && <div className="hero__shade" />}

          <div className="wrap hero__inner">
            <div className="hero__copy">
              <p className="hero__kicker">
                <span className="dot-live" aria-hidden="true" /> Club privado de médicos que invierten en Baja California
              </p>
              <h1 id="hero-t" className="display h1">
                Pasaste tu vida cuidando la salud de otros.
              </h1>
              <p className="hero__sub">Ahora cuida la de tu patrimonio.</p>
              <Ecg />
              <p className="hero__text">
                El primer club en México donde los médicos aprenden a invertir, compran bienes raíces seleccionados y construyen patrimonio
                entre colegas. Sin hacerlo solos.
              </p>
              <div className="hero__ctas">
                <a className="btn btn--gold" href="#admision">
                  Solicitar mi consulta de admisión <IconArrow />
                </a>
                <WhatsAppButton place="hero" className="btn btn--ghost-dark" label="Hablar con Fran" />
              </div>
              <ul className="trust">
                <li>
                  <IconShield /> El club nunca toca tu dinero
                </li>
                <li>
                  <IconShield /> Compras directo al desarrollador
                </li>
                <li>
                  <IconShield /> Consulta de admisión sin costo
                </li>
              </ul>
            </div>

            <aside className="chart" aria-label="Expediente patrimonial de ejemplo">
              <div className="chart__top">
                <span className="chart__title">Expediente patrimonial</span>
                <span className="chart__no">Gen. Fundadora · 2026</span>
              </div>
              <dl>
                <div className="chart__row">
                  <dt>Paciente</dt>
                  <dd>Dr(a). con 10+ años cuidando a otros</dd>
                </div>
                <div className="chart__row">
                  <dt>Motivo</dt>
                  <dd>Ingreso que depende de seguir operando</dd>
                </div>
                <div className="chart__row">
                  <dt>Diagnóstico</dt>
                  <dd>Patrimonio en reposo</dd>
                </div>
                <div className="chart__row">
                  <dt>
                    <span className="chart__rx">℞</span>
                  </dt>
                  <dd>Invertir entre colegas, en proyectos revisados, con compra directa.</dd>
                </div>
              </dl>
              <div className="chart__sign">
                <span>
                  <span className="chart__signature">F. Morishita</span>
                  <br />
                  Anfitrión del club
                </span>
                <span>Admisión por invitación</span>
              </div>
              <div className="chart__stamp" aria-hidden="true">
                <span>
                  <b>{SITE.founders}</b>
                  lugares fundadores
                </span>
              </div>
            </aside>
          </div>
        </section>

        <div className="ticker" aria-hidden="true">
          <div className="ticker__track">
            {[0, 1].map((k) => (
              <span key={k}>
                {TICKER.map((t) => (
                  <span key={t}>
                    {t} <i>✦</i>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {/* ---------------- 01 SÍNTOMAS ---------------- */}
        <section id="sintomas" className="section" aria-labelledby="sintomas-t">
          <div className="wrap split">
            <div className="head sticky-col reveal" style={{ marginBottom: 0 }}>
              <Eyebrow n="01">Síntomas</Eyebrow>
              <h2 id="sintomas-t" className="display h2">
                Antes de recetar, revisamos. ¿Cuáles te pasan?
              </h2>
              <p className="lead">
                Nadie te enseñó finanzas en la carrera. Toca los síntomas que reconozcas: en un minuto sabrás si tu patrimonio necesita
                consulta.
              </p>
            </div>
            <div className="reveal">
              <Symptoms />
            </div>
          </div>
        </section>

        {/* ---------------- 02 HISTORIA ---------------- */}
        <section id="historia" className="section section--dark" aria-labelledby="historia-t">
          <div className="wrap split split--even">
            <div className="reveal">
              <div className="head" style={{ marginBottom: 28 }}>
                <Eyebrow n="02">Historia clínica</Eyebrow>
                <h2 id="historia-t" className="display h2">
                  Un martes cualquiera.
                </h2>
                <p className="lead">El mismo día, dos versiones. Cambia el interruptor y compara.</p>
              </div>
              <Tuesday />
            </div>
            <div className="reveal">
              <div className="photo-frame" style={{ aspectRatio: "4 / 5" }}>
                <Foto
                  name="guardia.jpg"
                  alt="Médico cansado al final de su guardia, revisando su teléfono en un pasillo de hospital"
                  sizes="(min-width: 960px) 45vw, 100vw"
                  fallback={
                    <div className="night" aria-hidden="true">
                      <div className="night__phone">
                        <div className="night__clock">22:40</div>
                        <div className="night__date">martes</div>
                        <div className="night__notif">
                          <b>Banco</b>
                          Saldo disponible: sin movimientos desde ayer.
                        </div>
                        <div className="night__notif">
                          <b>Hospital</b>
                          Guardia de mañana confirmada, 7:00.
                        </div>
                        <div className="night__notif night__notif--gold">
                          <b>Doctors Investing Club</b>
                          Avance de obra: tu casa en Ensenada subió otro piso.
                        </div>
                      </div>
                      <p className="night__caption">El dinero quieto no se cura solo.</p>
                    </div>
                  }
                />
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 03 FRAN ---------------- */}
        <section id="anfitrion" className="section" aria-labelledby="fran-t">
          <div className="wrap host">
            <div className="host__photo reveal">
              <Foto
                name="fran-retrato.jpg"
                alt="Fran Morishita, fundador de Doctors Investing Club"
                sizes="(min-width: 900px) 40vw, 100vw"
                position="center top"
                fallback={
                  <div className="host__mono" aria-hidden="true">
                    <div>
                      <b>FM</b>
                      <span>Fran Morishita</span>
                    </div>
                  </div>
                }
              />
              <a className="host__badge" href={waLink()} target="_blank" rel="noopener">
                <span style={{ flex: 1 }}>
                  <strong>Fran Morishita</strong>
                  <span className="online">Respondo el mismo día</span>
                </span>
                <span className="host__wa" aria-hidden="true">
                  <IconWhatsApp />
                </span>
                <span className="sr-only">Escribirle por WhatsApp</span>
              </a>
            </div>
            <div className="host__copy reveal">
              <Eyebrow n="03">Tu anfitrión</Eyebrow>
              <h2 id="fran-t" className="display h2">
                Hola, soy Fran Morishita. Te acompaño de la conferencia a las llaves.
              </h2>
              <p className="lead">
                Soy asesor inmobiliario en Baja California y consultor de marketing con inteligencia artificial. Creé Doctors Investing Club
                dentro de Legacy Capital para responder tres preguntas que la carrera de medicina nunca contestó: dónde invertir, cómo ordenar
                tus impuestos y cómo atraer más pacientes.
              </p>
              <p className="lead">Selecciono los proyectos, los reviso con el desarrollador y te los presento con números claros. Tú decides.</p>
              <ol className="mini-steps">
                <li>
                  <b>1</b> Me escribes o solicitas tu consulta de admisión
                </li>
                <li>
                  <b>2</b> Hablamos 20 minutos sobre tus metas
                </li>
                <li>
                  <b>3</b> Te invito a la conferencia y a la mesa del club
                </li>
              </ol>
              <div className="btn-row">
                <WhatsAppButton place="fran" />
                <a className="btn btn--ghost" href="#admision">
                  Solicitar admisión
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 04 DIAGNÓSTICO ---------------- */}
        <section id="diagnostico" className="section section--mist" aria-labelledby="dx-t">
          <div className="wrap">
            <div className="head reveal">
              <Eyebrow n="04">Diagnóstico</Eyebrow>
              <h2 id="dx-t" className="display h2">
                En Estados Unidos los médicos ya invierten juntos. En México no existía un club así.
              </h2>
            </div>
            <div className="compare reveal">
              <div className="compare__card compare__card--us">
                <span className="compare__flag">Estados Unidos</span>
                <p className="display h3">Clubes y comunidades de médicos inversionistas.</p>
                <p>Colegas que comparten proyectos, números y experiencia. Invertir en grupo es parte de la cultura médica.</p>
              </div>
              <div className="compare__card compare__card--mx">
                <span className="compare__flag">México · hasta hoy</span>
                <p className="display h3">Cada médico, solo, con su ahorro en el banco.</p>
                <p>Doctors Investing Club nace en Baja California para que inviertas acompañado, con información clara.</p>
              </div>
            </div>
            <div className="pillars reveal">
              <div className="pillar">
                <span className="pillar__icon">
                  <IconHandshake />
                </span>
                <h3>Compras directo</h3>
                <p>Firmas con el desarrollador. El club nunca toca tu dinero y el contrato es tuyo.</p>
              </div>
              <div className="pillar">
                <span className="pillar__icon">
                  <IconMagnifier />
                </span>
                <h3>Proyectos revisados</h3>
                <p>Solo llega a la mesa lo que pasó el filtro de desarrollador, contrato y números.</p>
              </div>
              <div className="pillar">
                <span className="pillar__icon">
                  <IconPeople />
                </span>
                <h3>Entre colegas</h3>
                <p>Médicos de varias especialidades que ya hicieron lo que tú estás pensando.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 05 PERFILES ---------------- */}
        <section id="perfiles" className="section" aria-labelledby="perfiles-t">
          <div className="wrap">
            <div className="head reveal">
              <Eyebrow n="05">Perfiles</Eyebrow>
              <h2 id="perfiles-t" className="display h2">
                ¿Qué tipo de médico eres?
              </h2>
              <p className="lead">Cada especialidad llega al club con un dolor distinto. Elige el tuyo.</p>
            </div>
            <div className="reveal">
              <Profiles media={profileMedia} />
            </div>
          </div>
        </section>

        {/* ---------------- 06 TRATAMIENTO ---------------- */}
        <section id="tratamiento" className="section section--white" aria-labelledby="tx-t">
          <div className="wrap">
            <div className="head reveal">
              <Eyebrow n="06">Tratamiento</Eyebrow>
              <h2 id="tx-t" className="display h2">
                De la primera conferencia a tus llaves.
              </h2>
              <p className="lead">Cuatro pasos. En cada uno decides tú, y en ninguno vas solo.</p>
            </div>
            <ol className="steps reveal">
              <li className="step">
                <span className="step__n">1</span>
                <div className="step__body">
                  <span className="step__tag">Aprendes</span>
                  <h3>Conferencia</h3>
                  <p>Diagnóstico Patrimonial del Médico: impuestos, patrimonio, marketing e IA, y un proyecto real con sus números.</p>
                </div>
              </li>
              <li className="step">
                <span className="step__n">2</span>
                <div className="step__body">
                  <span className="step__tag">Te conocemos</span>
                  <h3>Consulta de admisión</h3>
                  <p>Veinte minutos para conocer tus metas y tu perfil de inversionista. Sin costo.</p>
                </div>
              </li>
              <li className="step">
                <span className="step__n">3</span>
                <div className="step__body">
                  <span className="step__tag">Lo ves con tus ojos</span>
                  <h3>Visita a obra</h3>
                  <p>En grupo, con el desarrollador, para ver dónde inviertes antes de firmar.</p>
                </div>
              </li>
              <li className="step">
                <span className="step__n">4</span>
                <div className="step__body">
                  <span className="step__tag">Decides</span>
                  <h3>Compra directa</h3>
                  <p>Firmas con el desarrollador. Y desde ese día, eres miembro del club.</p>
                </div>
              </li>
            </ol>

            <div className="conf reveal">
              <div className="conf__info">
                <span className="eyebrow">Conferencia 1</span>
                <h3 className="display h2" style={{ fontSize: "clamp(32px, 4.6vw, 48px)" }}>
                  Diagnóstico Patrimonial del Médico.
                </h3>
                <p className="lead">
                  Una noche para entender cómo tributa un médico, por qué los bienes raíces y cómo invertir sin hacerlo solo. Con cena,
                  entre colegas.
                </p>
                <div className="conf__meta">
                  <span className="tag">Presencial · Tijuana</span>
                  <span className="tag">25 a 40 médicos</span>
                  <span className="tag">2.5 horas</span>
                  <span className="tag">Cena incluida</span>
                </div>
                <div className="btn-row" style={{ marginTop: 6 }}>
                  <a className="btn btn--gold" href="#admision">
                    Quiero mi lugar en la conferencia
                  </a>
                </div>
              </div>
              <div className="conf__agenda">
                <ol className="agenda" aria-label="Agenda de la conferencia">
                  <li>
                    <time>0:00</time>
                    <span>
                      <strong>Recepción.</strong> Coctel, pin de invitado y networking.
                    </span>
                  </li>
                  <li>
                    <time>0:20</time>
                    <span>
                      <strong>Apertura.</strong> El manifiesto del club y el problema del médico.
                    </span>
                  </li>
                  <li>
                    <time>0:35</time>
                    <span>
                      <strong>Charla fiscal.</strong> Cómo tributa un médico y errores comunes, con contador invitado.
                    </span>
                  </li>
                  <li>
                    <time>1:00</time>
                    <span>
                      <strong>Charla patrimonial.</strong> Por qué bienes raíces y cómo invertir sin hacerlo solo.
                    </span>
                  </li>
                  <li>
                    <time>1:25</time>
                    <span>
                      <strong>Bonus.</strong> Marketing e IA para tu consulta.
                    </span>
                  </li>
                  <li>
                    <time>1:45</time>
                    <span>
                      <strong>Caso real.</strong> Un proyecto de Baja California con números claros.
                    </span>
                  </li>
                  <li>
                    <time>2:15</time>
                    <span>
                      <strong>Cena.</strong> Mesas que mezclan especialidades.
                    </span>
                  </li>
                </ol>
              </div>
            </div>

            {["conferencia.jpg", "visita-obra.jpg", "cena-club.jpg"].some(hasImage) && (
            <div className="gallery" role="list" aria-label="La vida del club">
              {[
                { f: "conferencia.jpg", t: "La conferencia", d: "Aprender entre colegas." },
                { f: "visita-obra.jpg", t: "La visita a obra", d: "Ver antes de decidir." },
                { f: "cena-club.jpg", t: "La cena del club", d: "Valle de Guadalupe, entre amigos." },
              ].map((g) => (
                <figure key={g.f} role="listitem" className="reveal">
                  <div className="gallery__img">
                    <Foto
                      name={g.f}
                      alt={g.t}
                      sizes="(min-width: 960px) 33vw, 82vw"
                      fallback={
                        <div className="gallery__ph" aria-hidden="true">
                          <IconCamera />
                        </div>
                      }
                    />
                  </div>
                  <figcaption>
                    <b>{g.t}.</b> {g.d}
                  </figcaption>
                </figure>
              ))}
            </div>
            )}
          </div>
        </section>

        {/* ---------------- 07 RECETA ---------------- */}
        <section id="receta" className="section section--dark" aria-labelledby="rx-t">
          <div className="wrap split split--even">
            <div className="reveal">
              <div className="head" style={{ marginBottom: 20 }}>
                <Eyebrow n="07">Receta</Eyebrow>
                <h2 id="rx-t" className="display h2">
                  Lo que recibes como miembro.
                </h2>
              </div>
              <ul className="rx-list">
                {[
                  ["Acceso anticipado", "a proyectos seleccionados, con precio de preventa preferente."],
                  ["Sesiones privadas", "fiscales, patrimoniales y legales pensadas para médicos."],
                  ["Visitas a obra", "en grupo, con el desarrollador."],
                  ["Cenas del club", "pequeñas y entre colegas."],
                  ["Reporte trimestral", "de tus inversiones y del mercado."],
                  ["Tarjeta de miembro", "y el título de Miembro Fundador para siempre, si entras en la primera generación."],
                ].map(([a, b]) => (
                  <li key={a}>
                    <IconCheck size={18} />
                    <p>
                      <strong>{a}</strong> <span>{b}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="reveal" style={{ display: "grid", gap: 28, alignContent: "start" }}>
              <div className="card-stage">
                {hasImage("tarjeta-membresia.png") ? (
                  <div style={{ position: "relative", width: "min(100%, 460px)", aspectRatio: "1200 / 760" }}>
                    <Foto name="tarjeta-membresia.png" alt="Tarjeta de miembro fundador de Doctors Investing Club" sizes="460px" fallback={null} />
                  </div>
                ) : (
                  <div className="mcard" role="img" aria-label="Tarjeta de miembro fundador de Doctors Investing Club">
                    <div className="mcard__top">
                      <span className="mcard__brand">
                        Doctors Investing Club
                        <small>by Legacy Capital</small>
                      </span>
                      <span className="mcard__chip" />
                    </div>
                    <div>
                      <div className="mcard__rank">Founding Member</div>
                      <div className="mcard__name">Dra. Tu Nombre</div>
                    </div>
                    <div className="mcard__bottom">
                      <span>Baja California</span>
                      <span>Est. 2026 · Nº 01/30</span>
                    </div>
                  </div>
                )}
              </div>
              <div className="bonus">
                <span className="bonus__tag">
                  <IconPlus size={14} /> Incluido para tu consulta
                </span>
                <p className="display h3">Haz crecer tu práctica, no solo tu patrimonio.</p>
                <div className="bonus__item">
                  <span className="bonus__ic">
                    <IconMegaphone />
                  </span>
                  <p>
                    <strong>Marketing médico</strong>
                    Redes, anuncios y marca personal para atraer pacientes, incluido el de turismo médico.
                  </p>
                </div>
                <div className="bonus__item">
                  <span className="bonus__ic">
                    <IconSpark />
                  </span>
                  <p>
                    <strong>Inteligencia artificial</strong>
                    Agenda, seguimiento a pacientes y respuestas por WhatsApp en automático.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- 08 RANGOS ---------------- */}
        <section id="rangos" className="section" aria-labelledby="rangos-t">
          <div className="wrap">
            <div className="head reveal">
              <Eyebrow n="08">Rangos</Eyebrow>
              <h2 id="rangos-t" className="display h2">
                Tu rango dentro del club.
              </h2>
              <p className="lead">
                Cada colega que invitas y se une te sube de nivel. Se reconoce con estatus y experiencias, nunca con comisiones.
              </p>
            </div>
            <ol className="ranks reveal" aria-label="Rangos del club">
              {[
                { n: "Member", r: "Al invertir", d: "Todos los beneficios del club." },
                { n: "Fellow", r: "2 colegas", d: "Cena de maridaje en Valle de Guadalupe." },
                { n: "Attending", r: "5 colegas", d: "Proyectos exclusivos y un fin de semana en un desarrollo." },
                { n: "Embajador", r: "10 colegas", d: "Asiento en el consejo y anfitrión de cenas en tu ciudad." },
                { n: "Chief", r: "20 colegas o más", d: "Viaje anual del club y tu nombre en el muro de fundadores." },
              ].map((x, i) => (
                <li key={x.n} className={`rank${i === 4 ? " rank--chief" : ""}`} style={{ ["--i" as string]: i }}>
                  <span className="rank__lvl">Nivel {i + 1}</span>
                  <span className="rank__name">{x.n}</span>
                  <span className="rank__req">{x.r}</span>
                  <p>{x.d}</p>
                </li>
              ))}
            </ol>
            <p className="ranks-note reveal">
              <IconShield />
              Recompensas solo en especie. No hay pagos en efectivo ni porcentajes por invitar colegas.
            </p>
          </div>
        </section>

        {/* ---------------- 09 SEGUNDA OPINIÓN ---------------- */}
        <section id="objeciones" className="section section--mist" aria-labelledby="op-t">
          <div className="wrap">
            <div className="head reveal">
              <Eyebrow n="09">Segunda opinión</Eyebrow>
              <h2 id="op-t" className="display h2">
                Invertir no debería darte miedo.
              </h2>
              <p className="lead">Las dudas que más escuchamos de colegas antes de entrar, y lo que hacemos con cada una.</p>
            </div>
            <div className="opinions">
              {[
                ["¿Y si es un fraude?", "No le das dinero al club. Firmas directo con el desarrollador, visitas la obra y el contrato es tuyo."],
                ["No tengo tiempo.", "El club filtra los proyectos por ti. La decisión cabe en una cena o en una llamada de veinte minutos."],
                ["Ya tengo asesor financiero.", "Perfecto, que revise los números. Aquí sumas comunidad, acceso anticipado y colegas que ya invirtieron."],
                ["No sé si es buen momento.", "Empieza por la conferencia. Aprender no te compromete a invertir."],
                ["Pago demasiados impuestos.", "Sesiones con contadores especialistas en médicos y un mapa claro de decisiones fiscales."],
                ["Me da miedo equivocarme solo.", "No lo haces solo: inviertes junto a colegas que ya recorrieron el camino y te cuentan cómo les fue."],
              ].map(([q, a]) => (
                <article key={q} className="op reveal">
                  <p className="op__q">{q}</p>
                  <p className="op__a">
                    <b>Lo que hacemos:</b> {a}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- 10 ADMISIÓN ---------------- */}
        <section id="admision" className="section" aria-labelledby="adm-t">
          <div className="wrap split">
            <div className="head sticky-col reveal" style={{ marginBottom: 0 }}>
              <Eyebrow n="10">Admisión</Eyebrow>
              <h2 id="adm-t" className="display h2">
                No cualquiera llega a ser médico. No cualquiera entra al club.
              </h2>
              <ol className="reqs">
                <li>
                  <b>1</b> Cédula profesional verificada
                </li>
                <li>
                  <b>2</b> Invitación de un miembro o de Fran
                </li>
                <li>
                  <b>3</b> Consulta de admisión de 20 minutos
                </li>
                <li>
                  <b>4</b> Firma del código de miembro
                </li>
              </ol>
              <p className="founders">
                <strong>Generación Fundadora:</strong> {SITE.founders} médicos en {SITE.region}. Quedan como Miembros Fundadores para siempre.
              </p>
              <div aria-hidden="true">
                <div className="seats">
                  {Array.from({ length: SITE.founders }, (_, i) => (
                    <span key={i} />
                  ))}
                </div>
              </div>
              <p className="seats-label">{SITE.founders} lugares fundadores</p>
            </div>
            <div className="reveal">
              <AdmissionForm />
            </div>
          </div>
        </section>

        {/* ---------------- 11 PREGUNTAS ---------------- */}
        <section id="preguntas" className="section section--white" aria-labelledby="faq-t">
          <div className="wrap split">
            <div className="head sticky-col reveal" style={{ marginBottom: 0 }}>
              <Eyebrow n="11">Preguntas</Eyebrow>
              <h2 id="faq-t" className="display h2">
                Lo que más me preguntan.
              </h2>
              <p className="lead">¿Tienes otra duda? Escríbeme y te respondo el mismo día.</p>
              <div>
                <WhatsAppButton place="faq" label="Preguntarle a Fran" />
              </div>
            </div>
            <div className="faq reveal">
              {FAQ.map((f) => (
                <details key={f.q}>
                  <summary>
                    {f.q}
                    <span className="faq__icon" aria-hidden="true">
                      <IconPlus />
                    </span>
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- CIERRE ---------------- */}
        <section className="section closing" aria-labelledby="cierre-t">
          <div className="wrap closing__inner reveal">
            <span className="eyebrow">Tu segunda especialidad</span>
            <h2 id="cierre-t" className="display h2">
              Ya eres especialista en tu área. Ahora <span className="gold">conviértete en especialista en tu patrimonio.</span>
            </h2>
            <div className="btn-row">
              <a className="btn btn--gold" href="#admision">
                Solicitar mi consulta de admisión <IconArrow />
              </a>
              <WhatsAppButton place="cierre" className="btn btn--ghost-dark" label="Hablar con Fran" />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          <div className="footer__grid">
            <div style={{ display: "grid", gap: 10 }}>
              <p className="display" style={{ fontSize: 24, color: "var(--paper)" }}>
                Doctors Investing Club
              </p>
              <p style={{ color: "var(--gold)" }}>by Legacy Capital</p>
              <p style={{ maxWidth: "34em" }}>
                Club privado de médicos que aprenden a invertir y construyen patrimonio entre colegas en Baja California.
              </p>
            </div>
            <div>
              <h4>Contacto</h4>
              <ul>
                <li>
                  <a href={waLink()} target="_blank" rel="noopener">
                    WhatsApp {SITE.whatsappDisplay}
                  </a>
                </li>
                <li>Baja California, México</li>
                <li>
                  <a href="https://legacycapitalmx.com" target="_blank" rel="noopener">
                    legacycapitalmx.com
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4>El club</h4>
              <ul>
                <li>
                  <a href="#tratamiento">Cómo funciona</a>
                </li>
                <li>
                  <a href="#rangos">Rangos</a>
                </li>
                <li>
                  <a href="#admision">Solicitar admisión</a>
                </li>
                <li>
                  <a href="/aviso-de-privacidad">Aviso de privacidad</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer__legal">
            <p>
              Doctors Investing Club es una comunidad educativa y de networking. No administra dinero, no capta inversiones y no garantiza
              rendimientos. Cada compra es directa entre el médico y el desarrollador, bajo su propia decisión y contrato. Legacy Capital
              actúa como comercializador y puede recibir comisión del desarrollador. Las recompensas por invitar colegas son solo en especie.
              Imágenes ilustrativas.
            </p>
            <p>© 2026 Legacy Capital. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>

      <MobileBar />
      <RevealObserver />
    </>
  );
}
