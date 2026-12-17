import type { AnalysisReport } from '../types/cyberkavach';

export interface LanguagePickerItem {
  code: string;
  label: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
}

export interface LanguagePickerGroup<T extends LanguagePickerItem = LanguagePickerItem> {
  id: string;
  label: string;
  shortLabel?: string;
  languages: T[];
}

export function getShortRegionLabel(groupId: string, fallback: string): string {
  switch (groupId) {
    case 'india':
      return 'India';
    case 'middle_east':
      return 'Middle East';
    case 'east_asia':
      return 'East Asia';
    case 'southeast_asia':
      return 'Southeast Asia';
    case 'indian_official':
      return 'India Official';
    case 'indian_regional':
      return 'India Regional';
    case 'south_asia_regional':
      return 'South Asia';
    case 'east_se_asia':
      return 'East & SE Asia';
    case 'europe':
      return 'Europe';
    case 'mena_central_asia':
      return 'MENA & Central Asia';
    case 'africa':
      return 'Africa';
    case 'americas_oceania':
      return 'Americas & Oceania';
    default:
      return fallback;
  }
}

export function filterLanguageGroups<T extends LanguagePickerItem>(
  groups: LanguagePickerGroup<T>[],
  query: string,
  regionFilter: string = 'all'
): LanguagePickerGroup<T>[] {
  const normalizedQuery = query.trim().toLowerCase();

  return groups
    .filter((group) => regionFilter === 'all' || group.id === regionFilter)
    .map((group) => {
      if (!normalizedQuery) return group;

      const groupLabelMatches =
        group.label.toLowerCase().includes(normalizedQuery) ||
        getShortRegionLabel(group.id, group.label).toLowerCase().includes(normalizedQuery);

      if (groupLabelMatches) {
        return group;
      }

      const matchedLanguages = group.languages.filter((lang) => {
        return (
          lang.label.toLowerCase().includes(normalizedQuery) ||
          lang.nativeLabel.toLowerCase().includes(normalizedQuery) ||
          lang.code.toLowerCase().includes(normalizedQuery)
        );
      });

      return {
        ...group,
        languages: matchedLanguages,
      };
    })
    .filter((group) => group.languages.length > 0);
}

export function formatRiskSummaryForShare(
  report: AnalysisReport,
  labels?: {
    alertPrefix?: string;
    nextStepsHeading?: string;
    verifiedFooter?: string;
    riskLevelLabel?: string;
    riskSuffix?: string;
  }
): string {
  const prefix = labels?.alertPrefix || 'CyberKavach Safety Alert';
  const nextSteps = labels?.nextStepsHeading || 'Recommended Next Steps:';
  const footer =
    labels?.verifiedFooter ||
    'Verified via CyberKavach — Always confirm through official channels.';
  const riskLevelText = labels?.riskLevelLabel || report.riskLevel;
  const riskSuffixText = labels?.riskSuffix || 'Risk';

  const lines: string[] = [
    `${prefix} — ${riskLevelText} ${riskSuffixText} (${report.riskScore}/100)`,
    `${report.scamType}: ${report.verdictHeadline}`,
    '',
    report.summary,
  ];

  if (report.recommendedActions.length > 0) {
    lines.push('', nextSteps);
    report.recommendedActions.slice(0, 4).forEach((step, idx) => {
      lines.push(`${idx + 1}. ${step}`);
    });
  }

  lines.push('', footer);
  return lines.join('\n');
}
