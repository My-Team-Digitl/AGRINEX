import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  FileText,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  Article,
  EmailReceipt,
  Language,
  MeetingRecord,
  PageId,
  ProfileType,
} from '../types';
import { FAQS, LOCATIONS, locLabel } from '../data/seedData';
import { pick, tField } from '../utils/i18n';
import { api, type AuthUser } from '../api';
import {
  buildGoogleCalendarUrl,
  dispatchTransactionalEmail,
  downloadIcsFile,
} from '../utils/exports';

export function ServicesView({
  lang,
  user,
  prefillTarget,
  prefillLocation,
  onNavigate,
}: {
  lang: Language;
  user: AuthUser | null;
  prefillTarget?: string;
  prefillLocation?: string;
  onNavigate: (page: PageId) => void;
}) {
  const [requesterName, setRequesterName] = useState(user?.displayName || '');
  const [requesterEmail, setRequesterEmail] = useState(user?.email || '');
  const [requesterPhone, setRequesterPhone] = useState('');
  const [requesterProfile, setRequesterProfile] = useState<ProfileType>('investor');
  const [targetParty, setTargetParty] = useState(
    prefillTarget ||
      pick(
        lang,
        'Porteur de Projet Serres — Biougra',
        'Greenhouse Project Owner — Biougra',
        'حامل مشروع دفيئات — بيوكرى'
      )
  );
  const [transactionType, setTransactionType] = useState(
    'Co-investissement & Audit Foncier'
  );
  const [location, setLocation] = useState(prefillLocation || 'Biougra Centre');
  const [meetingDate, setMeetingDate] = useState(() => {
    const d = new Date(Date.now() + 3 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [meetingTime, setMeetingTime] = useState('10:30');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [scheduledMeeting, setScheduledMeeting] = useState<MeetingRecord | null>(null);
  const [receipt, setReceipt] = useState<EmailReceipt | null>(null);

  useEffect(() => {
    if (prefillTarget) setTargetParty(prefillTarget);
    if (prefillLocation) setLocation(prefillLocation);
  }, [prefillTarget, prefillLocation]);

  const handleSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      let record: MeetingRecord = {
        id: `mtg_${Date.now()}`,
        userId: user?.uid || 'guest',
        requesterName: requesterName.trim(),
        requesterEmail: user?.email || requesterEmail.trim(),
        requesterPhone: requesterPhone.trim(),
        requesterProfile,
        targetParty: targetParty.trim(),
        transactionType,
        location,
        meetingDate,
        meetingTime,
        notes: notes.trim(),
        status: 'scheduled',
      };

      if (user && user.emailVerified) {
        record = await api.meetings.create({
          requesterName: record.requesterName,
          requesterEmail: user.email,
          requesterPhone: record.requesterPhone,
          requesterProfile: record.requesterProfile,
          targetParty: record.targetParty,
          transactionType: record.transactionType,
          location: record.location,
          meetingDate: record.meetingDate,
          meetingTime: record.meetingTime,
          notes: record.notes,
        });
      }

      const emailRes = await dispatchTransactionalEmail(
        'meeting_tripartite',
        record.requesterEmail || user?.email || requesterEmail.trim(),
        pick(
          lang,
          `Réunion Tripartite AGRINEX — ${transactionType} (${meetingDate})`,
          `AGRINEX Tripartite Meeting — ${transactionType} (${meetingDate})`,
          `اجتماع ثلاثي الأطراف AGRINEX — ${transactionType} (${meetingDate})`
        ),
        pick(
          lang,
          `Demande de réunion tripartite entre ${requesterName.trim()}, AGRINEX et ${targetParty.trim()} à ${locLabel(location, lang)} le ${meetingDate} à ${meetingTime}.`,
          `Tripartite meeting request between ${requesterName.trim()}, AGRINEX and ${targetParty.trim()} in ${locLabel(location, lang)} on ${meetingDate} at ${meetingTime}.`,
          `طلب اجتماع ثلاثي الأطراف بين ${requesterName.trim()} وAGRINEX و${targetParty.trim()} في ${locLabel(location, lang)} يوم ${meetingDate} على الساعة ${meetingTime}.`
        ),
        { targetParty, transactionType, location, meetingDate, meetingTime }
      );
      setReceipt(emailRes);
      setScheduledMeeting(record);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-14">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs font-medium text-[#688B44]">
          {pick(lang, 'Services Tiers de Confiance · Biougra & Europe', 'Third-Party Advisory · Biougra & Europe', 'خدمات الطرف الثالث الموثوق · بيوكرى وأوروبا')}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0D2537]">
          {pick(lang, 'Sécurisation juridique, paperasse et coordination des acteurs agricoles', 'Legal structuring, paperwork management & stakeholder coordination', 'التأمين القانوني والوثائق وتنسيق الفاعلين الفلاحيين')}
        </h1>
        <p className="text-base text-[#0D2537]/80 leading-relaxed">
          {pick(lang, 'AGRINEX remplace l’intermédiation informelle par un encadrement professionnel : vérification foncière, gestion administrative complète et réunions tripartites préparées selon votre transaction.', 'AGRINEX replaces informal brokers with institutional oversight: land due diligence, complete administrative handling, and prepared tripartite meetings.', 'تعوض AGRINEX الوساطة غير الرسمية بتأطير مهني: التحقق العقاري والإدارة الإدارية الكاملة والاجتماعات الثلاثية المحضرة حسب معاملتك.')}
        </p>
      </div>

      {/* Core Institutional Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            icon: FileText,
            titleFr: 'Gestion Complète de la Paperasse',
            titleEn: 'End-to-End Paperwork & Filings',
            titleAr: 'تدبير كامل للوثائق',
            descFr:
              'Conservation foncière, baux notariés, constitutions de sociétés agricoles, dossiers d’agrément eau dessalée et procurations MRE/Europe.',
            descEn:
              'Land registry checks, notarized leases, agricultural entity incorporation, desalination water filings, and cross-border mandates.',
            descAr:
              'المحافظة العقارية والعقود الموثقة وتأسيس الشركات الفلاحية وملفات ترخيص المياه المحلاة والوكالات لفائدة مغاربة العالم/أوروبا.',
          },
          {
            icon: ShieldCheck,
            titleFr: 'Traçabilité & Assurance Rentabilité',
            titleEn: 'Traceability & Profitability Audit',
            titleAr: 'التتبع وضمان المردودية',
            descFr:
              'Évaluation agronomique indépendante à Biougra/Chtouka, comparaison des devis d’intrants et rapports mensuels d’inspection sur parcelle.',
            descEn:
              'Independent agronomic evaluation in Biougra/Chtouka, benchmarked input quotes, and monthly geo-dated field audit reports.',
            descAr:
              'تقييم فلاحي مستقل ببيوكرى/شتوكة ومقارنة عروض المدخلات وتقارير تفتيش شهرية مؤرخة على القطعة.',
          },
          {
            icon: Users,
            titleFr: 'Écosystème Vérifié Multi-Acteurs',
            titleEn: 'Vetted Multi-Actor Network',
            titleAr: 'منظومة متعددة الفاعلين موثقة',
            descFr:
              'Accès direct aux techniciens d’irrigation, sociétés de main-d’œuvre, commerciaux d’intrants et transporteurs avec carte grise & permis contrôlés.',
            descEn:
              'Direct access to irrigation engineers, labor agencies, input specialists, and transporters with verified vehicle registration & licenses.',
            descAr:
              'ولوج مباشر إلى تقنيي السقي وشركات اليد العاملة وتجار المدخلات والناقلين مع مراقبة البطاقة الرمادية ورخصة السياقة.',
          },
        ].map((srv, idx) => (
          <div key={idx} className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 space-y-3">
            <srv.icon className="w-6 h-6 text-[#688B44]" />
            <h2 className="text-lg font-bold text-[#0D2537]">
              {tField(lang, srv.titleFr, srv.titleEn, srv.titleAr)}
            </h2>
            <p className="text-sm text-[#0D2537]/75 leading-relaxed">
              {tField(lang, srv.descFr, srv.descEn, srv.descAr)}
            </p>
          </div>
        ))}
      </div>

      {/* Tripartite Meeting Scheduler */}
      <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#688B44]">
            <Calendar className="w-4 h-4" />
            <span>
              {pick(lang, 'Protocole de Réunion Tripartite', 'Tripartite Meeting Protocol', 'بروتوكول الاجتماع الثلاثي')}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-[#0D2537]">
            {pick(lang, 'Planifier une rencontre encadrée avec AGRINEX et votre interlocuteur', 'Schedule a moderated meeting with AGRINEX and your counterparty', 'جدولة لقاء مؤطر مع AGRINEX ومحاورك')}
          </h2>
          <p className="text-sm text-[#0D2537]/75 leading-relaxed">
            {pick(lang, 'Chaque réunion rassemble 3 parties : vous, le conseiller tiers de confiance AGRINEX, et l’acteur choisi (porteur de projet, technicien irrigation, société de personnel ou transporteur). Synchronisation immédiate avec Google Calendar.', 'Every session brings together 3 parties: you, an AGRINEX third-party advisor, and your selected partner (project owner, irrigation technician, labor agency, or transporter). Instant Google Calendar sync.', 'يجمع كل اجتماع 3 أطراف: أنت، ومستشار الطرف الثالث الموثوق AGRINEX، والفاعل المختار (حامل المشروع، تقني السقي، شركة العمال أو الناقل). مزامنة فورية مع Google Calendar.')}
          </p>
          <div className="p-4 rounded-lg bg-[#F8F7F2] border border-[#C49A6C]/25 space-y-2 text-xs text-[#0D2537]/80">
            <p className="font-semibold text-[#0D2537]">
              {pick(lang, 'Vous avez déjà un compte ?', 'Already have an account?', 'لديك حساب بالفعل؟')}
            </p>
            <p>
              {pick(lang, 'Connectez-vous pour archiver vos réunions dans votre Espace Membre et suivre vos dossiers.', 'Sign in to archive meetings in your Member Space and track your dossiers.', 'سجّل الدخول لأرشفة اجتماعاتك في فضاء الأعضاء ومتابعة ملفاتك.')}
            </p>
            <button
              onClick={() => onNavigate('member')}
              className="font-semibold text-[#688B44] underline"
            >
              {pick(lang, 'Accéder à l’Espace Membre', 'Open Member Space', 'الدخول إلى فضاء الأعضاء')}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7">
          {scheduledMeeting ? (
            <div className="p-6 rounded-xl bg-[#F8F7F2] border border-[#688B44]/40 space-y-4">
              <div className="flex items-center gap-2 text-[#688B44] font-bold">
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  {pick(lang, 'Réunion tripartite programmée et transmise', 'Tripartite meeting scheduled and dispatched', 'تمت جدولة الاجتماع الثلاثي وإرساله')}
                </span>
              </div>
              <div className="text-sm text-[#0D2537] space-y-1">
                <p>
                  <strong>{pick(lang, 'Objet :', 'Subject:', 'الموضوع:')}</strong>{' '}
                  {scheduledMeeting.transactionType}
                </p>
                <p>
                  <strong>{pick(lang, 'Partie prenante :', 'Counterparty:', 'الطرف المعني:')}</strong>{' '}
                  {scheduledMeeting.targetParty}
                </p>
                <p className="tabular-nums">
                  <strong>{pick(lang, 'Créneau :', 'Slot:', 'الموعد:')}</strong>{' '}
                  {scheduledMeeting.meetingDate} {pick(lang, 'à', 'at', 'في')} {scheduledMeeting.meetingTime} ({locLabel(scheduledMeeting.location, lang)})
                </p>
              </div>
              {receipt && (
                <p className="text-xs text-[#0D2537]/70">
                  {pick(
                    lang,
                    `Confirmation email (${receipt.id}) envoyée à ${receipt.to} · Copie : ${receipt.ccAdmin}`,
                    `Confirmation email (${receipt.id}) sent to ${receipt.to} · Copy: ${receipt.ccAdmin}`,
                    `تم إرسال بريد التأكيد (${receipt.id}) إلى ${receipt.to} · نسخة: ${receipt.ccAdmin}`
                  )}
                </p>
              )}
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={buildGoogleCalendarUrl(scheduledMeeting)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-xs font-semibold"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#F2C94C]" />
                  <span>{pick(lang, 'Ajouter à Google Calendar', 'Add to Google Calendar', 'إضافة إلى Google Calendar')}</span>
                </a>
                <button
                  onClick={() => downloadIcsFile(scheduledMeeting)}
                  className="px-4 py-2.5 rounded-lg bg-white border border-[#C49A6C]/45 text-xs font-semibold text-[#0D2537]"
                >
                  {pick(lang, 'Télécharger .ics (Outlook/Apple)', 'Download .ics (Outlook/Apple)', 'تحميل .ics (Outlook/Apple)')}
                </button>
                <button
                  onClick={() => setScheduledMeeting(null)}
                  className="px-4 py-2.5 rounded-lg text-xs font-medium text-[#688B44] underline"
                >
                  {pick(lang, 'Planifier un autre RDV', 'Schedule another meeting', 'جدولة موعد آخر')}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSchedule} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  type="text"
                  required
                  value={requesterName}
                  onChange={(e) => setRequesterName(e.target.value)}
                  placeholder={pick(lang, 'Votre nom ou société *', 'Your Name or Company *', 'اسمك أو شركتك *')}
                  className="px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
                />
                <input
                  type="email"
                  required
                  value={user?.email || requesterEmail}
                  onChange={(e) => {
                    if (!user) setRequesterEmail(e.target.value);
                  }}
                  readOnly={Boolean(user)}
                  title={
                    user
                      ? pick(lang, 'Email de votre compte AGRINEX (non modifiable)', 'Your AGRINEX account email (read-only)', 'بريد حسابك في AGRINEX (غير قابل للتعديل)')
                      : undefined
                  }
                  placeholder={pick(lang, 'Email professionnel *', 'Business email *', 'البريد المهني *')}
                  className={`px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm ${
                    user ? 'text-[#0D2537]/70 cursor-not-allowed' : ''
                  }`}
                />
                <input
                  type="tel"
                  required
                  value={requesterPhone}
                  onChange={(e) => setRequesterPhone(e.target.value)}
                  placeholder={pick(lang, 'Téléphone / WhatsApp *', 'Phone / WhatsApp *', 'الهاتف / واتساب *')}
                  className="px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
                />
                <select
                  value={requesterProfile}
                  onChange={(e) => setRequesterProfile(e.target.value as ProfileType)}
                  className="px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
                >
                  <option value="investor">{pick(lang, 'Profil: Investisseur', 'Profile: Investor', 'الملف: مستثمر')}</option>
                  <option value="commercial">{pick(lang, 'Profil: Commercial / Porteur de Projet', 'Profile: Commercial / Project Owner', 'الملف: تاجر / حامل مشروع')}</option>
                  <option value="technician">{pick(lang, 'Profil: Technicien Spécialisé', 'Profile: Specialist Technician', 'الملف: تقني متخصص')}</option>
                  <option value="labor_agency">{pick(lang, 'Profil: Société de Personnel Ouvriers', 'Profile: Labor Agency', 'الملف: شركة عمال')}</option>
                  <option value="transporter">{pick(lang, 'Profil: Transporteur', 'Profile: Transporter', 'الملف: ناقل')}</option>
                  <option value="custom">{pick(lang, 'Profil: Autre Acteur', 'Profile: Other Stakeholder', 'الملف: فاعل آخر')}</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#0D2537]/70 mb-1">
                    {pick(lang, 'Nature de la transaction', 'Transaction Type', 'طبيعة المعاملة')}
                  </label>
                  <select
                    value={transactionType}
                    onChange={(e) => setTransactionType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
                  >
                    <option value="Co-investissement & Audit Foncier">{pick(lang, 'Co-investissement & Audit Foncier', 'Co-investment & Land Audit', 'استثمار مشترك وتدقيق عقاري')}</option>
                    <option value="Achat / Sourcing Engrais & Semences">{pick(lang, 'Achat / Sourcing Engrais & Semences', 'Purchase / Sourcing Fertilizers & Seeds', 'شراء / توريد الأسمدة والبذور')}</option>
                    <option value="Installation Irrigation & Pompage Solaire">{pick(lang, 'Installation Irrigation & Pompage Solaire', 'Irrigation & Solar Pumping Installation', 'تركيب السقي والضخ الشمسي')}</option>
                    <option value="Contrat Transport Frigorifique Export">{pick(lang, 'Contrat Transport Frigorifique Export', 'Export Refrigerated Transport Contract', 'عقد النقل المبرد للتصدير')}</option>
                    <option value="Recrutement Équipe Ouvriers Agricoles">{pick(lang, 'Recrutement Équipe Ouvriers Agricoles', 'Recruitment of Farm Workers', 'توظيف فريق عمال فلاحيين')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0D2537]/70 mb-1">
                    {pick(lang, 'Interlocuteur / Projet ciblé *', 'Selected Counterparty / Project *', 'المحاور / المشروع المستهدف *')}
                  </label>
                  <input
                    type="text"
                    required
                    value={targetParty}
                    onChange={(e) => setTargetParty(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#0D2537]/70 mb-1">
                    {pick(lang, 'Zone / Lieu', 'Location', 'المنطقة / المكان')}
                  </label>
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
                  >
                    {LOCATIONS.filter((l) => l !== 'Toutes les zones').map((loc) => (
                      <option key={loc} value={loc}>
                        {locLabel(loc, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0D2537]/70 mb-1">
                    {pick(lang, 'Date *', 'Date *', 'التاريخ *')}
                  </label>
                  <input
                    type="date"
                    required
                    value={meetingDate}
                    onChange={(e) => setMeetingDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0D2537]/70 mb-1">
                    {pick(lang, 'Heure (Maroc GMT+1) *', 'Time (GMT+1) *', 'الساعة (المغرب GMT+1) *')}
                  </label>
                  <input
                    type="time"
                    required
                    value={meetingTime}
                    onChange={(e) => setMeetingTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm tabular-nums"
                  />
                </div>
              </div>

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  pick(lang, 'Précisez vos questions juridiques, budget ou format souhaité (Bureau Biougra / Visioconférence)...', 'Specify legal questions, target budget, or format (Biougra office / Video call)...', 'حدد أسئلتك القانونية أو الميزانية أو الصيغة المطلوبة (مكتب بيوكرى / اجتماع عبر الفيديو)...')
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold hover:bg-[#0D2537]/90 disabled:opacity-50"
              >
                {submitting
                  ? pick(lang, 'Planification en cours...', 'Scheduling...', 'جارٍ الجدولة...')
                  : pick(lang, 'Confirmer la réunion tripartite & recevoir l’invitation', 'Confirm Tripartite Meeting & Receive Invite', 'تأكيد الاجتماع الثلاثي واستلام الدعوة')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function PricingView({
  lang,
  onNavigate,
}: {
  lang: Language;
  onNavigate: (page: PageId) => void;
}) {
  const tiers = [
    {
      nameFr: 'Pack Audit & Étude Préalable',
      nameEn: 'Due Diligence & Feasibility Pack',
      nameAr: 'حزمة التدقيق والدراسة الأولية',
      price: '3 500 MAD',
      freqFr: 'Par dossier analysé',
      freqEn: 'Per audited dossier',
      freqAr: 'لكل ملف تم تحليله',
      featured: false,
      featuresFr: [
        'Vérification titre foncier & accès eau dessalée Biougra',
        'Audit de rentabilité prévisionnelle sur 5 ans',
        '1 réunion tripartite avec porteur de projet ou expert',
        'Rapport de conformité PDF signé AGRINEX',
      ],
      featuresEn: [
        'Land title & Chtouka desalination quota check',
        '5-year P&L and cashflow feasibility audit',
        '1 moderated tripartite meeting with project owner',
        'Signed AGRINEX compliance PDF report',
      ],
      featuresAr: [
        'التحقق من الرسم العقاري والحصص من المياه المحلاة بشتوكة',
        'تدقيق المردودية التوقعية والتدفقات على 5 سنوات',
        'اجتماع ثلاثي مؤطر مع حامل المشروع أو خبير',
        'تقرير امتثال PDF موقع من AGRINEX',
      ],
    },
    {
      nameFr: 'Mandat Tiers de Confiance Intégral',
      nameEn: 'Full Third-Party Trust Mandate',
      nameAr: 'تفويض الطرف الثالث الموثوق الشامل',
      price: '4 500 MAD / mois',
      freqFr: 'ou commission structurée 2 %',
      freqEn: 'or 2% structured mandate fee',
      freqAr: 'أو عمولة مهيكلة 2 %',
      featured: true,
      featuresFr: [
        'Gestion complète paperasse juridique, baux & statuts',
        'Mise en relation illimitée (techniciens, ouvriers, fret)',
        'Inspection mensuelle sur parcelle à Chtouka avec photos',
        'Contrôle comparatif des factures d’engrais et semences',
      ],
      featuresEn: [
        'Full handling of legal paperwork, leases & filings',
        'Unlimited vetted actor introductions',
        'Monthly geo-dated site inspection in Chtouka',
        'Cross-audited fertilizer & seed procurement invoices',
      ],
      featuresAr: [
        'تدبير كامل للوثائق القانونية وعقود الكراء والأنظمة الأساسية',
        'ربط غير محدود مع الفاعلين الموثقين (تقنيين، عمال، شحن)',
        'تفتيش شهري مصور ومؤرخ على القطعة بشتوكة',
        'مراقبة مقارنة لفواتير الأسمدة والبذور',
      ],
    },
    {
      nameFr: 'Accréditation Prestataire B2B',
      nameEn: 'B2B Partner Accreditation',
      nameAr: 'اعتماد مزود خدمات B2B',
      price: '1 800 MAD / an',
      freqFr: 'Techniciens · Transporteurs · Agences',
      freqEn: 'Technicians · Carriers · Agencies',
      freqAr: 'تقنيون · ناقلون · وكالات',
      featured: false,
      featuresFr: [
        'Vérification dossier (carte grise, permis, diplômes)',
        'Visibilité prioritaire auprès des investisseurs Maroc & UE',
        'Participation aux réunions tripartites qualifiées',
        'Paiements et contrats sécurisés via AGRINEX',
      ],
      featuresEn: [
        'Credential verification (registration, license, certs)',
        'Priority visibility to Morocco & EU investors',
        'Inclusion in qualified tripartite meetings',
        'Structured B2B contracting via AGRINEX',
      ],
      featuresAr: [
        'التحقق من الملف (البطاقة الرمادية، رخصة السياقة، الدبلومات)',
        'أولوية الظهور لدى المستثمرين من المغرب وأوروبا',
        'المشاركة في الاجتماعات الثلاثية المؤهلة',
        'مدفوعات وعقود مؤمنة عبر AGRINEX',
      ],
    },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-medium text-[#688B44]">
          {pick(lang, 'Tarification Transparente', 'Transparent Pricing', 'تسعير شفاف')}
        </p>
        <h1 className="text-3xl font-bold text-[#0D2537]">
          {pick(lang, 'Des honoraires clairs, zéro commission cachée', 'Clear institutional fees, zero hidden markups', 'أتعاب واضحة، صفر عمولات خفية')}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {tiers.map((tier) => (
          <div
            key={tier.nameFr}
            className={`rounded-xl p-7 flex flex-col justify-between border ${
              tier.featured
                ? 'bg-[#0D2537] text-[#F8F7F2] border-[#0D2537]'
                : 'bg-white text-[#0D2537] border-[#C49A6C]/35'
            }`}
          >
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold">
                  {tField(lang, tier.nameFr, tier.nameEn, tier.nameAr)}
                </h2>
                <p
                  className={`text-xs mt-1 ${
                    tier.featured ? 'text-[#F8F7F2]/70' : 'text-[#0D2537]/65'
                  }`}
                >
                  {tField(lang, tier.freqFr, tier.freqEn, tier.freqAr)}
                </p>
              </div>
              <div className="text-3xl font-bold tabular-nums text-[#F2C94C]">
                {tier.price}
              </div>
              <ul className="space-y-2.5 text-sm pt-2">
                {(lang === 'ar'
                  ? tier.featuresAr ?? tier.featuresEn
                  : lang === 'fr'
                    ? tier.featuresFr
                    : tier.featuresEn
                ).map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#688B44] shrink-0 mt-0.5" />
                    <span className={tier.featured ? 'text-[#F8F7F2]/90' : 'text-[#0D2537]/80'}>
                      {f}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => onNavigate('member')}
              className={`mt-8 w-full py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                tier.featured
                  ? 'bg-[#F2C94C] text-[#0D2537] hover:bg-[#F2C94C]/90'
                  : 'bg-[#0D2537] text-[#F8F7F2] hover:bg-[#0D2537]/90'
              }`}
            >
              {pick(lang, 'Activer cette formule', 'Select this plan', 'تفعيل هذه الصيغة')}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FaqView({
  lang,
  onNavigate,
}: {
  lang: Language;
  onNavigate: (page: PageId) => void;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#688B44]">FAQ AGRINEX</p>
        <h1 className="text-3xl font-bold text-[#0D2537]">
          {pick(lang, 'Questions fréquentes sur l’investissement agricole à Biougra', 'Frequently Asked Questions on Moroccan Agri-Investment', 'الأسئلة الشائعة حول الاستثمار الفلاحي ببيوكرى')}
        </h1>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={item.qFr}
              className="bg-white border border-[#C49A6C]/35 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full p-5 text-start flex items-center justify-between gap-4"
              >
                <div>
                  <span className="text-[11px] font-medium text-[#688B44] block mb-0.5">
                    {tField(lang, item.categoryFr, item.categoryEn, item.categoryAr)}
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-[#0D2537]">
                    {tField(lang, item.qFr, item.qEn, item.qAr)}
                  </span>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-[#0D2537] shrink-0 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 text-sm text-[#0D2537]/80 leading-relaxed border-t border-[#C49A6C]/15 pt-3">
                  {tField(lang, item.aFr, item.aEn, item.aAr)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-[#0D2537] text-[#F8F7F2] rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm">
          {pick(lang, 'Une question spécifique sur un terrain à Chtouka ou un projet export ?', 'Have a specific question about Chtouka land or an export project?', 'سؤال محدد حول أرض بشتوكة أو مشروع تصدير؟')}
        </p>
        <button
          onClick={() => onNavigate('contact')}
          className="px-4 py-2 rounded-lg bg-[#F2C94C] text-[#0D2537] text-xs font-semibold whitespace-nowrap shrink-0"
        >
          {pick(lang, 'Contacter un conseiller', 'Contact an Advisor', 'اتصل بمستشار')}
        </button>
      </div>
    </div>
  );
}

export function BlogView({ lang, articles }: { lang: Language; articles: Article[] }) {
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <p className="text-xs font-medium text-[#688B44]">AGRINEX Insights</p>
        <h1 className="text-3xl font-bold text-[#0D2537]">
          {pick(lang, 'Analyses agricoles, dessalement Chtouka & gouvernance export', 'Agricultural insights, Chtouka desalination & export governance', 'تحليلات فلاحية، تحلية مياه شتوكة وحكامة التصدير')}
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {articles.map((art) => (
          <article
            key={art.id}
            onClick={() => setActiveArticle(art)}
            className="cursor-pointer bg-white border border-[#C49A6C]/35 rounded-xl overflow-hidden flex flex-col hover:-translate-y-0.5 transition-transform"
          >
            <img
              src={art.imageUrl}
              alt={tField(lang, art.titleFr, art.titleEn, art.titleAr)}
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover"
            />
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#688B44] mb-1">
                  {tField(lang, art.category, art.category, art.categoryAr)} · {art.readTime}
                </p>
                <h2 className="text-base font-bold text-[#0D2537] mb-2 leading-snug">
                  {tField(lang, art.titleFr, art.titleEn, art.titleAr)}
                </h2>
                <p className="text-xs text-[#0D2537]/75 line-clamp-3">
                  {tField(lang, art.excerptFr, art.excerptEn, art.excerptAr)}
                </p>
              </div>
              <div className="pt-3 border-t border-[#C49A6C]/20 flex items-center justify-between text-xs">
                <span className="text-[#0D2537]/60 tabular-nums">{art.publishedAt}</span>
                <span className="font-semibold text-[#0D2537]">
                  {pick(lang, 'Lire l’analyse', 'Read brief', 'قراءة التحليل')}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {activeArticle && (
        <div className="fixed inset-0 z-50 bg-[#0D2537]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#C49A6C]/40 rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 sm:p-8 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#688B44]">
                  {tField(lang, activeArticle.category, activeArticle.category, activeArticle.categoryAr)} · {activeArticle.publishedAt}
                </p>
                <h2 className="text-2xl font-bold text-[#0D2537] mt-1">
                  {tField(lang, activeArticle.titleFr, activeArticle.titleEn, activeArticle.titleAr)}
                </h2>
              </div>
              <button
                onClick={() => setActiveArticle(null)}
                className="p-1.5 rounded-lg hover:bg-[#F8F7F2]"
                aria-label={pick(lang, 'Fermer', 'Close', 'إغلاق')}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={activeArticle.imageUrl}
              alt={tField(lang, activeArticle.titleFr, activeArticle.titleEn, activeArticle.titleAr)}
              referrerPolicy="no-referrer"
              className="w-full h-56 object-cover rounded-lg"
            />
            <p className="text-sm text-[#0D2537]/85 leading-relaxed whitespace-pre-line">
              {tField(lang, activeArticle.contentFr, activeArticle.contentEn, activeArticle.contentAr)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function ContactView({ lang, user }: { lang: Language; user: AuthUser | null }) {
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(
    pick(
      lang,
      'Demande d’investissement agricole à Biougra',
      'Agricultural investment inquiry in Biougra',
      'طلب استثمار فلاحي ببيوكرى'
    )
  );
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [receipt, setReceipt] = useState<EmailReceipt | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const contactEmail = user?.email || email.trim();
      if (user && user.emailVerified) {
        await api.leads.create({
          name: name.trim(),
          email: contactEmail,
          phone: phone.trim(),
          subject: subject.trim(),
          message: message.trim(),
        });
      }

      const res = await dispatchTransactionalEmail(
        'contact_inquiry',
        contactEmail,
        pick(
          lang,
          `Contact AGRINEX — ${subject.trim()}`,
          `AGRINEX Contact — ${subject.trim()}`,
          `اتصال بـ AGRINEX — ${subject.trim()}`
        ),
        pick(
          lang,
          `Message de ${name.trim()} (${phone.trim()}): ${message.trim()}`,
          `Message from ${name.trim()} (${phone.trim()}): ${message.trim()}`,
          `رسالة من ${name.trim()} (${phone.trim()}): ${message.trim()}`
        ),
        { name, phone, subject }
      );
      setReceipt(res);
      setMessage('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-5 space-y-6">
        <div>
          <p className="text-xs font-medium text-[#688B44]">
            {pick(lang, 'AGRINEX · Bureau Biougra', 'AGRINEX · Biougra Office', 'AGRINEX · مكتب بيوكرى')}
          </p>
          <h1 className="text-3xl font-bold text-[#0D2537] mt-1">
            {pick(lang, 'Parlons de votre projet agricole', 'Discuss your agricultural project', 'لنتحدث عن مشروعك الفلاحي')}
          </h1>
        </div>
        <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-6 space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#688B44] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#0D2537]">
                {pick(lang, 'Siège Opérationnel Biougra', 'Biougra Operating Office', 'المقر التشغيلي بيوكرى')}
              </p>
              <p className="text-[#0D2537]/75">
                {pick(
                  lang,
                  'Avenue Mohammed V, Quartier Administratif, 87200 Biougra, Chtouka-Aït Baha, Maroc',
                  'Avenue Mohammed V, Administrative District, 87200 Biougra, Chtouka-Ait Baha, Morocco',
                  'شارع محمد الخامس، الحي الإداري، 87200 بيوكرى، شتوكة أيت باها، المغرب'
                )}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#688B44] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#0D2537]">
                {pick(lang, 'Horaires d’ouverture', 'Opening hours', 'ساعات العمل')}
              </p>
              <p className="text-[#0D2537]/75">
                {pick(
                  lang,
                  'Lun – Ven : 08h30 – 18h00 · Sam : 09h00 – 13h00',
                  'Mon – Fri: 08:30 – 18:00 · Sat: 09:00 – 13:00',
                  'الإثنين – الجمعة: 08:30 – 18:00 · السبت: 09:00 – 13:00'
                )}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-[#688B44] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#0D2537]">
                {pick(lang, 'Ligne directe & WhatsApp B2B', 'Direct line & B2B WhatsApp', 'الخط المباشر وواتساب B2B')}
              </p>
              <p className="text-[#0D2537]/75">+212 5 28 81 00 00 · +212 6 00 00 00 00</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-[#688B44] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-[#0D2537]">
                {pick(lang, 'Email Direction', 'Management Email', 'بريد الإدارة')}
              </p>
              <p className="text-[#0D2537]/75">Agrinex.support1@gmail.com</p>
            </div>
          </div>
          <a
            href="https://wa.me/212600000000?text=Bonjour%20AGRINEX%20Biougra%2C%20je%20souhaite%20investir."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#688B44] text-white text-xs font-semibold hover:bg-[#688B44]/90"
          >
            <MessageCircle className="w-4 h-4" />
            <span>
              {pick(lang, 'Ouvrir WhatsApp Business Direct', 'Open WhatsApp Business Direct', 'فتح واتساب الأعمال المباشر')}
            </span>
          </a>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-[#C49A6C]/35 rounded-xl p-6 sm:p-8">
        <h2 className="text-xl font-bold text-[#0D2537] mb-5">
          {pick(lang, 'Envoyer une demande directe par email', 'Send a direct email inquiry', 'إرسال طلب مباشر عبر البريد الإلكتروني')}
        </h2>
        {receipt ? (
          <div className="p-6 rounded-xl bg-[#F8F7F2] border border-[#688B44]/40 space-y-3">
            <div className="flex items-center gap-2 text-[#688B44] font-bold">
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {pick(lang, `Message transmis (${receipt.id})`, `Message sent (${receipt.id})`, `تم إرسال الرسالة (${receipt.id})`)}
              </span>
            </div>
            <p className="text-sm text-[#0D2537]/80">
              {pick(
                lang,
                `Un email récapitulatif a été envoyé à ${receipt.to} avec copie à ${receipt.ccAdmin}.`,
                `A summary email was sent to ${receipt.to} with a copy to ${receipt.ccAdmin}.`,
                `تم إرسال بريد تلخيصي إلى ${receipt.to} مع نسخة إلى ${receipt.ccAdmin}.`
              )}
            </p>
            <button
              onClick={() => setReceipt(null)}
              className="text-xs font-semibold text-[#0D2537] underline"
            >
              {pick(lang, 'Envoyer un autre message', 'Send another message', 'إرسال رسالة أخرى')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={pick(lang, 'Nom / Société *', 'Name / Company *', 'الاسم / الشركة *')}
                className="px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="email"
                required
                value={user?.email || email}
                onChange={(e) => {
                  if (!user) setEmail(e.target.value);
                }}
                readOnly={Boolean(user)}
                title={
                  user
                    ? pick(lang, 'Email de votre compte AGRINEX (non modifiable)', 'Your AGRINEX account email (read-only)', 'بريد حسابك في AGRINEX (غير قابل للتعديل)')
                    : undefined
                }
                placeholder={pick(lang, 'Email *', 'Email *', 'البريد الإلكتروني *')}
                className={`px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm ${
                  user ? 'text-[#0D2537]/70 cursor-not-allowed' : ''
                }`}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={pick(lang, 'Téléphone / WhatsApp', 'Phone / WhatsApp', 'الهاتف / واتساب')}
                className="px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={pick(lang, 'Objet', 'Subject', 'الموضوع')}
                className="px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
              />
            </div>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                pick(lang, 'Décrivez votre besoin (investissement, terrain à Chtouka, engrais, transport...)', 'Describe your inquiry (investment, Chtouka land, inputs, freight...)', 'صف حاجتك (استثمار، أرض بشتوكة، أسمدة، نقل...)')
              }
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#C49A6C]/40 bg-[#F8F7F2] text-sm"
            />
            <button
              type="submit"
              disabled={sending}
              className="px-6 py-3 rounded-lg bg-[#0D2537] text-[#F8F7F2] text-sm font-semibold hover:bg-[#0D2537]/90 disabled:opacity-50"
            >
              {sending
                ? pick(lang, 'Envoi en cours...', 'Sending...', 'جارٍ الإرسال...')
                : pick(lang, 'Envoyer ma demande', 'Send Inquiry', 'إرسال طلبي')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function PrivacyView({ lang }: { lang: Language }) {
  return (
    <div className="max-w-[900px] mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="bg-white border border-[#C49A6C]/35 rounded-xl p-7 sm:p-9 space-y-5">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#688B44]">
          <Lock className="w-4 h-4" />
          <span>
            {pick(
              lang,
              'Loi 09-08 Maroc (CNDP) · RGPD Union Européenne',
              'Morocco Law 09-08 (CNDP) · EU GDPR',
              'القانون 09-08 المغربي (CNDP) · اللائحة الأوروبية GDPR'
            )}
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0D2537]">
          {pick(lang, 'Politique de Confidentialité & Protection des Informations Personnelles', 'Privacy Policy & Protection of Personal Information', 'سياسة الخصوصية وحماية المعلومات الشخصية')}
        </h1>
        <div className="space-y-4 text-sm text-[#0D2537]/80 leading-relaxed">
          <p>
            {pick(lang, 'AGRINEX accorde une importance absolue à la confidentialité des données personnelles collectées auprès des investisseurs, porteurs de projets, techniciens, sociétés de main-d’œuvre et transporteurs.', 'AGRINEX places utmost priority on protecting the confidentiality of personal data collected from investors, project owners, technicians, labor agencies, and transporters.', 'تولي AGRINEX أهمية قصوى لسرية البيانات الشخصية المجمعة من المستثمرين وحاملي المشاريع والتقنيين وشركات اليد العاملة والناقلين.')}
          </p>
          <h2 className="text-base font-bold text-[#0D2537] pt-2">
            {pick(lang, '1. Données collectées & finalité exclusive', '1. Data Collected & Purpose', '1. البيانات المجمعة والغاية الحصرية')}
          </h2>
          <p>
            {pick(lang, 'Les informations d’identification (CIN, Passeport, Registre du Commerce, Carte Grise, Permis de Conduire, coordonnées téléphoniques et fourchettes d’investissement) sont collectées uniquement pour sécuriser les mises en relation, prévenir l’intermédiation informelle et établir vos dossiers juridiques et commandes.', 'Identification records (National ID, Passport, Corporate Registry, Vehicle Registration, Driver License, phone contacts, and investment budgets) are strictly collected to verify counterparties, eliminate informal brokerage, and process legal dossiers and orders.', 'تُجمع بيانات الهوية (البطاقة الوطنية، جواز السفر، السجل التجاري، البطاقة الرمادية، رخصة السياقة، أرقام الهاتف ونطاقات الاستثمار) فقط لتأمين الربط بين الأطراف والوقاية من الوساطة غير الرسمية وإعداد ملفاتك القانونية وطلباتك.')}
          </p>
          <h2 className="text-base font-bold text-[#0D2537] pt-2">
            {pick(lang, '2. Isolation & contrôle d’accès', '2. Isolation & Access Control', '2. العزل ومراقبة الولوج')}
          </h2>
          <p>
            {pick(lang, 'Chaque fiche membre est isolée par contrôle d’identité vérifiée : seul le titulaire du compte vérifié et l’administrateur habilité AGRINEX peuvent consulter ou mettre à jour les pièces justificatives. Aucune donnée personnelle n’est vendue ou cédée à des tiers non mandatés.', 'Each member record is strictly isolated by verified authentication: only the verified account holder and authorized AGRINEX administrators may view or update sensitive documents. No personal data is ever sold to third parties.', 'كل بطاقة عضو معزولة عبر التحقق من الهوية: فقط صاحب الحساب الموثق والمشرف المخول في AGRINEX يمكنهما الاطلاع على الوثائق المثبتة أو تحديثها. لا تُباع أي بيانات شخصية أو تُحال إلى أطراف غير مفوضة.')}
          </p>
          <h2 className="text-base font-bold text-[#0D2537] pt-2">
            {pick(lang, '3. Vos droits (Accès, Rectification, Suppression)', '3. Your Rights', '3. حقوقك (الولوج، التصحيح، الحذف)')}
          </h2>
          <p>
            {pick(lang, 'Vous pouvez modifier votre dossier à tout moment dans votre Espace Membre ou demander l’exportation / suppression intégrale de vos données auprès de notre délégué à la protection des données : Agrinex.support1@gmail.com.', 'You may update your profile at any time from your Member Space or request full export or deletion by writing to our Data Protection Officer at Agrinex.support1@gmail.com.', 'يمكنك تعديل ملفك في أي وقت في فضاء الأعضاء أو طلب تصدير/حذف جميع بياناتك لدى مندوب حماية البيانات: Agrinex.support1@gmail.com.')}
          </p>
        </div>
      </div>
    </div>
  );
}
