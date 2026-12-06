// Career paths for the Cybersecurity Academy.
//
// Four entry-level defensive career tracks. Each path names the stage ids
// from ROADMAP_STAGES that matter most, plus academy projects (by project id
// from src/data/projects) that map to that role.

export const SEC_CAREERS = [
  {
    id: 'security-analyst',
    title: 'Security Analyst',
    short: 'Monitor, investigate, report',
    summary:
      'The SOC analyst watches logs and alerts, investigates suspicious events, contains incidents and writes clear reports. It is the most common entry-level security role and the best first aviation for building broad defensive skills.',
    skills: [
      'Log review and event correlation',
      'Reading network and system output',
      'Incident triage and containment',
      'Clear written communication',
    ],
    roadmap: ['linux-os', 'networking', 'command-line', 'security-fundamentals', 'security-labs'],
    projects: ['sec-log-reader', 'sec-security-log-analyzer', 'sec-network-config-reporter', 'sec-security-report-generator'],
  },
  {
    id: 'ethical-hacker',
    title: 'Ethical Hacker / Pentester',
    short: 'Find weaknesses before attackers do',
    summary:
      'Penetration testers hunt for weaknesses with permission and report them responsibly. In this academy you train only on localhost, your own projects and provided synthetic targets — the theory and tooling groundwork begins here.',
    skills: [
      'Authorization-first testing culture',
      'Reading and interpreting scans',
      'Exploit theory and defense mindset',
      'Professional scoping and reporting',
    ],
    roadmap: ['networking', 'command-line', 'security-fundamentals', 'defensive-tools', 'advanced-web'],
    projects: ['sec-hash-verification-tool', 'sec-network-config-reporter', 'sec-password-policy-checker'],
  },
  {
    id: 'security-automation',
    title: 'Security Automation Engineer',
    short: 'Build the tools that defend at scale',
    summary:
      'Automation engineers write the Python that scans files, audits configuration, checks hashes and crunches logs. Every part of the Real-World Python track plus the defensive projects in this academy is aimed squarely at this role.',
    skills: [
      'Python automation (files, JSON, CSV, SQLite)',
      'Safe parameterized data handling',
      'Log aggregation and reporting',
      'Reliable, explainable tooling',
    ],
    roadmap: ['python-automation', 'security-fundamentals', 'defensive-tools'],
    projects: [
      'rw-file-organizer',
      'rw-cli-log-analyzer',
      'sec-file-integrity-checker',
      'sec-defensive-monitoring-dashboard',
      'sec-security-automation-toolkit',
    ],
  },
  {
    id: 'security-engineer',
    title: 'Security Engineer',
    short: 'Design and harden systems',
    summary:
      'Engineers build secure systems, harden configurations, review code and keep controls patched. The Linux/permissions, web security, configuration auditing and defense-in-depth material here is the entry point.',
    skills: [
      'System and network fundamentals',
      'Configuration and hardening review',
      'Web security and OWASP awareness',
      'Secure coding habits (parameterized queries, least privilege)',
    ],
    roadmap: ['linux-os', 'command-line', 'defensive-tools', 'advanced-web'],
    projects: ['sec-local-configuration-auditor', 'sec-password-policy-checker', 'sec-system-info-tool'],
  },
]

export function secCareerById(id) {
  return SEC_CAREERS.find((c) => c.id === id) || null
}