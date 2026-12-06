// Learning roadmap for the Cybersecurity Academy.
//
// Nine ordered stages. Each stage's `source` tells the UI how to measure
// progress:
//   { type: 'curriculum', levels: [1, 2] }       -> main Learn track levels
//   { type: 'cyber', stage: 2 }                  -> sec lessons at that stage
//   { type: 'units' }                            -> all Real-World Python units
//   { type: 'labs' }                             -> security labs

export const ROADMAP_STAGES = [
  {
    number: 1,
    id: 'py-foundations',
    title: 'Python Foundations',
    description: 'Core Python: variables, types, control flow, functions and data structures — the essential base for everything after.',
    source: { type: 'curriculum', levels: [1, 2] },
  },
  {
    number: 2,
    id: 'linux-os',
    title: 'Linux Essentials',
    description: 'Operating systems, users, processes, permissions and the terminal — the environment where most security work happens.',
    source: { type: 'cyber', stage: 2 },
  },
  {
    number: 3,
    id: 'networking',
    title: 'Networking Fundamentals',
    description: 'IP addresses, MACs, ports, TCP/UDP, DNS, DHCP, HTTP/HTTPS and TLS, routers and the client-server model.',
    source: { type: 'cyber', stage: 3 },
  },
  {
    number: 4,
    id: 'command-line',
    title: 'Command Line',
    description: 'Essential Linux and Windows command-line skills for inspecting, searching and reporting.',
    source: { type: 'cyber', stage: 4 },
  },
  {
    number: 5,
    id: 'python-automation',
    title: 'Python Automation',
    description: 'Real-world Python for automation: files, JSON, CSV, SQLite (parameterized queries only), CLI tools, environment config, regex and local networking.',
    source: { type: 'units' },
  },
  {
    number: 6,
    id: 'security-fundamentals',
    title: 'Security Fundamentals',
    description: 'Hashing, cryptography concepts and ethical hacking theory — the ideas behind defenses.',
    source: { type: 'cyber', stage: 6 },
  },
  {
    number: 7,
    id: 'defensive-tools',
    title: 'Defensive Tools',
    description: 'Diagnostics, Nmap on localhost only, Wireshark on sample traffic, and Python security tooling.',
    source: { type: 'cyber', stage: 7 },
  },
  {
    number: 8,
    id: 'security-labs',
    title: 'Security Labs',
    description: 'Hands-on practice with bundled synthetic data: log analysis, configuration audits, hash verification and incident walkthroughs.',
    source: { type: 'labs' },
  },
  {
    number: 9,
    id: 'advanced-web',
    title: 'Advanced Web Security',
    description: 'HTTP authentication and the OWASP Top 10 — where web vulnerabilities live and how they are defended.',
    source: { type: 'cyber', stage: 9 },
  },
]

export function roadmapStageByNumber(number) {
  return ROADMAP_STAGES.find((s) => s.number === number) || null
}