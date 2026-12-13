export function mapUserFromApi(user) {
  if (!user) return null;
  const profile = user.profile || {};
  return {
    id: user._id || user.id,
    name: user.name,
    fullName: user.name,
    email: user.email,
    profile: {
      fullName: user.name || '',
      email: user.email || '',
      headline: profile.headline || '',
      education: profile.education || '',
      university: profile.university || '',
      graduationYear: profile.graduationYear || '',
      technicalSkills: profile.technicalSkills || [],
      programmingLanguages: profile.programmingLanguages || [],
      projects: profile.projects || [],
      experience: profile.experience || '',
      careerInterests: profile.careerInterests || [],
      preferredLocations: profile.preferredLocations || [],
      resumeSummary: profile.resumeSummary || '',
    },
  };
}

export function mapStartupFromApi(doc) {
  if (!doc) return null;
  const rawContacts = Array.isArray(doc.contacts) ? doc.contacts : [];
  const emailRecords = rawContacts.filter((c) => c.type === 'email').map((c) => c.value);
  const contactPageRecord = rawContacts.find((c) => c.type === 'contact_page')?.value || doc.contactPageUrl;
  const opportunities = Array.isArray(doc.opportunities)
    ? doc.opportunities.map(mapOpportunityFromApi)
    : [];

  const hasVerifiedRole = opportunities.some(
    (o) => o.opportunityStatus === 'Verified Job Listing'
  );
  const hiringStatus = hasVerifiedRole
    ? 'Verified Listings'
    : doc.careersUrl
    ? 'Careers Page Found'
    : 'Unconfirmed';

  return {
    id: String(doc._id || doc.id),
    name: doc.name,
    normalizedDomain: doc.normalizedDomain,
    website: doc.website,
    tagline: doc.tagline || (doc.description ? `${doc.description.slice(0, 140)}` : doc.normalizedDomain),
    description: doc.description || 'No description extracted yet. Trigger website enrichment to inspect public site metadata.',
    industry: doc.industry || 'Generative AI',
    country: doc.country || 'Unspecified',
    city: doc.city || '',
    location: doc.location || doc.country || 'Unspecified',
    stage: doc.discoveryStatus || 'Qualified',
    teamSize: doc.enrichmentStatus || 'Pending',
    foundedYear: doc.discoveredAt ? new Date(doc.discoveredAt).getFullYear() : new Date().getFullYear(),
    technologies: doc.technologies || [],
    products: doc.products || [],
    careersUrl: doc.careersUrl || null,
    contactPageUrl: contactPageRecord || null,
    hasCareersPage: Boolean(doc.careersUrl || doc.hasCareersPage),
    hasPublicContact: Boolean(doc.hasPublicContact || emailRecords.length > 0 || contactPageRecord),
    enrichmentStatus: doc.enrichmentStatus || 'Pending',
    enrichmentError: doc.enrichmentError || null,
    lastEnrichedAt: doc.lastEnrichedAt || null,
    hiringStatus,
    discoveryDate: doc.discoveredAt || doc.createdAt,
    isBookmarked: Boolean(doc.isBookmarked),
    contacts: {
      email: emailRecords[0] || null,
      generalChannel: emailRecords[1] || contactPageRecord || null,
      social: {
        ...(doc.socialLinks?.github ? { github: doc.socialLinks.github } : {}),
        ...(doc.socialLinks?.linkedin ? { linkedin: doc.socialLinks.linkedin } : {}),
        ...(doc.socialLinks?.x ? { x: doc.socialLinks.x } : {}),
      },
      rawContacts,
    },
    provenance: (doc.sourceUrls || []).map((s) => ({
      sourceType: s.sourceType || 'Web Source',
      title: s.title || doc.name,
      url: s.url,
      snippet: s.snippet || '',
      capturedAt: s.capturedAt ? new Date(s.capturedAt).toLocaleString() : '—',
    })),
    opportunities,
  };
}

export function mapOpportunityFromApi(doc) {
  if (!doc) return null;
  const startupObj = typeof doc.startup === 'object' && doc.startup !== null ? doc.startup : null;
  return {
    id: String(doc._id || doc.id),
    startupId: startupObj ? String(startupObj._id || startupObj.id) : String(doc.startup || ''),
    startupName: startupObj?.name || '',
    roleTitle: doc.title,
    roleCategory: doc.roleCategory || 'AI Engineer',
    employmentType: doc.employmentType || 'Unspecified',
    location: doc.location || 'Unspecified',
    remotePolicy: doc.applicationUrl ? 'Direct Link' : 'Portal',
    sourceUrl: doc.sourceUrl,
    applicationUrl: doc.applicationUrl || doc.sourceUrl,
    dateDiscovered: doc.discoveredAt || doc.createdAt,
    opportunityStatus: doc.verificationStatus,
    summary: doc.description || '',
    stack: doc.stack || [],
  };
}

export function mapDraftFromApi(doc) {
  if (!doc) return null;
  const startupObj = typeof doc.startup === 'object' && doc.startup !== null ? doc.startup : null;
  return {
    id: String(doc._id || doc.id),
    startupId: startupObj ? String(startupObj._id || startupObj.id) : String(doc.startup || ''),
    startupName: startupObj?.name || 'Startup',
    purpose: doc.purpose,
    tone: doc.tone,
    subject: doc.subject,
    body: doc.body,
    status: doc.status || 'draft',
    personalizationPoints: doc.personalizationPoints || [],
    profilePoints: doc.profilePoints || [],
    sourcesUsed: doc.sourcesUsed || [],
    updatedAt: doc.updatedAt || doc.createdAt,
  };
}
