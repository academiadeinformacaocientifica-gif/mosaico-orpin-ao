import React, { useState } from 'react';
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  ExternalLink, 
  Send, 
  Award, 
  Globe, 
  Landmark, 
  Users, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { EmbassyInfo } from '../../types';
import { DEFAULT_EMBASSY_INFO } from '../../data/embassyData';
import { sanitizeText, sanitizeEmail, isValidEmail } from '../../lib/sanitizer';
import { consumeRateLimit, checkCooldown } from '../../lib/rateLimiter';
import { PageHero, PageContainer, HeroStat } from '../ui/PageLayout';
import {
  contactIsAvailable,
  submitContactMessage,
  CONTACT_SUBJECT_LABELS,
  ContactSubject,
} from '../../lib/contactService';
import { SaveError } from '../../lib/saveError';

interface AboutPageProps {
  onShowToast: (msg: string) => void;
  embassyInfo?: EmbassyInfo;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onShowToast, embassyInfo }) => {
  const info = embassyInfo || DEFAULT_EMBASSY_INFO;
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState<ContactSubject>('Geral');
  const [contactMessage, setContactMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;

    const cd = checkCooldown('contact_form', 5);
    if (!cd.allowed) {
      onShowToast(`Por favor aguarde ${cd.retryAfterSeconds}s antes de enviar outra mensagem.`);
      return;
    }

    const cleanName = sanitizeText(contactName, 100);
    const cleanEmail = sanitizeEmail(contactEmail);
    const cleanMessage = sanitizeText(contactMessage, 2000);

    if (!cleanName) {
      onShowToast('Por favor, indique o seu nome completo.');
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      onShowToast('Por favor, indique um endereço de e-mail válido.');
      return;
    }

    if (!cleanMessage || cleanMessage.length < 10) {
      onShowToast('A mensagem deve conter pelo menos 10 caracteres explicativos.');
      return;
    }

    const rl = consumeRateLimit('contact_form', 3, 120);
    if (!rl.allowed) {
      onShowToast(`Limite de envio atingido. Aguarde ${rl.retryAfterSeconds}s antes de tentar novamente.`);
      return;
    }

    setSending(true);
    setSendError(null);
    setSubmitted(false);
    try {
      await submitContactMessage({
        name: cleanName,
        email: cleanEmail,
        subject: contactSubject,
        message: cleanMessage,
      });
      // Só depois de a mensagem ficar gravada é que se confirma ao visitante.
      setSubmitted(true);
      onShowToast('A sua mensagem foi enviada com sucesso à Chancelaria Diplomática!');
      setContactName('');
      setContactEmail('');
      setContactMessage('');
    } catch (err) {
      // O texto escrito mantém-se no formulário para nova tentativa.
      setSendError(
        err instanceof SaveError ? err.message : 'Não foi possível enviar a mensagem. Tente novamente mais tarde.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="animate-in fade-in duration-300">
      <PageHero
        title="Sobre a Embaixada"
        subtitle="Informações institucionais, história diplomática e dados de contacto da Chancelaria."
        eyebrow="Missão Diplomática Oficial"
        icon={Landmark}
      >
        <HeroStat icon={MapPin}>{info.jurisdiction}</HeroStat>
      </PageHero>

      <PageContainer>
      {/* ABOUT GRID (2 COLUMNS: MAIN + SIDEBAR) */}
      <div className="about-grid grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* MAIN COLUMN (2 FR) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* HISTORY & BILATERAL RELATIONS CARD */}
          <div className="about-card bg-white rounded-2xl border border-gray-100 shadow-[0_14px_35px_-14px_rgba(15,23,42,0.12)] p-6 sm:p-8">
            <h2 className="text-lg sm:text-xl font-bold text-[#0f172a] mb-4 pb-3 border-b-2 border-[#f0f0f0] flex items-center gap-2.5">
              <Landmark className="w-5 h-5 text-[#e02419]" />
              <span>História e Relações Bilaterais</span>
            </h2>
            <div className="space-y-3.5 text-xs sm:text-sm text-[#475569] leading-relaxed">
              <p>
                As relações diplomáticas entre a <strong>República de Angola</strong> e o <strong>Reino de Espanha</strong> foram formalmente estabelecidas a <strong>19 de outubro de 1977</strong>, marcando o início de uma trajetória sólida de cooperação mútua, diálogo político e amizade fraterna entre os dois Estados soberanos.
              </p>
              <p>
                A representação diplomática em Madrid tem desempenhado, ao longo das décadas, um papel fundamental no fortalecimento dos laços institucionais, económicos e culturais. O marco da implantação da Chancelaria diplomática consolidou-se com a apresentação das primeiras cartas credenciais, em <strong>maio de 1984</strong>, pelo primeiro Embaixador Extraordinário e Plenipotenciário de Angola em Espanha, <strong>Dr. Fernando França Van-Dúnem</strong>.
              </p>
              <p>
                Desde então, a parceria estratégica entre Angola e Espanha tem-se aprofundado em diversos domínios de interesse comum, promovendo o intercâmbio comercial, o apoio à comunidade angolana residente e a cooperação bilateral em fóruns multilaterais internacionais. A jurisdição da missão diplomática abrange igualmente a representação de Angola junto do <strong>Principado de Andorra</strong>.
              </p>
            </div>

            {/* BOTÃO DE ACESSO AO GOVERNO NA SECÇÃO SOBRE */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex flex-wrap items-center gap-3">
              <a
                href="https://www.governo.gov.ao"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gov-about inline-flex items-center gap-2 bg-[#e02419] hover:bg-[#b91c1c] text-white px-5 py-3 rounded-lg font-semibold text-xs transition-colors shadow-xs"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Portal Institucional</span>
              </a>
            </div>
          </div>

          {/* DIPLOMATIC PILLARS & AREAS OF FOCUS */}
          <div className="about-card bg-white rounded-2xl border border-gray-100 shadow-[0_14px_35px_-14px_rgba(15,23,42,0.12)] p-6 sm:p-8">
            <h2 className="text-lg sm:text-xl font-bold text-[#0f172a] mb-4 pb-3 border-b-2 border-[#f0f0f0] flex items-center gap-2.5">
              <Award className="w-5 h-5 text-[#e02419]" />
              <span>Pilares de Atuação da Missão Diplomática</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#475569]">
              <div className="bg-[#f8f9fa] p-4 rounded-xl border border-gray-200/70">
                <h3 className="font-bold text-gray-900 text-sm mb-1.5 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#e02419]" />
                  <span>Diplomacia Económica & Negócios</span>
                </h3>
                <p className="leading-relaxed">
                  Promoção do investimento direto espanhol em setores não petrolíferos: agricultura, logística (Corredor do Lobito), pescas e energia solar.
                </p>
              </div>

              <div className="bg-[#f8f9fa] p-4 rounded-xl border border-gray-200/70">
                <h3 className="font-bold text-gray-900 text-sm mb-1.5 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#e02419]" />
                  <span>Apoio Consular & Diáspora</span>
                </h3>
                <p className="leading-relaxed">
                  Emissão de passaportes, vistos, registo civil e proteção jurídica para cidadãos angolanos residentes em Espanha e Andorra.
                </p>
              </div>

              <div className="bg-[#f8f9fa] p-4 rounded-xl border border-gray-200/70">
                <h3 className="font-bold text-gray-900 text-sm mb-1.5 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#e02419]" />
                  <span>Intercâmbio Cultural & Académico</span>
                </h3>
                <p className="leading-relaxed">
                  Difusão da literatura, música, cinema e gastronomia de Angola, além de bolsas de estudo e parcerias interuniversitárias.
                </p>
              </div>

              <div className="bg-[#f8f9fa] p-4 rounded-xl border border-gray-200/70">
                <h3 className="font-bold text-gray-900 text-sm mb-1.5 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#e02419]" />
                  <span>Cooperação Multilateral</span>
                </h3>
                <p className="leading-relaxed">
                  Articulação em conferências internacionais, compromissos climáticos (ODS 2030) e alianças de segurança no Atlântico Sul.
                </p>
              </div>
            </div>
          </div>

          {/* INTERACTIVE MESSAGE FORM TO EMBASSY */}
          <div className="about-card bg-white rounded-2xl border border-gray-100 shadow-[0_14px_35px_-14px_rgba(15,23,42,0.12)] p-6 sm:p-8">
            <h2 className="text-lg sm:text-xl font-bold text-[#0f172a] mb-2 pb-3 border-b-2 border-[#f0f0f0] flex items-center gap-2.5">
              <Mail className="w-5 h-5 text-[#e02419]" />
              <span>Contactar a Chancelaria Diplomática</span>
            </h2>
            <p className="text-xs text-gray-500 mb-4">
              Envie uma mensagem formal ou pedido de informação à equipa da Embaixada.
            </p>

            {!contactIsAvailable ? (
              <div className="rounded-xl border border-gray-200 bg-[#f8fafc] p-5 text-sm text-[#475569]">
                <p className="mb-3">
                  O formulário de contacto está temporariamente indisponível. Pode escrever directamente à Chancelaria:
                </p>
                <a
                  href={`mailto:${info.emailGeneral}`}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#e02419] to-[#f95716] text-white text-xs font-bold uppercase tracking-[0.05em] px-5 py-2.5 rounded-full shadow-md shadow-red-500/20 hover:brightness-105"
                >
                  <Mail className="w-4 h-4" />
                  <span className="break-all normal-case tracking-normal">{info.emailGeneral}</span>
                </a>
              </div>
            ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Nome Completo</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Ex: João Baptista Silva"
                    className="w-full p-2.5 text-xs bg-[#f9f9f9] border border-gray-300 rounded-lg outline-none focus:border-[#e02419] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Correio Eletrónico</label>
                  <input
                    type="email"
                    required
                    maxLength={254}
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="seu.email@exemplo.com"
                    className="w-full p-2.5 text-xs bg-[#f9f9f9] border border-gray-300 rounded-lg outline-none focus:border-[#e02419] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Assunto / Departamento</label>
                <select
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value as ContactSubject)}
                  className="w-full p-2.5 text-xs bg-[#f9f9f9] border border-gray-300 rounded-lg outline-none focus:border-[#e02419]"
                >
                  {(Object.keys(CONTACT_SUBJECT_LABELS) as ContactSubject[]).map((key) => (
                    <option key={key} value={key}>
                      {CONTACT_SUBJECT_LABELS[key]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Mensagem</label>
                <textarea
                  rows={4}
                  required
                  maxLength={2000}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Escreva a sua mensagem com clareza..."
                  className="w-full p-2.5 text-xs bg-[#f9f9f9] border border-gray-300 rounded-lg outline-none focus:border-[#e02419] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#e02419] to-[#f95716] hover:brightness-105 text-white text-xs font-bold uppercase tracking-[0.05em] px-6 py-3 rounded-full shadow-md shadow-red-500/20 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sending ? 'A enviar…' : 'Enviar Mensagem'}</span>
              </button>

              {sendError && (
                <div role="alert" className="flex items-start gap-2 text-xs text-red-700 bg-red-50 p-3 rounded-lg border border-red-200 mt-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-px" />
                  <span>
                    {sendError} Se o problema persistir, escreva para{' '}
                    <a href={`mailto:${info.emailGeneral}`} className="font-semibold underline break-all">
                      {info.emailGeneral}
                    </a>
                    .
                  </span>
                </div>
              )}

              {submitted && (
                <div role="status" className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 p-3 rounded-lg border border-emerald-200 mt-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Mensagem recebida pela Chancelaria. Responderemos para o e-mail indicado com a maior brevidade possível.</span>
                </div>
              )}
            </form>
            )}
          </div>
        </div>

        {/* SIDEBAR COLUMN (1 FR) */}
        <div className="about-sidebar space-y-6">
          
          {/* LOCATION & CONTACT CARD */}
          <div className="about-card bg-white rounded-2xl border border-gray-100 shadow-[0_14px_35px_-14px_rgba(15,23,42,0.12)] p-6">
            <h2 className="text-base sm:text-lg font-bold text-[#0f172a] mb-3 pb-3 border-b-2 border-[#f0f0f0] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#e02419]" />
              <span>Localização e Contactos</span>
            </h2>
            <p className="text-xs text-[#475569] leading-relaxed mb-4">
              A Chancelaria da {info.name} está estrategicamente situada no centro de {info.city}.
            </p>
            
            <ul className="contact-info-list space-y-4 text-xs text-[#444]">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#e02419] shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-gray-900 mb-0.5 text-xs">Endereço Oficial</strong>
                  {info.addressStreet}
                  {info.addressDetails ? `, ${info.addressDetails}` : ''}
                  {info.postalCode ? `, ${info.postalCode}` : ''} {info.city}, {info.country}
                  {info.googleMapsUrl && (
                    <div className="mt-1">
                      <a
                        href={info.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#e02419] hover:underline font-semibold inline-flex items-center gap-1 text-[11px]"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Ver localização no mapa</span>
                      </a>
                    </div>
                  )}
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#e02419] shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-gray-900 mb-0.5 text-xs">Telefones Centrais</strong>
                  {info.phonePrimary}
                  {info.phoneSecondary ? <><br />{info.phoneSecondary}</> : null}
                  {info.fax ? <><br /><span className="text-gray-500">Fax: {info.fax}</span></> : null}
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#e02419] shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-gray-900 mb-0.5 text-xs">Correio Eletrónico</strong>
                  <span className="break-all">{info.emailGeneral}</span>
                  {info.emailAmbassador && (
                    <>
                      <br />
                      <span className="break-all text-gray-500">{info.emailAmbassador}</span>
                    </>
                  )}
                  {info.emailConsular && (
                    <>
                      <br />
                      <span className="break-all text-gray-500">Consular: {info.emailConsular}</span>
                    </>
                  )}
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#e02419] shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-gray-900 mb-0.5 text-xs">Horário de Funcionamento</strong>
                  {info.officeHours}
                  {info.consularHours && (
                    <div className="text-gray-500 mt-0.5">
                      Atendimento consular: {info.consularHours}
                    </div>
                  )}
                </div>
              </li>
            </ul>
          </div>

          {/* JURISDICTION & DIPLOMATIC ACCREDITATION */}
          <div className="about-card bg-gradient-to-br from-[#1c2028] to-[#111317] text-white p-6 rounded-2xl shadow-sm border border-gray-800">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#ffcc00] mb-2 flex items-center gap-1.5">
              <Globe className="w-4 h-4" />
              <span>Circunscrição & Jurisdição</span>
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              A Missão Diplomática detém jurisdição em <strong>{info.jurisdiction}</strong>, prestando serviços consulares integrais e promovendo as relações bilaterais de amizade e cooperação.
            </p>
          </div>

        </div>

      </div>
      </PageContainer>
    </div>
  );
};
