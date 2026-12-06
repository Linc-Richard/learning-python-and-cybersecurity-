// Security tool directory for the Cybersecurity Academy.
//
// Every entry teaches what the tool is FOR and its SAFE scope of use. Tools
// that can touch networks (nmap, wireshark, tcpdump, curl, ZAP, Burp) carry
// explicit safety notes: this academy only ever runs them against localhost
// or synthetic sample data.

export const SEC_TOOLS = [
  {
    id: 'tool-grep',
    name: 'grep',
    category: 'Logging & Text',
    kind: 'cli',
    tagline: 'Search text with patterns',
    description:
      'The workhorse for log analysis. Filter lines by pattern, count matches (-c), ignore case (-i) and invert (-v). Paired with pipes it becomes the base of most quick log questions.',
    example: 'grep "Failed password" /var/log/auth.log | wc -l',
    install: 'Built into Linux; ripgrep (rg) is a faster modern alternative.',
    safety: 'Runs a read-only search over files you are allowed to read.',
  },
  {
    id: 'tool-awk',
    name: 'awk',
    category: 'Logging & Text',
    kind: 'cli',
    tagline: 'Field-aware text processing',
    description:
      'Splits each line into fields ($1, $2, …) so you can pull one column from a log or print computed summaries. Ideal for extracting IPs and ports from structured output.',
    example: 'awk \'{print $1}\' access.log | sort | uniq -c | sort -rn',
    install: 'Built into Linux.',
    safety: 'Pure text processing on your own files.',
  },
  {
    id: 'tool-sed',
    name: 'sed',
    category: 'Logging & Text',
    kind: 'cli',
    tagline: 'Stream editor for substitutions',
    description:
      'Performs text replacements on a stream: s/find/replace/. Useful for normalizing logs and redacting fields before a report.',
    example: 'sed \'s/\\t/ /g\' hosts.txt',
    install: 'Built into Linux.',
    safety: 'Edit or transform only your own files; make backups before -i in-place edits.',
  },
  {
    id: 'tool-ss',
    name: 'ss',
    category: 'Network',
    kind: 'cli',
    tagline: 'Inspect sockets and listeners',
    description:
      'Lists listening and established TCP/UDP sockets on the local machine. ss -tln shows TCP listeners with the port each service owns.',
    example: 'ss -tln',
    install: 'Built into Linux (iproute2).',
    safety: 'Local read-only inspection of your own machine only.',
  },
  {
    id: 'tool-ip',
    name: 'ip',
    category: 'Network',
    kind: 'cli',
    tagline: 'Manage and inspect network config',
    description:
      'Shows interfaces, addresses and routes. ip addr reveals your IPs and subnet; ip route shows how traffic leaves your machine.',
    example: 'ip addr show',
    install: 'Built into Linux (iproute2).',
    safety: 'Reading addresses on your own machine. Changing config (ip link set) is admin territory — be cautious.',
  },
  {
    id: 'tool-curl',
    name: 'curl',
    category: 'Network',
    kind: 'cli',
    tagline: 'Transfer data with URLs',
    description:
      'Fetches or sends data over HTTP(S) and more. For learning here, practice against localhost servers and public documentation-related APIs.',
    example: 'curl -I http://127.0.0.1:8000/',
    install: 'Windows 10+ ships curl.exe; Linux: apt install curl.',
    safety: 'Only request services you own or have permission to use. Never poke undocumented endpoints of systems you do not own.',
  },
  {
    id: 'tool-nmap',
    name: 'Nmap',
    category: 'Network',
    kind: 'cli',
    tagline: 'Discover hosts and open ports',
    description:
      'Scans networks to find hosts, open ports and running services. This academy teaches Nmap concepts but ONLY against localhost loopback and synthetic target lists — never arbitrary public hosts.',
    example: 'nmap -sn 127.0.0.1',
    install: 'Download from the official site (Windows/macOS/Linux).',
    safety: 'Scanning systems you do not own is unauthorized access and can be illegal. Practice on localhost and networks you control.',
  },
  {
    id: 'tool-wireshark',
    name: 'Wireshark',
    category: 'Network',
    kind: 'app',
    tagline: 'Analyze network capture files',
    description:
      'Graphical packet analyzer. Read a packet capture to see source/destination addresses, ports and protocols. This academy uses sample captures and synthetic packet summaries.',
    example: 'Load a sample .pcap, with Source / Destination / Protocol columns.',
    install: 'Official installer for Windows/macOS/Linux.',
    safety: 'Inspect captures of traffic you own (or provided samples). Never capture traffic on networks you do not administer.',
  },
  {
    id: 'tool-tcpdump',
    name: 'tcpdump',
    category: 'Network',
    kind: 'cli',
    tagline: 'Command-line packet capture',
    description:
      'The terminal-side packet capture tool Wireshark uses under the hood. On Windows use Wireshark\u2019s text interface or npcap tools for the same learning.',
    example: 'sudo tcpdump -i lo port 8000',
    install: 'Linux: apt install tcpdump. Needs privileges for capture.',
    safety: 'Capture only on your own machine. Use filters to minimize what you collect, and stop when done.',
  },
  {
    id: 'tool-devtools',
    name: 'Browser DevTools',
    category: 'Web Security',
    kind: 'app',
    tagline: 'Inspect web applications',
    description:
      'Every modern browser ships DevTools: Network tab for requests/headers, Console for errors, and Sources for page code. The safest first look at how a web app behaves.',
    example: 'DevTools → Network → reload the page → inspect request headers.',
    install: 'Built into Chrome/Edge/Firefox (F12).',
    safety: 'Inspect the apps you run or test on permitted targets only.',
  },
  {
    id: 'tool-zap',
    name: 'OWASP ZAP',
    category: 'Web Security',
    kind: 'app',
    tagline: 'Web app security scanner (open source)',
    description:
      'Open-source web scanner and proxy from OWASP. Great for automated checks against your OWN local development apps. Recommended as the free starting point for web security testing.',
    example: 'Set a local app as the target; run an active scan on localhost only.',
    install: 'Official ZAP installer (Java-based, free).',
    safety: 'Scan only applications you own or were explicitly authorized to test.',
  },
  {
    id: 'tool-burp',
    name: 'Burp Suite',
    category: 'Web Security',
    kind: 'app',
    tagline: 'Web proxy for manual testing',
    description:
      'Intercepting proxy that lets you inspect and modify requests between your browser and a server — the standard tool for manual web testing. The free Community Edition is enough to learn interception.',
    example: 'Proxy your browser, intercept a login request, observe the headers and body.',
    install: 'PortSwigger download; free Community Edition.',
    safety: 'Only intercept traffic you own or are authorized to test.',
  },
  {
    id: 'tool-hashlib',
    name: 'hashlib',
    category: 'Python Modules',
    kind: 'python',
    tagline: 'Cryptographic hashes in pure Python',
    description:
      'Computes SHA-256 and other hashes for integrity checks. `hashlib.sha256(data).hexdigest()` gives the 64-character digest you compare against published values.',
    example: 'hashlib.sha256(b"hello").hexdigest()',
    install: 'Built into Python (run via the Python service panel).',
    safety: 'Use to verify legitimate files; a digest mismatch means do not trust the file.',
  },
  {
    id: 'tool-ipaddress',
    name: 'ipaddress',
    category: 'Python Modules',
    kind: 'python',
    tagline: 'Model and validate IP addresses',
    description:
      'Parses, validates and classifies IP addresses. is_loopback, is_private and network/subnet math make address logic correct without string tricks.',
    example: 'ipaddress.ip_address("127.0.0.1").is_loopback',
    install: 'Built into Python.',
    safety: 'Pure computation on local values.',
  },
  {
    id: 'tool-socket',
    name: 'socket',
    category: 'Python Modules',
    kind: 'python',
    tagline: 'Raw TCP/UDP endpoints',
    description:
      'Low-level networking in Python. In this academy you use it to connect to localhost services and inspect addresses — always with timeouts, always on your own machine.',
    example: 'socket.create_connection(("127.0.0.1", 8000), timeout=2)',
    install: 'Built into Python.',
    safety: 'Connect only to localhost or services you own. Set short timeouts.',
  },
  {
    id: 'tool-urllib',
    name: 'urllib',
    category: 'Python Modules',
    kind: 'python',
    tagline: 'Fetch URLs from Python',
    description:
      'Standard-library HTTP client. urlopen with a short timeout fetches local dev servers or public documentation endpoints cleanly.',
    example: 'urlopen("http://127.0.0.1:8000/health", timeout=3)',
    install: 'Built into Python.',
    safety: 'Only request services you own or are authorized to use.',
  },
  {
    id: 'tool-logging',
    name: 'logging',
    category: 'Python Modules',
    kind: 'python',
    tagline: 'Structured, leveled program logs',
    description:
      'The right way to leave an audit trail in your own tools: severity levels (INFO/WARN/ERROR), timestamps and configurable output. Better than print() for tools that need to be understood later.',
    example: 'logging.basicConfig(level=logging.INFO)\nlogging.warning("failed login from %s", ip)',
    install: 'Built into Python.',
    safety: 'Do not log secrets — keep tokens and passwords out of log lines.',
  },
  {
    id: 'tool-pathlib',
    name: 'pathlib',
    category: 'Python Modules',
    kind: 'python',
    tagline: 'Portable file and folder paths',
    description:
      'Modern cross-platform path handling for automation: read/write files, glob patterns, mkdir(exist_ok=True). The building block of the File Organizer and Backup projects.',
    example: 'Path("data").glob("*.csv")',
    install: 'Built into Python.',
    safety: 'Mind destructive operations: test on copies first.',
  },
  {
    id: 'tool-subprocess',
    name: 'subprocess',
    category: 'Python Modules',
    kind: 'python',
    tagline: 'Run system commands from Python',
    description:
      'Runs external commands with controlled arguments. When you must pass data to a command, pass it as a list argument (no shell=True with strings) to avoid injection.',
    example: 'subprocess.run(["df", "-h"], capture_output=True, text=True)',
    install: 'Built into Python.',
    safety: 'Prefer the list form of arguments; never use shell=True with unvetted input. Be explicit about which commands you let your tool run.',
  },
  {
    id: 'tool-python-base',
    name: 'Python standard library',
    category: 'Python Modules',
    kind: 'python',
    tagline: 'The secure defaults you already have',
    description:
      'csv, json, sqlite3 (with parameterized queries), re and argparse cover most security-adjacent automation without any third-party package.',
    example: 'sqlite3 + ? placeholders + DictReader + re.findall',
    install: 'Built into Python.',
    safety: 'The safest dependency is no dependency: the standard library avoids supply-chain surface.',
  },
]

export function secToolById(id) {
  return SEC_TOOLS.find((tool) => tool.id === id) || null
}

export const TOOL_CATEGORIES = ['Network', 'Logging & Text', 'Web Security', 'Python Modules']