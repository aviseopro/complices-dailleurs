import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Phone,
  Sparkles,
  CheckCircle2,
  Printer,
  Download,
  QrCode,
  Heart,
  RotateCcw,
  ArrowRight,
} from 'lucide-react';
import { Logo } from '../components/ui.jsx';
import { useData, update } from '../data/store.js';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient.js';

const YOGA_TYPES = [
  'Yin Yoga (doux & profond)',
  'Hatha Yoga (postures & équilibre)',
  'Yoga dynamique / Vinyasa',
  'Yoga Aérien (dans les tissus)',
  'Débutante / envie de découvrir',
];

const WEEKEND_PRIORITIES = [
  'Soins esthétiques & massages',
  'Yoga & méditation',
  'Cercle de femmes & partage',
  'Balade nature / océan',
  'Atelier créatif',
  'Spa, sauna & détente',
];

const AESTHETIC_PREFS = [
  'Soins du visage',
  'Massage relaxant',
  'Les deux !',
];

const PROBLEMATICS = [
  'Péri-ménopause / ménopause',
  'Poids / silhouette',
  'Fatigue / manque d’énergie',
  'Déprime / charge mentale',
  'Manque de confiance en soi',
  'Besoin de déconnexion / pause',
];

const CIRCLE_VISIONS = [
  'Un moment précieux de sororité et d’écoute',
  'Curieuse de découvrir, mais un peu réservée',
  'Je ne connais pas encore',
  'Pas forcément pour moi',
];

const PROD_FESTIVAL_URL = 'https://complices-dailleurs.vercel.app/festival';

function cleanInstagram(raw) {
  const v = (raw || '').trim();
  if (!v) return '';
  return v.startsWith('@') ? v : `@${v.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/$/, '')}`;
}

export default function Festival() {
  const [searchParams] = useSearchParams();
  const { settings } = useData();
  const showQrMode = searchParams.get('qr') === '1' || searchParams.get('affiche') === '1';

  const [qrView, setQrView] = useState(showQrMode);
  const [qrDataUrl, setQrDataUrl] = useState('/img/qr-festival.png');

  const [form, setForm] = useState({
    firstName: '',
    phone: '',
    instagram: '',
    yogaType: '',
    weekendPriorities: [],
    aestheticPref: '',
    problematics: [],
    otherProblematic: '',
    circleVision: '',
    circleNote: '',
    consent: true,
  });

  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    document.title = qrView
      ? 'Affiche QR Code Festival — Complices d’ailleurs'
      : 'Questionnaire Festival — Complices d’ailleurs';
  }, [qrView]);

  useEffect(() => {
    QRCode.toDataURL(PROD_FESTIVAL_URL, {
      width: 900,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: { dark: '#1d3550', light: '#ffffff' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, []);

  const toggleMulti = (field, item) => {
    setForm((prev) => {
      const list = prev[field];
      return {
        ...prev,
        [field]: list.includes(item) ? list.filter((x) => x !== item) : [...list, item],
      };
    });
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    setErr('');

    const phoneClean = (form.phone || '').trim();
    const instaClean = cleanInstagram(form.instagram);

    if (!phoneClean && !instaClean) {
      setErr('Merci d’indiquer votre numéro de portable ou votre compte Instagram.');
      return;
    }
    if (phoneClean && phoneClean.replace(/\D/g, '').length < 8) {
      setErr('Merci d’indiquer un numéro de portable valide (ou laissez vide si vous renseignez Instagram).');
      return;
    }
    if (!form.consent) {
      setErr('Merci de cocher la case d’accord pour pouvoir être recontactée.');
      return;
    }

    const entry = {
      id: `fest-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
      firstName: form.firstName.trim(),
      phone: phoneClean,
      instagram: instaClean,
      yogaType: form.yogaType,
      weekendPriorities: form.weekendPriorities,
      aestheticPref: form.aestheticPref,
      problematics: [
        ...form.problematics,
        ...(form.otherProblematic.trim() ? [`Autre : ${form.otherProblematic.trim()}`] : []),
      ],
      circleVision: form.circleVision,
      circleNote: form.circleNote.trim(),
    };

    update((s) => {
      s.festivalLeads = [entry, ...(s.festivalLeads || [])];
      return s;
    });

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('festival_leads')
        .insert({
          first_name: entry.firstName,
          phone: entry.phone,
          instagram: entry.instagram,
          yoga_type: entry.yogaType,
          weekend_priorities: entry.weekendPriorities,
          aesthetic_pref: entry.aestheticPref,
          problematics: entry.problematics,
          circle_vision: entry.circleVision,
          circle_note: entry.circleNote,
          consent_granted: true,
        })
        .catch(() => {});
    }

    setDone(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForNextVisitor = () => {
    setForm({
      firstName: '',
      phone: '',
      instagram: '',
      yogaType: '',
      weekendPriorities: [],
      aestheticPref: '',
      problematics: [],
      otherProblematic: '',
      circleVision: '',
      circleNote: '',
      consent: true,
    });
    setErr('');
    setDone(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // MODE AFFICHE / QR CODE IMPRIMABLE POUR LE STAND
  if (qrView) {
    return (
      <section className="section festival-page">
        <div className="wrap narrow">
          <div className="festival-poster-card">
            <div className="festival-poster-logo">
              <Logo />
            </div>

            <span className="festival-badge">
              <Sparkles size={14} /> Questionnaire express · 30 secondes
            </span>

            <h1>Vos envies bien-être &amp; voyages entre femmes</h1>
            <p className="festival-poster-lead">
              Scannez ce QR code avec votre téléphone pour partager vos envies (yoga, soins esthétiques, cercles de femmes) et recevoir nos prochaines invitations en avant-première !
            </p>

            <div className="festival-qr-frame">
              <img src={qrDataUrl} alt="QR Code vers le questionnaire Complices d’ailleurs" />
            </div>

            <p className="festival-qr-url">{PROD_FESTIVAL_URL}</p>

            <div className="festival-poster-actions no-print">
              <a href={qrDataUrl} download="qr-code-festival-complices-dailleurs.png" className="btn btn-terra">
                <Download size={16} /> Télécharger le QR Code (PNG)
              </a>
              <button type="button" onClick={() => window.print()} className="btn btn-blue">
                <Printer size={16} /> Imprimer l’affiche
              </button>
              <button type="button" onClick={() => setQrView(false)} className="btn btn-ghost">
                ← Retour au questionnaire
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ÉCRAN DE REMERCIEMENT APRÈS VALIDATION
  if (done) {
    return (
      <section className="section festival-page">
        <div className="wrap narrow">
          <div className="festival-card festival-done-card" role="status">
            <div className="festival-logo-top">
              <Logo />
            </div>

            <div className="festival-done-icon">
              <CheckCircle2 size={38} />
            </div>

            <h1>Merci{form.firstName ? ` ${form.firstName}` : ''} ! ✨</h1>
            <p className="festival-done-lead">
              Vos réponses sont bien enregistrées. Émilie &amp; Virginie ont hâte de vous retrouver et de vous partager leurs prochains week-ends bien-être, soins &amp; yoga entre femmes !
            </p>

            <div className="festival-founders-mini">
              <img src="/img/emilie-virginie-marrakech.jpg" alt="Émilie et Virginie" />
              <div>
                <strong>Émilie &amp; Virginie</strong>
                <span>Esthéticiennes diplômées &amp; professeure de yoga</span>
              </div>
            </div>

            <div className="festival-done-actions">
              <a
                href={settings.instagram || 'https://www.instagram.com/complicesdailleurs'}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-terra"
              >
                <Heart size={16} /> Nous suivre sur Instagram (@complicesdailleurs)
              </a>
              <Link to="/" className="btn btn-ghost">
                Découvrir nos séjours <ArrowRight size={16} />
              </Link>
              <button type="button" onClick={resetForNextVisitor} className="festival-stand-reset">
                <RotateCcw size={14} /> Nouvelle participante (mode stand)
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // QUESTIONNAIRE EXPRESS FESTIVAL
  return (
    <section className="section festival-page">
      <div className="wrap narrow">
        <div className="festival-card">
          <div className="festival-logo-top">
            <Logo />
          </div>

          <div className="festival-head">
            <span className="festival-badge">
              <Sparkles size={14} /> Questionnaire express · 30 secondes
            </span>
            <h1>Votre parenthèse bien-être idéale</h1>
            <p>
              Aidez Émilie &amp; Virginie à imaginer des week-ends qui vous ressemblent et recevez nos prochaines dates en avant-première.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="festival-form">
            {/* BLOC COORDONNÉES PRIORITAIRES */}
            <div className="festival-block festival-contact-block">
              <div className="festival-q-title">
                <span className="festival-q-num">★</span>
                <div>
                  <h2>Pour rester complices</h2>
                  <p>Laissez-nous votre portable et votre Instagram pour recevoir nos invitations</p>
                </div>
              </div>

              <div className="festival-inputs">
                <label className="festival-input-field">
                  <span>Prénom</span>
                  <input
                    type="text"
                    placeholder="Ex : Camille"
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    autoComplete="given-name"
                  />
                </label>

                <label className="festival-input-field highlight">
                  <span>
                    <Phone size={14} /> Numéro de portable *
                  </span>
                  <input
                    type="tel"
                    inputMode="tel"
                    placeholder="06 12 34 56 78"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    autoComplete="tel"
                  />
                </label>

                <label className="festival-input-field highlight">
                  <span>✨ Compte Instagram *</span>
                  <input
                    type="text"
                    placeholder="@votre_compte_insta"
                    value={form.instagram}
                    onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                    autoCapitalize="none"
                    autoCorrect="off"
                  />
                </label>
              </div>
            </div>

            {/* 1. TYPE DE YOGA PRÉFÉRÉ */}
            <div className="festival-block">
              <div className="festival-q-title">
                <span className="festival-q-num">1</span>
                <div>
                  <h2>Quel est votre type de yoga préféré ?</h2>
                </div>
              </div>
              <div className="festival-chips">
                {YOGA_TYPES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`festival-chip ${form.yogaType === item ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, yogaType: item })}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. PRIORITÉ LORS D'UN WEEK-END BIEN-ÊTRE */}
            <div className="festival-block">
              <div className="festival-q-title">
                <span className="festival-q-num">2</span>
                <div>
                  <h2>Lors d’un week-end bien-être, qu’aimeriez-vous en priorité ?</h2>
                  <p>Plusieurs choix possibles</p>
                </div>
              </div>
              <div className="festival-chips">
                {WEEKEND_PRIORITIES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`festival-chip ${form.weekendPriorities.includes(item) ? 'active' : ''}`}
                    onClick={() => toggleMulti('weekendPriorities', item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. ESTHÉTIQUE : SOINS VISAGE, MASSAGE OU LES DEUX */}
            <div className="festival-block">
              <div className="festival-q-title">
                <span className="festival-q-num">3</span>
                <div>
                  <h2>En esthétique, vous êtes plutôt…</h2>
                </div>
              </div>
              <div className="festival-chips festival-chips-3">
                {AESTHETIC_PREFS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`festival-chip ${form.aestheticPref === item ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, aestheticPref: item })}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. PROBLÉMATIQUES DU MOMENT */}
            <div className="festival-block">
              <div className="festival-q-title">
                <span className="festival-q-num">4</span>
                <div>
                  <h2>Votre problématique ou besoin du moment ?</h2>
                  <p>Plusieurs choix possibles · En toute bienveillance</p>
                </div>
              </div>
              <div className="festival-chips">
                {PROBLEMATICS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`festival-chip ${form.problematics.includes(item) ? 'active' : ''}`}
                    onClick={() => toggleMulti('problematics', item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="festival-mini-input"
                placeholder="Autre besoin ou précision (facultatif)…"
                value={form.otherProblematic}
                onChange={(e) => setForm({ ...form, otherProblematic: e.target.value })}
              />
            </div>

            {/* 5. VISION DES CERCLES DE FEMMES */}
            <div className="festival-block">
              <div className="festival-q-title">
                <span className="festival-q-num">5</span>
                <div>
                  <h2>Quelle est votre vision des cercles de femmes ?</h2>
                </div>
              </div>
              <div className="festival-chips">
                {CIRCLE_VISIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`festival-chip ${form.circleVision === item ? 'active' : ''}`}
                    onClick={() => setForm({ ...form, circleVision: item })}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <input
                type="text"
                className="festival-mini-input"
                placeholder="Un mot à partager sur les cercles de femmes ? (facultatif)…"
                value={form.circleNote}
                onChange={(e) => setForm({ ...form, circleNote: e.target.value })}
              />
            </div>

            <label className="check festival-consent">
              <input
                type="checkbox"
                checked={form.consent}
                onChange={(e) => setForm({ ...form, consent: e.target.checked })}
              />
              <span>
                J’accepte d’être recontactée par Émilie &amp; Virginie (Complices d’ailleurs) par téléphone/SMS ou Instagram au sujet de nos séjours et actualités bien-être.
              </span>
            </label>

            {err && (
              <p className="error" role="alert">
                {err}
              </p>
            )}

            <button type="submit" className="btn btn-terra festival-submit">
              <span>Valider mes envies ✨</span>
            </button>
          </form>

          <div className="festival-footer-qr">
            <button type="button" onClick={() => setQrView(true)} className="festival-qr-switch">
              <QrCode size={15} /> Mode stand : afficher &amp; imprimer le QR Code
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
