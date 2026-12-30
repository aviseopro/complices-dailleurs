import { useSyncExternalStore } from 'react';
import { defaultData } from './defaults.js';

// Démo : persistance dans le navigateur (localStorage).
// Production : remplacer load()/save() par des appels à l'API/back-end (voir docs/DEPLOIEMENT.md).
const KEY = 'cda-data-v1';
let state;
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      // Mise à jour de l'image de hero si elle était sur l'ancienne image basse résolution
      if (!saved.settings?.heroImage || saved.settings?.heroImage === '/img/arcachon-baie.jpg') {
        saved.settings = { ...saved.settings, heroImage: defaultData.settings.heroImage };
      }
      if (!saved.settings?.heroVideo || saved.settings?.heroVideo === '/videos/hero-arcachon.mp4') {
        saved.settings = { ...saved.settings, heroVideo: defaultData.settings.heroVideo };
      }
      const OLD_STRIPES = [
        'https://buy.stripe.com/5kQaEZb38efo3Nh8x6afS00',
        'https://buy.stripe.com/9B67sNdbg8V4bfJ5kUafS01',
      ];
      if (!saved.settings?.stripePaymentUrl || OLD_STRIPES.includes(saved.settings?.stripePaymentUrl)) {
        saved.settings = { ...saved.settings, stripePaymentUrl: defaultData.settings.stripePaymentUrl };
      }
      if (!saved.settings?.almaPaymentUrl || saved.settings?.almaPaymentUrl === 'https://almapay.com/fr-FR' || OLD_STRIPES.includes(saved.settings?.almaPaymentUrl)) {
        saved.settings = { ...saved.settings, almaPaymentUrl: defaultData.settings.almaPaymentUrl, almaActive: true };
      }
      if (!saved.settings?.fullPaymentUrl || OLD_STRIPES.includes(saved.settings?.fullPaymentUrl)) {
        saved.settings = { ...saved.settings, fullPaymentUrl: defaultData.settings.fullPaymentUrl };
      }
      if (!saved.settings?.googleScriptUrl) {
        saved.settings = { ...saved.settings, googleScriptUrl: defaultData.settings.googleScriptUrl };
      }
      if (!saved.settings?.whatsapp) {
        saved.settings = { ...saved.settings, whatsapp: defaultData.settings.whatsapp };
      }
      if (!saved.settings?.instagram || saved.settings?.instagram === 'https://www.instagram.com/') {
        saved.settings = { ...saved.settings, instagram: defaultData.settings.instagram };
      }
      if (!saved.settings?.contactEmail || saved.settings?.contactEmail === 'contact@exemple.fr') {
        saved.settings = { ...saved.settings, contactEmail: defaultData.settings.contactEmail };
      }
      const have = new Map((saved.experiences || []).map((e) => [e.slug, e]));
      const exps = defaultData.experiences.map((def) => {
        const cur = have.get(def.slug);
        if (!cur) return def;
        const isLegacyArca = def.slug === 'arcachon-entre-femmes' && (!cur.lodging?.includes('Sauna') || cur.pricePerPerson === 450 || cur.pricePerPerson === 399 || cur.originalPrice != null || cur.capacity === 8 || cur.included?.[0]?.includes('hydrafacial') || !cur.intro?.includes('Offre Flash'));
        const isLegacyArcaMe = def.slug === 'arcachon-mere-enfant' && (cur.kind === 'future' || !cur.program?.length || !cur.intro?.includes('pâte Fimo'));
        const isLegacyTrek = def.slug === 'trek-compostelle' && (cur.kind === 'future' || !cur.included?.[1]?.includes('Pranayama'));
        const isLegacyCorse = def.slug === 'corse' && (cur.kind === 'future' || !cur.program?.length || !cur.intro?.includes('Yoga Aérien'));
        const isLegacyMk = (def.slug === 'marrakech-entre-femmes' || def.slug === 'marrakech-mere-enfant') && (!cur.included?.some((x) => x.includes('mosaïque')) || cur.duration !== '4 jours / 3 nuits' || !cur.conditions?.options);
        const refresh = isLegacyArca || isLegacyArcaMe || isLegacyTrek || isLegacyCorse || isLegacyMk;
        return {
          ...def,
          ...cur,
          kind: refresh ? def.kind : cur.kind,
          status: refresh ? def.status : cur.status,
          title: refresh ? def.title : cur.title,
          short: refresh ? def.short : cur.short,
          capacity: refresh ? def.capacity : cur.capacity,
          minParticipants: refresh ? def.minParticipants : cur.minParticipants,
          duration: refresh ? def.duration : cur.duration,
          dates: (refresh || !cur.dates?.length) ? def.dates : cur.dates,
          location: refresh ? def.location : cur.location,
          lodging: refresh ? def.lodging : cur.lodging,
          intro: refresh ? def.intro : cur.intro,
          conditions: refresh ? def.conditions : cur.conditions,
          included: refresh ? def.included : cur.included,
          excluded: refresh ? def.excluded : cur.excluded,
          program: refresh ? def.program : cur.program,
          gallery: refresh ? def.gallery : ((cur.gallery && cur.gallery[0]?.src) ? cur.gallery : def.gallery),
          depositPerPlace: (!cur.depositPerPlace || cur.depositPerPlace === 35 || cur.depositPerPlace === 95 || cur.depositPerPlace === 150) ? def.depositPerPlace : cur.depositPerPlace,
          pricePerPerson: (refresh || cur.pricePerPerson == null) ? def.pricePerPerson : cur.pricePerPerson,
          originalPrice: refresh ? null : (cur.originalPrice ?? null),
          paymentLink: (cur.paymentLink && cur.paymentLink.length > 5 && !OLD_STRIPES.includes(cur.paymentLink)) ? cur.paymentLink : def.paymentLink,
          fullPaymentLink: (cur.fullPaymentLink && cur.fullPaymentLink.length > 5 && !OLD_STRIPES.includes(cur.fullPaymentLink)) ? cur.fullPaymentLink : def.paymentLink,
          image: refresh ? def.image : (cur.image || def.image),
        };
      });
      const faq = (!saved.faq || saved.faq.some((f) => f.a?.includes('450 €'))) ? defaultData.faq : saved.faq;
      return { ...defaultData, ...saved, experiences: exps, faq };
    }
  } catch {
    /* ignore */
  }
  return structuredClone(defaultData);
}

state = load();

export function getState() {
  return state;
}

export function update(fn) {
  state = fn(structuredClone(state));
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export function resetData() {
  localStorage.removeItem(KEY);
  state = structuredClone(defaultData);
  listeners.forEach((l) => l());
}

export function useData() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}

export const euro = (n) => (n == null ? 'À confirmer' : `${n.toLocaleString('fr-FR')} €`);
