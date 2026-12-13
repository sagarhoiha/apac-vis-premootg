import React, { useState } from 'react';
import { Team, Arbitrator, Oralist } from '../types';
import {
  CheckCircle2,
  Plus,
  Trash2,
  ArrowRight,
  Users,
  Gavel,
} from 'lucide-react';

interface RegistrationPageProps {
  onRegisterTeam: (team: Team) => void;
  onRegisterArbitrator: (arb: Arbitrator) => void;
  onNavigate?: (tab: string, teamId?: string) => void;
}

const GENERAL_ROUND_DAYS = [
  { key: 'day1', label: 'Availability on Day-1 (Saturday, 30-Jan-2027) (General rounds)' },
  { key: 'day2', label: 'Availability on Day-2 (Sunday, 31 January 2027) (General rounds)' },
  { key: 'day3', label: 'Availability on Day-3 (Saturday, 6th February 2027) (General rounds)' },
  { key: 'day4', label: 'Availability on Day-4 (Sunday, 7th February 2027) (General rounds)' },
];

const GENERAL_ROUND_SLOTS = [
  '8 AM to 10 AM (Hong Kong Time)',
  '10 AM to 12 PM (Hong Kong Time)',
  '12 PM to 2 PM (Hong Kong Time)',
  '2 PM to 4 PM (Hong Kong Time)',
  '4 PM to 6 PM (Hong Kong Time)',
  '6 PM to 8 PM (Hong Kong Time)',
  '8 PM to 10 PM (Hong Kong Time)',
  'NOT Available',
];

const ELIMINATION_ROUND_DAYS = [
  {
    key: 'elimDay1',
    label: 'Availability on Day-1 (Monday, 1st March 2027) (Elimination rounds)',
    slots: [
      '10 AM to 12 PM (Malaysian Time)',
      '12 PM to 2 PM (Malaysian Time)',
      '2 PM to 4 PM (Malaysian Time)',
      'NOT Available',
    ],
  },
  {
    key: 'elimDay2',
    label: 'Availability on Day-2 (Tuesday 2nd March 2027) (Elimination rounds)',
    slots: [
      '10 AM to 12 PM (Malaysian Time)',
      '2 PM to 4 PM (Malaysian Time)',
      'NOT Available',
    ],
  },
  {
    key: 'elimDay3',
    label: 'Availability on Day-3 (Wednesday 3rd March 2027) (Elimination rounds)',
    slots: [
      '10 AM to 12 PM (Malaysian Time)',
      '2 PM to 4 PM (Malaysian Time)',
      'NOT Available',
    ],
  },
];

const CASE_COUNT_OPTIONS = ['0-2', '3-5', '6-10', '11-20', '20+'];

interface MemberDraft {
  id: string;
  name: string;
  email: string;
  phone: string;
  passportNumber: string;
  assignedSide: Oralist['assignedSide'];
  isPrimaryMember?: boolean;
}

export const RegistrationPage: React.FC<RegistrationPageProps> = ({
  onRegisterTeam,
  onRegisterArbitrator,
  onNavigate,
}) => {
  // Observer Pass removed per Page 7 feedback — only University Team and Arbitrator
  const [activeTab, setActiveTab] = useState<'team' | 'arbitrator'>('team');
  const [submittedSuccess, setSubmittedSuccess] = useState<string | null>(null);
  const [submittedTeamId, setSubmittedTeamId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // =========================================================================
  // FORM 1: UNIVERSITY REGISTRATION (Exact 2027 Google Form Fields + 2–20 Members)
  // =========================================================================
  const [teamForm, setTeamForm] = useState({
    isAuthorized: 'Yes' as 'Yes' | 'No',
    involvement: 'Coach' as 'Coach' | 'Student' | 'Other',
    involvementOther: '',
    universityName: '',
    streetAddress: '',
    city: '',
    country: '',
    legalSystem: 'Common Law' as 'Common Law' | 'Civil Law' | 'Other',
    legalSystemOther: '',

    // Details of Authorised Contact (#1 Mandatory)
    primaryPrefix: 'Mr.' as 'Mr.' | 'Ms.' | 'Mrs.',
    primaryName: '',
    primaryWhatsapp: '',
    primaryEmail: '',
    primaryProgramme: '',
    primaryYear: '',

    // Details of Additional Contact (Optional)
    additionalPrefix: '' as '' | 'Mr.' | 'Ms.' | 'Mrs.',
    additionalName: '',
    additionalWhatsapp: '',
    additionalEmail: '',
    additionalProgramme: '',
    additionalYear: '',

    // 4 Mandatory Declarations
    declRules: false,
    declParticipation: false,
    declFee: false,
    declPersonalInfo: false,
  });

  // Dynamic 2 to 20 Team Members Roster (with mandatory individual emails for post-acceptance login)
  const [teamMembers, setTeamMembers] = useState<MemberDraft[]>([
    { id: 'm-1', name: '', email: '', phone: '', passportNumber: '', assignedSide: 'Claimant', isPrimaryMember: true },
    { id: 'm-2', name: '', email: '', phone: '', passportNumber: '', assignedSide: 'Respondent', isPrimaryMember: false },
  ]);

  const handleAddMember = () => {
    if (teamMembers.length >= 20) return;
    setTeamMembers((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}-${prev.length + 1}`,
        name: '',
        email: '',
        phone: '',
        passportNumber: '',
        assignedSide: prev.length % 2 === 0 ? 'Claimant' : 'Respondent',
      },
    ]);
  };

  const handleRemoveMember = (id: string) => {
    if (teamMembers.length <= 2) return;
    setTeamMembers((prev) => prev.filter((m) => m.id !== id));
  };

  const handleUpdateMember = (id: string, field: keyof MemberDraft, value: string) => {
    setTeamMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  // =========================================================================
  // FORM 2: ARBITRATORS REGISTRATION (Exact 2027 Google Form Fields)
  // =========================================================================
  const [arbForm, setArbForm] = useState({
    prefix: '',
    name: '',
    gender: 'Prefer not to say',
    email: '',
    country: '',
    nationality: '',
    mobileNumber: '',
    whatsappNumber: '',
    profileUrl: '',
    shortBio: '',
    legalBackground: 'Common Law',
    hasAffiliation: 'No' as 'Yes' | 'No',
    affiliatedTeamName: '',
    coachedPreviously: 'No' as 'Yes' | 'No',
    coachedTeamYears: '',
    arbitratedBefore: 'No' as 'Yes' | 'No',
    arbitratedYears: '',
    casesArbitrated: '0-2',
    casesAsCounsel: '0-2',
    casesAsTribunalSecretary: '0-2',
    certificationDate: '',
    isPracticingLawyer: 'Yes' as 'Yes' | 'No',
    qualificationYear: '',
    primaryOccupation: 'Arbitrator',
    otherOccupation: '',
    arbitrationQualifications: '',
    generalAvailability: {
      day1: [] as string[],
      day2: [] as string[],
      day3: [] as string[],
      day4: [] as string[],
    },
    eliminationAvailability: {
      elimDay1: [] as string[],
      elimDay2: [] as string[],
      elimDay3: [] as string[],
    },
    declRules: false,
  });

  const bioWordCount = arbForm.shortBio.trim()
    ? arbForm.shortBio.trim().split(/\s+/).length
    : 0;

  const toggleGeneralSlot = (dayKey: keyof typeof arbForm.generalAvailability, slot: string) => {
    setArbForm((prev) => {
      const current = prev.generalAvailability[dayKey];
      let next: string[];
      if (slot === 'NOT Available') {
        next = current.includes('NOT Available') ? [] : ['NOT Available'];
      } else {
        const withoutNA = current.filter((s) => s !== 'NOT Available');
        next = withoutNA.includes(slot)
          ? withoutNA.filter((s) => s !== slot)
          : [...withoutNA, slot];
      }
      return {
        ...prev,
        generalAvailability: {
          ...prev.generalAvailability,
          [dayKey]: next,
        },
      };
    });
  };

  const toggleElimSlot = (dayKey: keyof typeof arbForm.eliminationAvailability, slot: string) => {
    setArbForm((prev) => {
      const current = prev.eliminationAvailability[dayKey];
      let next: string[];
      if (slot === 'NOT Available') {
        next = current.includes('NOT Available') ? [] : ['NOT Available'];
      } else {
        const withoutNA = current.filter((s) => s !== 'NOT Available');
        next = withoutNA.includes(slot)
          ? withoutNA.filter((s) => s !== slot)
          : [...withoutNA, slot];
      }
      return {
        ...prev,
        eliminationAvailability: {
          ...prev.eliminationAvailability,
          [dayKey]: next,
        },
      };
    });
  };

  // =========================================================================
  // SUBMIT HANDLERS
  // =========================================================================
  const handleTeamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (teamForm.isAuthorized !== 'Yes') {
      setFormError('You must be authorized to register and act on behalf of the school.');
      return;
    }

    const filledMembers = teamMembers.filter((m) => m.name.trim().length > 0);
    if (filledMembers.length < 2 || filledMembers.length > 20) {
      setFormError('Please provide between 2 and 20 team members with their full names.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const missingEmailMember = filledMembers.find((m) => !emailRegex.test(m.email.trim()));
    if (missingEmailMember) {
      setFormError(
        `A valid individual email address is required for every team member (missing or invalid email for "${missingEmailMember.name}"). Individual emails are required so each member can create login credentials once your team is officially accepted.`
      );
      return;
    }

    const seenEmails = new Set<string>();
    for (const m of filledMembers) {
      const lower = m.email.trim().toLowerCase();
      if (seenEmails.has(lower)) {
        setFormError(
          `Duplicate email address detected (${m.email.trim()}). Each team member must have a unique email address for individual portal access.`
        );
        return;
      }
      seenEmails.add(lower);
    }

    if (
      !teamForm.declRules ||
      !teamForm.declParticipation ||
      !teamForm.declFee ||
      !teamForm.declPersonalInfo
    ) {
      setFormError('All four declarations must be agreed to before submitting registration.');
      return;
    }

    const generatedId = `team-${Date.now()}`;
    const internalCode = `AP-${Math.floor(200 + Math.random() * 700)}`;
    const instLower = teamForm.universityName.toLowerCase();
    const divTag: Team['divisionTag'] = instLower.includes('vis vienna')
      ? 'Vis Vienna'
      : instLower.includes('vis east')
      ? 'Vis East'
      : 'Standard';

    const newTeam: Team = {
      id: generatedId,
      teamCode: internalCode,
      institution: teamForm.universityName.trim(),
      divisionTag: divTag,
      visDivisionTag: divTag,
      country: teamForm.country.trim(),
      streetAddress: teamForm.streetAddress.trim(),
      city: teamForm.city.trim(),
      legalSystem:
        teamForm.legalSystem === 'Other'
          ? teamForm.legalSystemOther.trim() || 'Other'
          : teamForm.legalSystem,
      isAuthorizedToRegister: true,
      registeringPersonRole: teamForm.involvement,
      coachName:
        teamForm.involvement === 'Coach'
          ? `${teamForm.primaryPrefix} ${teamForm.primaryName}`.trim()
          : teamForm.additionalName
          ? `${teamForm.additionalPrefix} ${teamForm.additionalName}`.trim()
          : `${teamForm.primaryPrefix} ${teamForm.primaryName}`.trim(),
      coachEmail: teamForm.primaryEmail.trim(),
      contactPersonPrefix: teamForm.primaryPrefix,
      contactPersonName: `${teamForm.primaryPrefix} ${teamForm.primaryName}`.trim(),
      contactPersonEmail: teamForm.primaryEmail.trim(),
      contactPersonPhone: teamForm.primaryWhatsapp.trim(),
      contactPersonWhatsapp: teamForm.primaryWhatsapp.trim(),
      contactPersonProgramme: teamForm.primaryProgramme.trim() || undefined,
      contactPersonYearOfStudy: teamForm.primaryYear.trim() || undefined,
      secondaryContactEmail: teamForm.additionalEmail.trim() || undefined,
      additionalContact: teamForm.additionalName.trim()
        ? {
            prefix: teamForm.additionalPrefix || undefined,
            name: teamForm.additionalName.trim(),
            whatsapp: teamForm.additionalWhatsapp.trim() || undefined,
            email: teamForm.additionalEmail.trim() || undefined,
            programme: teamForm.additionalProgramme.trim() || undefined,
            yearOfStudy: teamForm.additionalYear.trim() || undefined,
          }
        : undefined,
      declarationsAccepted: {
        rules: teamForm.declRules,
        participationPledge: teamForm.declParticipation,
        nonRefundableFee: teamForm.declFee,
        personalInfoAuthority: teamForm.declPersonalInfo,
      },
      oralists: filledMembers.map((m, idx) => ({
        id: `${generatedId}-m-${idx + 1}`,
        name: m.name.trim(),
        email: m.email.trim().toLowerCase(),
        phone: m.phone.trim() || undefined,
        passportNumber: m.passportNumber.trim() || undefined,
        assignedSide: m.assignedSide,
        isPrimaryMember:
          Boolean(m.isPrimaryMember) ||
          m.email.trim().toLowerCase() === teamForm.primaryEmail.trim().toLowerCase(),
      })),
      status: 'Pending Review',
      paymentStatus: 'Awaiting Invoice',
      memberAccessOverride: 'inherit',
      registrationSubmittedAt: new Date().toISOString().slice(0, 10),
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      totalOralScore: 0,
      averageOralScore: 0,
      averageScorePerArbitrator: 0,
    };

    onRegisterTeam(newTeam);
    setSubmittedTeamId(generatedId);
    setSubmittedSuccess(
      `Registration received for ${newTeam.institution} (${filledMembers.length} team members with individual email IDs recorded). Next Steps: (1) Organising Committee sends Confirmation Letter & Official Invoice; (2) Primary Contact (${newTeam.contactPersonEmail}) activates credentials & uploads Payment Proof; (3) Upon official acceptance, individual team members may activate their own credentials to access the Team Portal.`
    );
  };

  const handleArbitratorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (bioWordCount > 200) {
      setFormError('Short Bio must not exceed 200 words.');
      return;
    }

    const missingGenDay = GENERAL_ROUND_DAYS.find(
      (d) =>
        arbForm.generalAvailability[d.key as keyof typeof arbForm.generalAvailability].length === 0
    );
    if (missingGenDay) {
      setFormError(`Please select at least one option (or NOT Available) for ${missingGenDay.label}.`);
      return;
    }

    const missingElimDay = ELIMINATION_ROUND_DAYS.find(
      (d) =>
        arbForm.eliminationAvailability[d.key as keyof typeof arbForm.eliminationAvailability]
          .length === 0
    );
    if (missingElimDay) {
      setFormError(
        `Please select at least one option (or NOT Available) for ${missingElimDay.label}.`
      );
      return;
    }

    if (!arbForm.declRules) {
      setFormError('Please agree to the registration rules declaration before submitting.');
      return;
    }

    const conflicts: string[] = [];
    if (arbForm.hasAffiliation === 'Yes' && arbForm.affiliatedTeamName.trim()) {
      conflicts.push(
        ...arbForm.affiliatedTeamName
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      );
    }
    if (arbForm.coachedPreviously === 'Yes' && arbForm.coachedTeamYears.trim()) {
      conflicts.push(arbForm.coachedTeamYears.trim());
    }

    const canSitKL = Object.values(arbForm.eliminationAvailability).some(
      (slots) => slots.length > 0 && !slots.includes('NOT Available')
    );

    const effectiveOccupation =
      arbForm.primaryOccupation === 'Other'
        ? arbForm.otherOccupation.trim() || 'Other'
        : arbForm.primaryOccupation;

    const newArb: Arbitrator = {
      id: `arb-${Date.now()}`,
      prefix: arbForm.prefix.trim(),
      name: `${arbForm.prefix.trim()} ${arbForm.name.trim()}`.trim(),
      gender: arbForm.gender,
      email: arbForm.email.trim(),
      jurisdiction: arbForm.country.trim(),
      nationality: arbForm.nationality.trim(),
      mobileNumber: arbForm.mobileNumber.trim(),
      whatsappNumber: arbForm.whatsappNumber.trim() || undefined,
      profileUrl: arbForm.profileUrl.trim() || undefined,
      bio: arbForm.shortBio.trim() || undefined,
      legalBackground: arbForm.legalBackground,
      hasTeamAffiliation: arbForm.hasAffiliation === 'Yes',
      affiliatedTeamName: arbForm.affiliatedTeamName.trim() || undefined,
      hasCoachedPreviously: arbForm.coachedPreviously === 'Yes',
      coachedTeamYears: arbForm.coachedTeamYears.trim() || undefined,
      hasArbitratedBefore: arbForm.arbitratedBefore === 'Yes',
      arbitratedYears: arbForm.arbitratedYears.trim() || undefined,
      casesArbitrated: arbForm.casesArbitrated,
      casesAsCounsel: arbForm.casesAsCounsel,
      casesAsTribunalSecretary: arbForm.casesAsTribunalSecretary,
      certificationDate: arbForm.certificationDate,
      isPracticingLawyer: arbForm.isPracticingLawyer === 'Yes',
      qualificationYear: arbForm.qualificationYear.trim() || undefined,
      primaryOccupation: effectiveOccupation,
      otherOccupation: arbForm.otherOccupation.trim() || undefined,
      arbitrationQualifications: arbForm.arbitrationQualifications.trim() || undefined,
      generalAvailability: arbForm.generalAvailability,
      eliminationAvailability: arbForm.eliminationAvailability,
      title: effectiveOccupation,
      institution: arbForm.country.trim(),
      experienceLevel:
        arbForm.casesArbitrated === '20+' || arbForm.casesArbitrated === '11-20'
          ? 'Distinguished Arbitrator'
          : arbForm.primaryOccupation === 'Academic'
          ? 'Academic Fellow'
          : 'Senior Partner',
      conflictUniversities: conflicts,
      availability: ['Round 1', 'Round 2', 'Round 3', 'Round 4'],
      roundsJudgedCount: 0,
      canSitInPersonKL: canSitKL,
      status: 'Pending Confirmation',
    };

    onRegisterArbitrator(newArb);
    setSubmittedTeamId(null);
    setSubmittedSuccess(
      `Arbitrator registration received for ${newArb.name}. Your availability and conflict disclosures have been recorded for the Organising Committee.`
    );
  };

  const inputCls =
    'w-full px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white text-neutral-950 focus:outline-none focus:border-neutral-950';
  const labelCls = 'block text-xs font-semibold text-neutral-800 mb-1';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 bg-white text-neutral-950">
      {/* Header */}
      <div className="border-b border-neutral-200 pb-6 space-y-2">
        <div className="text-xs font-mono uppercase tracking-wider text-neutral-500">
          AIAC Asia Pacific Vis Pre-Moot 2027
        </div>
        <h1 className="text-3xl font-bold font-serif text-neutral-950">
          Registration
        </h1>
        <p className="text-sm text-neutral-600">
          General Rounds: 30–31 January &amp; 6–7 February 2027 (Online, 8 AM–10 PM HKT) · Elimination Rounds: 1–5 March 2027 (In-Person, AIAC Kuala Lumpur).
        </p>
      </div>

      {/* 4-Stage Lifecycle (Step 1 simplified to "Registration") */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 border border-neutral-200 rounded-lg p-4 bg-neutral-50">
        {[
          { step: '01', title: 'Registration', desc: 'Submit university or arbitrator registration form.' },
          { step: '02', title: 'Review & Invoice', desc: 'Organising Committee issues Confirmation & US$100 Invoice.' },
          { step: '03', title: 'Payment Proof', desc: 'Remit fee via bank transfer or PayPal & upload advice.' },
          { step: '04', title: 'Receipt & Access', desc: 'Official Payment Receipt issued & portal unlocked.' },
        ].map((item) => (
          <div key={item.step} className="space-y-1">
            <div className="text-[11px] font-mono text-neutral-500">
              Step {item.step}
            </div>
            <div className="text-xs font-bold text-neutral-950">{item.title}</div>
            <p className="text-[11px] text-neutral-600 leading-snug">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Registration Type Selector (University Team vs Arbitrator only) */}
      <div className="flex items-center gap-2 border-b border-neutral-200">
        <button
          type="button"
          onClick={() => {
            setActiveTab('team');
            setSubmittedSuccess(null);
            setFormError(null);
          }}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors inline-flex items-center gap-2 ${
            activeTab === 'team'
              ? 'border-neutral-950 text-neutral-950'
              : 'border-transparent text-neutral-500 hover:text-neutral-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>University Registration</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('arbitrator');
            setSubmittedSuccess(null);
            setFormError(null);
          }}
          className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors inline-flex items-center gap-2 ${
            activeTab === 'arbitrator'
              ? 'border-neutral-950 text-neutral-950'
              : 'border-transparent text-neutral-500 hover:text-neutral-900'
          }`}
        >
          <Gavel className="w-4 h-4" />
          <span>Arbitrators Registration</span>
        </button>
      </div>

      {/* Error / Success Messages */}
      {formError && (
        <div className="p-4 rounded-md border border-red-300 bg-red-50 text-sm text-red-900">
          {formError}
        </div>
      )}

      {submittedSuccess && (
        <div className="p-5 rounded-lg border border-neutral-900 bg-neutral-50 space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm text-neutral-800">
              <p className="font-semibold text-neutral-950">Registration Submitted</p>
              <p>{submittedSuccess}</p>
            </div>
          </div>
          {submittedTeamId && onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('team-portal', submittedTeamId)}
              className="px-4 py-2 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <span>Go to University Team Portal</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 1: UNIVERSITY REGISTRATION                                        */}
      {/* ===================================================================== */}
      {activeTab === 'team' && (
        <form
          onSubmit={handleTeamSubmit}
          className="p-6 sm:p-8 rounded-lg border border-neutral-200 bg-white space-y-8"
        >
          <div className="border-b border-neutral-200 pb-4">
            <h2 className="text-xl font-bold font-serif text-neutral-950">
              University Registration
            </h2>
          </div>

          {/* Section 1: Institutional Details */}
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className={labelCls}>
                  Are you authorized to register for the AIAC APAC Pre-Moot and act on behalf of the school? *
                </label>
                <div className="flex items-center gap-5 pt-1.5 text-sm">
                  {(['Yes', 'No'] as const).map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="isAuthorized"
                        value={opt}
                        checked={teamForm.isAuthorized === opt}
                        onChange={() => setTeamForm({ ...teamForm, isAuthorized: opt })}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelCls}>
                  What is your involvement with this team registration? *
                </label>
                <div className="flex flex-wrap items-center gap-4 pt-1.5 text-sm">
                  {(['Coach', 'Student', 'Other'] as const).map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="involvement"
                        value={opt}
                        checked={teamForm.involvement === opt}
                        onChange={() => setTeamForm({ ...teamForm, involvement: opt })}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
                {teamForm.involvement === 'Other' && (
                  <input
                    type="text"
                    required
                    placeholder="Please specify your involvement"
                    value={teamForm.involvementOther}
                    onChange={(e) => setTeamForm({ ...teamForm, involvementOther: e.target.value })}
                    className={`${inputCls} mt-2`}
                  />
                )}
              </div>
            </div>

            <div>
              <label className={labelCls}>Name of University / Law School *</label>
              <p className="text-xs text-neutral-500 mb-1.5">
                If two teams from the same university are participating — one in Vis Vienna and the other in Vis East — please specify this by mentioning the university name followed by (Vis Vienna Team / Vis East Team) in brackets. If not, you may simply enter the university name.
              </p>
              <input
                type="text"
                required
                value={teamForm.universityName}
                onChange={(e) => setTeamForm({ ...teamForm, universityName: e.target.value })}
                placeholder="e.g., National University of Singapore"
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-3">
                <label className={labelCls}>Street address *</label>
                <input
                  type="text"
                  required
                  value={teamForm.streetAddress}
                  onChange={(e) => setTeamForm({ ...teamForm, streetAddress: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>City *</label>
                <input
                  type="text"
                  required
                  value={teamForm.city}
                  onChange={(e) => setTeamForm({ ...teamForm, city: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Country *</label>
                <input
                  type="text"
                  required
                  value={teamForm.country}
                  onChange={(e) => setTeamForm({ ...teamForm, country: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Legal System *</label>
                <select
                  value={teamForm.legalSystem}
                  onChange={(e) =>
                    setTeamForm({
                      ...teamForm,
                      legalSystem: e.target.value as 'Common Law' | 'Civil Law' | 'Other',
                    })
                  }
                  className={inputCls}
                >
                  <option value="Common Law">Common Law</option>
                  <option value="Civil Law">Civil Law</option>
                  <option value="Other">Other</option>
                </select>
                {teamForm.legalSystem === 'Other' && (
                  <input
                    type="text"
                    required
                    placeholder="Specify legal system"
                    value={teamForm.legalSystemOther}
                    onChange={(e) => setTeamForm({ ...teamForm, legalSystemOther: e.target.value })}
                    className={`${inputCls} mt-2`}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Details of Authorised Contact */}
          <div className="pt-6 border-t border-neutral-200 space-y-4">
            <div>
              <h3 className="text-base font-bold font-serif text-neutral-950">
                Details of Authorised Contact
              </h3>
              <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                Person(s) to whom the Problem and other communications about the competition should be sent: One principal contact is mandatory and you may name up to two other persons to whom communications will be sent. This may be a coach, teacher or team member. The #1 contact is responsible for ensuring that all team members receive all messages and information from the APAC Pre-Moot administration, both during and after the Moot.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>Prefix *</label>
                <select
                  required
                  value={teamForm.primaryPrefix}
                  onChange={(e) =>
                    setTeamForm({
                      ...teamForm,
                      primaryPrefix: e.target.value as 'Mr.' | 'Ms.' | 'Mrs.',
                    })
                  }
                  className={inputCls}
                >
                  <option value="Mr.">Mr.</option>
                  <option value="Ms.">Ms.</option>
                  <option value="Mrs.">Mrs.</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Name *</label>
                <input
                  type="text"
                  required
                  value={teamForm.primaryName}
                  onChange={(e) => setTeamForm({ ...teamForm, primaryName: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Whatsapp / contact number *</label>
                <input
                  type="text"
                  required
                  placeholder="+65 ..."
                  value={teamForm.primaryWhatsapp}
                  onChange={(e) => setTeamForm({ ...teamForm, primaryWhatsapp: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>
                  Email ID (for the purpose of all official communications) *
                </label>
                <input
                  type="email"
                  required
                  value={teamForm.primaryEmail}
                  onChange={(e) => setTeamForm({ ...teamForm, primaryEmail: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Programme of Study</label>
                <input
                  type="text"
                  placeholder="e.g., LL.B. / J.D."
                  value={teamForm.primaryProgramme}
                  onChange={(e) => setTeamForm({ ...teamForm, primaryProgramme: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Year of Study</label>
                <input
                  type="text"
                  placeholder="e.g., Year 3"
                  value={teamForm.primaryYear}
                  onChange={(e) => setTeamForm({ ...teamForm, primaryYear: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Details of Additional Contact (If any) */}
          <div className="pt-6 border-t border-neutral-200 space-y-4">
            <h3 className="text-base font-bold font-serif text-neutral-950">
              Details of Additional Contact (If any)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>Prefix</label>
                <select
                  value={teamForm.additionalPrefix}
                  onChange={(e) =>
                    setTeamForm({
                      ...teamForm,
                      additionalPrefix: e.target.value as '' | 'Mr.' | 'Ms.' | 'Mrs.',
                    })
                  }
                  className={inputCls}
                >
                  <option value="">Select...</option>
                  <option value="Mr.">Mr.</option>
                  <option value="Ms.">Ms.</option>
                  <option value="Mrs.">Mrs.</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Name</label>
                <input
                  type="text"
                  value={teamForm.additionalName}
                  onChange={(e) => setTeamForm({ ...teamForm, additionalName: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Whatsapp / contact number</label>
                <input
                  type="text"
                  value={teamForm.additionalWhatsapp}
                  onChange={(e) => setTeamForm({ ...teamForm, additionalWhatsapp: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>
                  Email-ID (for the purpose of all official communications)
                </label>
                <input
                  type="email"
                  value={teamForm.additionalEmail}
                  onChange={(e) => setTeamForm({ ...teamForm, additionalEmail: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div className="md:col-span-2">
                <label className={labelCls}>Programme of study</label>
                <input
                  type="text"
                  value={teamForm.additionalProgramme}
                  onChange={(e) => setTeamForm({ ...teamForm, additionalProgramme: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Year of Study</label>
                <input
                  type="text"
                  value={teamForm.additionalYear}
                  onChange={(e) => setTeamForm({ ...teamForm, additionalYear: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Team Members Roster (2 to 20 Members — Individual Emails Required) */}
          <div className="pt-6 border-t border-neutral-200 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold font-serif text-neutral-950">
                  Team Members ({teamMembers.length} of 20)
                </h3>
                <p className="text-xs text-neutral-600 mt-0.5">
                  Each university team must register between 2 and 20 members and supply a <strong>unique email ID for every member</strong>. Once the Organising Committee verifies payment and officially accepts your team, listed members will use these email IDs to activate their individual portal credentials and receive post-competition Certificates of Participation.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddMember}
                disabled={teamMembers.length >= 20}
                className="px-3 py-1.5 rounded-md border border-neutral-900 bg-white hover:bg-neutral-50 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Team Member</span>
              </button>
            </div>

            <div className="space-y-3">
              {teamMembers.map((member, idx) => (
                <div
                  key={member.id}
                  className="p-4 rounded-md border border-neutral-200 bg-neutral-50 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono font-semibold text-neutral-700">
                        Team Member {idx + 1} {idx < 2 ? '(Required)' : ''}
                      </span>
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-neutral-700 cursor-pointer">
                        <input
                          type="radio"
                          name="primaryTeamMember"
                          checked={Boolean(member.isPrimaryMember)}
                          onChange={() =>
                            setTeamMembers((prev) =>
                              prev.map((m) => ({
                                ...m,
                                isPrimaryMember: m.id === member.id,
                              }))
                            )
                          }
                          className="accent-neutral-950"
                        />
                        <span>Designated Primary Member</span>
                      </label>
                    </div>
                    {teamMembers.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(member.id)}
                        className="text-xs text-neutral-500 hover:text-red-700 inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className={labelCls}>Full Name (Certificate Spelling) *</label>
                      <input
                        type="text"
                        required={idx < 2}
                        placeholder="Full name as on certificate"
                        value={member.name}
                        onChange={(e) => handleUpdateMember(member.id, 'name', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Role / Side</label>
                      <select
                        value={member.assignedSide}
                        onChange={(e) =>
                          handleUpdateMember(member.id, 'assignedSide', e.target.value)
                        }
                        className={inputCls}
                      >
                        <option value="Claimant">Claimant</option>
                        <option value="Respondent">Respondent</option>
                        <option value="Both">Both Sides</option>
                        <option value="Non-Arguing Member">Non-Arguing Member</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>Individual Email ID *</label>
                      <input
                        type="email"
                        required={idx < 2 || member.name.trim().length > 0}
                        placeholder="member@university.edu"
                        value={member.email}
                        onChange={(e) => handleUpdateMember(member.id, 'email', e.target.value)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Passport No. (Optional)</label>
                      <input
                        type="text"
                        placeholder="For KL visa letter"
                        value={member.passportNumber}
                        onChange={(e) =>
                          handleUpdateMember(member.id, 'passportNumber', e.target.value)
                        }
                        className={inputCls}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: DECLARATIONS */}
          <div className="pt-6 border-t border-neutral-200 space-y-4">
            <h3 className="text-base font-bold font-serif text-neutral-950">DECLARATIONS</h3>
            <p className="text-xs text-neutral-600">
              Note: Schools submitting a registration form hereby agree to the dissemination of their email addresses to the other organizations connected with the AIAC APAC Pre-Moot for events connected with it. A nominal non-refundable registration fee of US$100 applies; bank or PayPal transaction charges are borne by the team.
            </p>

            <div className="space-y-3 text-xs text-neutral-800">
              <label className="flex items-start gap-3 p-3 rounded-md border border-neutral-200 bg-neutral-50 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={teamForm.declRules}
                  onChange={(e) => setTeamForm({ ...teamForm, declRules: e.target.checked })}
                  className="mt-0.5"
                />
                <span>
                  <strong>WE AGREE — </strong>
                  WE HAVE READ THE APAC PRE-MOOT RULES REGARDING REGISTRATION AND HEREBY SUBMIT OUR REGISTRATION FOR THE SAME. *
                </span>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-md border border-neutral-200 bg-neutral-50 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={teamForm.declParticipation}
                  onChange={(e) =>
                    setTeamForm({ ...teamForm, declParticipation: e.target.checked })
                  }
                  className="mt-0.5"
                />
                <span>
                  <strong>WE AGREE — </strong>
                  WE UNDERSTAND THAT BY SUBMITTING THIS REGISTRATION FORM WE ARE PROMISING THAT OUR TEAM WILL PARTICIPATE IN THE AIAC APAC PRE-MOOT AND IF WE DROP OUT WITHOUT WARNING OR REASON WE UNDERSTAND THE CONSEQUENCES TO OUR TEAM AND FUTURE TEAMS. *
                </span>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-md border border-neutral-200 bg-neutral-50 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={teamForm.declFee}
                  onChange={(e) => setTeamForm({ ...teamForm, declFee: e.target.checked })}
                  className="mt-0.5"
                />
                <span>
                  <strong>WE AGREE — </strong>
                  WE UNDERSTAND THAT THE COMPETITION HAS A NON-REFUNDABLE REGISTRATION FEE OF <strong>US$100</strong>, AND WE ARE WILLING TO PAY THE SAME. *
                </span>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-md border border-neutral-200 bg-neutral-50 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={teamForm.declPersonalInfo}
                  onChange={(e) =>
                    setTeamForm({ ...teamForm, declPersonalInfo: e.target.checked })
                  }
                  className="mt-0.5"
                />
                <span>
                  <strong>I AGREE — </strong>
                  I CONFIRM THAT I HAVE THE AUTHORITY TO ADD TEAM MEMBERS AND THE TEAM MEMBERS&apos; PERSONAL INFORMATION TO THE TEAM&apos;S ACCOUNT. *
                </span>
              </label>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors"
            >
              Submit University Registration
            </button>
          </div>
        </form>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: ARBITRATORS REGISTRATION (Exact 2027 Google Form Fields)       */}
      {/* ===================================================================== */}
      {activeTab === 'arbitrator' && (
        <form
          onSubmit={handleArbitratorSubmit}
          className="p-6 sm:p-8 rounded-lg border border-neutral-200 bg-white space-y-8"
        >
          {/* Exact heading requested on Page 4 — zero subtitle underneath */}
          <div className="border-b border-neutral-200 pb-4">
            <h2 className="text-xl font-bold font-serif text-neutral-950">
              Arbitrators Registration
            </h2>
          </div>

          {/* Personal & Contact Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Prefix *</label>
              <input
                type="text"
                required
                placeholder="Mr. / Ms. / Dr. / Prof."
                value={arbForm.prefix}
                onChange={(e) => setArbForm({ ...arbForm, prefix: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>Name *</label>
              <input
                type="text"
                required
                value={arbForm.name}
                onChange={(e) => setArbForm({ ...arbForm, name: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Gender *</label>
              <select
                required
                value={arbForm.gender}
                onChange={(e) => setArbForm({ ...arbForm, gender: e.target.value })}
                className={inputCls}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Country *</label>
              <input
                type="text"
                required
                value={arbForm.country}
                onChange={(e) => setArbForm({ ...arbForm, country: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Nationality *</label>
              <input
                type="text"
                required
                value={arbForm.nationality}
                onChange={(e) => setArbForm({ ...arbForm, nationality: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Email Address *</label>
              <input
                type="email"
                required
                value={arbForm.email}
                onChange={(e) => setArbForm({ ...arbForm, email: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Mobile Number (with Country Code) *</label>
              <input
                type="text"
                required
                placeholder="+65 ..."
                value={arbForm.mobileNumber}
                onChange={(e) => setArbForm({ ...arbForm, mobileNumber: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Whatsapp Number (if any, with Country Code)</label>
              <input
                type="text"
                placeholder="+65 ..."
                value={arbForm.whatsappNumber}
                onChange={(e) => setArbForm({ ...arbForm, whatsappNumber: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="md:col-span-3">
              <label className={labelCls}>Professional Profile URL (LinkedIn or such)</label>
              <input
                type="url"
                placeholder="https://www.linkedin.com/in/..."
                value={arbForm.profileUrl}
                onChange={(e) => setArbForm({ ...arbForm, profileUrl: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="md:col-span-3">
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-neutral-800">
                  Short Bio (not more than 200 words)
                </label>
                <span
                  className={`text-[11px] font-mono ${
                    bioWordCount > 200 ? 'text-red-700 font-bold' : 'text-neutral-500'
                  }`}
                >
                  {bioWordCount} / 200 words
                </span>
              </div>
              <textarea
                rows={3}
                value={arbForm.shortBio}
                onChange={(e) => setArbForm({ ...arbForm, shortBio: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          {/* Legal Background, Conflicts & Experience */}
          <div className="pt-6 border-t border-neutral-200 space-y-5">
            <h3 className="text-base font-bold font-serif text-neutral-950">
              Professional Background &amp; Affiliations
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Legal Background *</label>
                <select
                  required
                  value={arbForm.legalBackground}
                  onChange={(e) => setArbForm({ ...arbForm, legalBackground: e.target.value })}
                  className={inputCls}
                >
                  <option value="Common Law">Common Law</option>
                  <option value="Civil Law">Civil Law</option>
                  <option value="Both">Both</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>
                  Date of receiving Professional Certification as a lawyer or as an arbitrator *
                </label>
                <input
                  type="date"
                  required
                  value={arbForm.certificationDate}
                  onChange={(e) => setArbForm({ ...arbForm, certificationDate: e.target.value })}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Affiliation with any of the Teams? *</label>
                <div className="flex items-center gap-5 pt-1.5 text-sm">
                  {(['Yes', 'No'] as const).map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="hasAffiliation"
                        value={opt}
                        checked={arbForm.hasAffiliation === opt}
                        onChange={() => setArbForm({ ...arbForm, hasAffiliation: opt })}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className={labelCls}>(if YES to the previous question) Name of Affiliated Team</label>
                <input
                  type="text"
                  disabled={arbForm.hasAffiliation !== 'Yes'}
                  value={arbForm.affiliatedTeamName}
                  onChange={(e) => setArbForm({ ...arbForm, affiliatedTeamName: e.target.value })}
                  className={`${inputCls} disabled:bg-neutral-100`}
                />
              </div>

              <div>
                <label className={labelCls}>Have you coached a team previously? *</label>
                <div className="flex items-center gap-5 pt-1.5 text-sm">
                  {(['Yes', 'No'] as const).map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="coachedPreviously"
                        value={opt}
                        checked={arbForm.coachedPreviously === opt}
                        onChange={() => setArbForm({ ...arbForm, coachedPreviously: opt })}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className={labelCls}>(If YES to the previous question) Which Team and Year(s)?</label>
                <input
                  type="text"
                  disabled={arbForm.coachedPreviously !== 'Yes'}
                  value={arbForm.coachedTeamYears}
                  onChange={(e) => setArbForm({ ...arbForm, coachedTeamYears: e.target.value })}
                  className={`${inputCls} disabled:bg-neutral-100`}
                />
              </div>

              <div>
                <label className={labelCls}>Have you Arbitrated before? *</label>
                <div className="flex items-center gap-5 pt-1.5 text-sm">
                  {(['Yes', 'No'] as const).map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="arbitratedBefore"
                        value={opt}
                        checked={arbForm.arbitratedBefore === opt}
                        onChange={() => setArbForm({ ...arbForm, arbitratedBefore: opt })}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className={labelCls}>If you have Arbitrated previously, which years?</label>
                <input
                  type="text"
                  disabled={arbForm.arbitratedBefore !== 'Yes'}
                  value={arbForm.arbitratedYears}
                  onChange={(e) => setArbForm({ ...arbForm, arbitratedYears: e.target.value })}
                  className={`${inputCls} disabled:bg-neutral-100`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>How many real cases have you arbitrated?</label>
                <select
                  value={arbForm.casesArbitrated}
                  onChange={(e) => setArbForm({ ...arbForm, casesArbitrated: e.target.value })}
                  className={inputCls}
                >
                  {CASE_COUNT_OPTIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>How many real cases have you attended as Counsel?</label>
                <select
                  value={arbForm.casesAsCounsel}
                  onChange={(e) => setArbForm({ ...arbForm, casesAsCounsel: e.target.value })}
                  className={inputCls}
                >
                  {CASE_COUNT_OPTIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>
                  How many real cases have you attended as a Tribunal Secretary?
                </label>
                <select
                  value={arbForm.casesAsTribunalSecretary}
                  onChange={(e) =>
                    setArbForm({ ...arbForm, casesAsTribunalSecretary: e.target.value })
                  }
                  className={inputCls}
                >
                  {CASE_COUNT_OPTIONS.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={labelCls}>Are you a practicing lawyer? *</label>
                <div className="flex items-center gap-5 pt-1.5 text-sm">
                  {(['Yes', 'No'] as const).map((opt) => (
                    <label key={opt} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="isPracticingLawyer"
                        value={opt}
                        checked={arbForm.isPracticingLawyer === opt}
                        onChange={() => setArbForm({ ...arbForm, isPracticingLawyer: opt })}
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className={labelCls}>
                  If you answered yes to the previous question, what year did you qualify?
                </label>
                <input
                  type="text"
                  disabled={arbForm.isPracticingLawyer !== 'Yes'}
                  value={arbForm.qualificationYear}
                  onChange={(e) => setArbForm({ ...arbForm, qualificationYear: e.target.value })}
                  className={`${inputCls} disabled:bg-neutral-100`}
                />
              </div>

              <div>
                <label className={labelCls}>Please state your Primary Occupation *</label>
                <select
                  required
                  value={arbForm.primaryOccupation}
                  onChange={(e) => setArbForm({ ...arbForm, primaryOccupation: e.target.value })}
                  className={inputCls}
                >
                  {['Arbitrator', 'Attorney', 'Academic', 'Coach', 'Expert', 'Other'].map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>
                  If you stated other for the previous question, please provide Primary Occupation
                </label>
                <input
                  type="text"
                  disabled={arbForm.primaryOccupation !== 'Other'}
                  value={arbForm.otherOccupation}
                  onChange={(e) => setArbForm({ ...arbForm, otherOccupation: e.target.value })}
                  className={`${inputCls} disabled:bg-neutral-100`}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelCls}>
                  What qualifications in arbitration do you possess and what year were they earned?
                </label>
                <textarea
                  rows={2}
                  value={arbForm.arbitrationQualifications}
                  onChange={(e) =>
                    setArbForm({ ...arbForm, arbitrationQualifications: e.target.value })
                  }
                  className={inputCls}
                />
              </div>
            </div>
          </div>

          {/* Availability for General Rounds (Online) */}
          <div className="pt-6 border-t border-neutral-200 space-y-4">
            <div>
              <h3 className="text-base font-bold font-serif text-neutral-950">
                AVAILABILITY FOR THE GENERAL ROUNDS (ONLINE)
              </h3>
              <p className="text-xs text-neutral-600 mt-1">
                General Rounds: 30th &amp; 31st Jan and 6th &amp; 7th February 2027 (Weekends) · Timings: 8 AM to 10 PM (Hong Kong Time, GMT+8) · Mode: ONLINE (Zoom Platform).
              </p>
            </div>

            <div className="space-y-4">
              {GENERAL_ROUND_DAYS.map((day) => {
                const selected =
                  arbForm.generalAvailability[day.key as keyof typeof arbForm.generalAvailability];
                return (
                  <div
                    key={day.key}
                    className="p-4 rounded-md border border-neutral-200 bg-neutral-50 space-y-2.5"
                  >
                    <div className="text-xs font-semibold text-neutral-950">{day.label} *</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                      {GENERAL_ROUND_SLOTS.map((slot) => {
                        const checked = selected.includes(slot);
                        return (
                          <label
                            key={slot}
                            className={`flex items-center gap-2 px-2.5 py-2 rounded border text-xs cursor-pointer transition-colors ${
                              checked
                                ? 'bg-neutral-950 text-white border-neutral-950 font-medium'
                                : 'bg-white text-neutral-800 border-neutral-300 hover:border-neutral-500'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleGeneralSlot(
                                  day.key as keyof typeof arbForm.generalAvailability,
                                  slot
                                )
                              }
                              className="sr-only"
                            />
                            <span className="truncate">{slot}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Availability for Elimination Rounds (In-Person KL) */}
          <div className="pt-6 border-t border-neutral-200 space-y-4">
            <div>
              <h3 className="text-base font-bold font-serif text-neutral-950">
                AVAILABILITY FOR THE ELIMINATION ROUNDS (IN PERSON)
              </h3>
              <p className="text-xs text-neutral-600 mt-1">
                Elimination Rounds: 1st to 4th March 2027 · Mode: In person · Venue: AIAC in Kuala Lumpur, Malaysia. Please indicate &quot;NOT Available&quot; if you cannot make it to the Elimination Rounds.
              </p>
            </div>

            <div className="space-y-4">
              {ELIMINATION_ROUND_DAYS.map((day) => {
                const selected =
                  arbForm.eliminationAvailability[
                    day.key as keyof typeof arbForm.eliminationAvailability
                  ];
                return (
                  <div
                    key={day.key}
                    className="p-4 rounded-md border border-neutral-200 bg-neutral-50 space-y-2.5"
                  >
                    <div className="text-xs font-semibold text-neutral-950">{day.label} *</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                      {day.slots.map((slot) => {
                        const checked = selected.includes(slot);
                        return (
                          <label
                            key={slot}
                            className={`flex items-center gap-2 px-2.5 py-2 rounded border text-xs cursor-pointer transition-colors ${
                              checked
                                ? 'bg-neutral-950 text-white border-neutral-950 font-medium'
                                : 'bg-white text-neutral-800 border-neutral-300 hover:border-neutral-500'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleElimSlot(
                                  day.key as keyof typeof arbForm.eliminationAvailability,
                                  slot
                                )
                              }
                              className="sr-only"
                            />
                            <span className="truncate">{slot}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Arbitrator Declaration */}
          <div className="pt-6 border-t border-neutral-200 space-y-3">
            <h3 className="text-base font-bold font-serif text-neutral-950">DECLARATIONS</h3>
            <label className="flex items-start gap-3 p-3 rounded-md border border-neutral-200 bg-neutral-50 text-xs text-neutral-800 cursor-pointer">
              <input
                type="checkbox"
                required
                checked={arbForm.declRules}
                onChange={(e) => setArbForm({ ...arbForm, declRules: e.target.checked })}
                className="mt-0.5"
              />
              <span>
                <strong>I AGREE — </strong>
                I HAVE READ THE AIAC APAC PRE-MOOT RULES REGARDING REGISTRATION AND HEREBY SUBMIT MY REGISTRATION FOR THE SAME. *
              </span>
            </label>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors"
            >
              Submit Arbitrator Registration
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
