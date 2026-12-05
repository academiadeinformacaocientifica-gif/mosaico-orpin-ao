/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { EmbassyInfo } from '../types';

export const DEFAULT_EMBASSY_INFO: EmbassyInfo = {
  id: 'embassy_angola_madrid_main',
  name: 'Embaixada da República de Angola no Reino de Espanha e Principado de Andorra',
  jurisdiction: 'Reino de Espanha e Principado de Andorra',
  chanceryTitle: 'Chancelaria da Embaixada da República de Angola',
  chancerySubtitle: 'Missão Diplomática e Consular em Madrid',
  addressStreet: 'Calle de Lagasca, nº 88',
  addressDetails: '2ª Planta',
  postalCode: '28001',
  city: 'Madrid',
  country: 'Espanha',
  phonePrimary: '+34 91 435 61 66',
  phoneSecondary: '+34 91 435 64 30',
  fax: '+34 91 577 90 10',
  emailGeneral: 'embaixada.espanha@mirex.gov.ao',
  emailAmbassador: 'gabembajador@embajadadeangola.com',
  emailConsular: 'consulado@embajadadeangola.com',
  emailCommercial: 'comercial@embajadadeangola.com',
  officeHours: 'Segunda a sexta-feira, das 09:00 às 14:00 (Fuso horário de Madrid)',
  consularHours: 'Segunda a sexta-feira, das 09:30 às 13:00 (Atendimento ao Público)',
  website: 'https://www.mirex.gov.ao',
  institutionalPortal: 'https://www.governo.gov.ao',
  googleMapsUrl: 'https://maps.google.com/?q=Calle+de+Lagasca+88+Madrid+Spain',
  socialFacebook: 'https://www.facebook.com/EmbajadaAngolaESAD',
  socialInstagram: 'https://www.instagram.com/embajadaangolaesad?knvt=MXZyNnkxYjU5ZGg3cQ%3D%3D&utm_source=qr',
  socialYoutube: 'https://youtube.com/@embajadadeangolaesad?si=Yq2aHfJ5lQ2nBoSh',
  socialX: 'https://x.com/embaangolaesad?s=11',
  updatedAt: new Date().toISOString(),
};

const GENERIC_SOCIAL_ROOTS = new Set([
  'https://www.facebook.com',
  'https://facebook.com',
  'http://www.facebook.com',
  'http://facebook.com',
  'https://www.instagram.com',
  'https://instagram.com',
  'https://www.youtube.com',
  'https://youtube.com',
  'https://x.com',
  'https://www.x.com',
  'https://twitter.com',
  'https://www.twitter.com',
]);

export function resolveOfficialSocialUrl(value: string | null | undefined, fallback: string): string {
  const trimmed = (value || '').trim();
  if (!trimmed) return fallback;
  const normalized = trimmed.replace(/\/+$/, '').toLowerCase();
  if (GENERIC_SOCIAL_ROOTS.has(normalized)) return fallback;
  return trimmed;
}
