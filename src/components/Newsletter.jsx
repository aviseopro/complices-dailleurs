import React, { useState } from 'react';
import { useData, update } from '../data/store.js';
import { notifyFoundersLead } from '../lib/emailTemplate.js';

export default function Newsletter() {
  const { settings } = useData();
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState('');
  const [ok, setOk] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clean = email.trim();
    if (!clean) return;

    update((s) => {
      const list = s.newsletterSubscribers || [];
      if (!list.some((x) => x.email?.toLowerCase() === clean.toLowerCase())) {
        s.newsletterSubscribers = [{ email: clean, createdAt: new Date().toISOString() }, ...list];
      }
      return s;
    });

    notifyFoundersLead({
      subject: `💌 Nouvel abonnement e-mail : ${clean}`,
      text: `Une visiteuse vient de s’abonner aux actualités de Complices d’ailleurs :\n\nEmail : ${clean}\nDate : ${new Date().toLocaleString('fr-FR')}\n\n(Consentement RGPD coché sur le site.)`,
      settings,
    });

    setDone(true);
  };

  if (done) {
    return (
      <p role="status">
        Merci ! Vous êtes bien inscrite pour recevoir nos prochaines expériences et dates en avant-première.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Restez complices</h2>
      <p>Recevez nos prochaines expériences, sans spam.</p>
      <div className="inline-form">
        <label className="sr" htmlFor="nl-email">Email</label>
        <input
          id="nl-email"
          type="email"
          required
          placeholder="Votre email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button className="btn btn-terra" disabled={!ok}>Je m’inscris</button>
      </div>
      <label className="check">
        <input type="checkbox" checked={ok} onChange={(e) => setOk(e.target.checked)} /> J’accepte de recevoir les actualités de Complices d’ailleurs et peux me désinscrire à tout moment.
      </label>
    </form>
  );
}
