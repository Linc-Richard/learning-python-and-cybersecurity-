// Cybersecurity Academy — lessons.
//
// Each lesson reuses the standard curriculum lesson shape so the existing
// ContentBlocks / CodeBlock / ExerciseCard components render them unchanged.
// `stage` maps a lesson onto the learning roadmap (see roadmap.js).

const exercises = (...items) => items

const secLessons = [
  // ================================================================= Stage 2
  {
    id: 'sec-linux-os',
    stage: 2,
    number: 1,
    title: 'Operating Systems & Filesystems',
    minutes: 8,
    objectives: [
      'Explain what an operating system does',
      'Describe a filesystem hierarchy and common Linux paths',
      'Understand hard links vs the path tree at a high level',
      'Know where security-relevant files live (/etc, /var/log)',
    ],
    content: [
      { t: 'p', text: 'An operating system (OS) is the software that manages hardware, memory, processes and files so programs can run safely. The most common families are Windows, Linux (and macOS, which shares a Unix heritage).' },
      { t: 'list', items: ['Kernel — the core, talks to hardware and schedules processes', 'Shell — the human interface to the OS (bash, PowerShell, CMD)', 'Filesystem — organizes bytes into files and directories', 'Process & permission management — who can do what'] },
      { t: 'p', text: 'Linux organizes everything under one root, /. Common paths are worth knowing cold:' },
      { t: 'code', code: '/home    — regular users’ home folders\n/etc     — system configuration files\n/var/log — log files (security gold)\n/tmp     — temporary files (world-writable, beware)\n/usr/bin — most installed programs', output: '' },
      { t: 'p', text: 'Security-relevant configuration, user accounts, permissions and logs all live under well-known roots. An analyst who knows /etc and /var/log can find answers quickly.' },
      { t: 'note', title: 'Windows equivalent', text: 'Windows roots are drive-based: C:\\Windows\\System32 (system binaries), C:\\ProgramData, C:\\Users\\<name>, and the Event Log stores system events (view it with Event Viewer).' },
    ],
    syntax: [
      { name: 'Root path', code: '/etc/hosts', desc: 'Linux uses forward slashes; everything hangs off /.' },
    ],
    examples: [{ code: 'cat /etc/hosts', output: '127.0.0.1\tlocalhost' }],
    commonMistakes: [
      { mistake: 'Assuming Windows layout maps to Linux', fix: 'Use the Linux layout (/etc, /home, /var) when talking to a Linux box.' },
    ],
    exercises: exercises(
      {
        id: 'sec-linux-os-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which part of an operating system directly manages hardware and schedules processes?',
        options: [
          { id: 'a', text: 'The kernel' },
          { id: 'b', text: 'The filesystem' },
          { id: 'c', text: 'The text editor' },
          { id: 'd', text: 'The web browser' },
        ],
        answer: 'a', hint: 'It is the lowest, most privileged layer.', explanation: 'The kernel is the core of the OS: it manages hardware, memory and process scheduling.', xp: 15,
      },
      {
        id: 'sec-linux-os-e2', type: 'multiple_choice', difficulty: 'easy',
        question: 'Where do Linux systems store most log files?',
        options: [
          { id: 'a', text: '/var/log' },
          { id: 'b', text: 'C:\\Windows\\Logs' },
          { id: 'c', text: '/home' },
          { id: 'd', text: '/tmp' },
        ],
        answer: 'a', hint: 'Think "variable" + "log".', explanation: '/var/log is the standard Linux log directory — the first place an analyst looks.', xp: 15,
      },
      {
        id: 'sec-linux-os-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'The directory /etc is best described as:',
        options: [
          { id: 'a', text: 'System configuration files' },
          { id: 'b', text: 'User documents' },
          { id: 'c', text: 'Temporary files' },
          { id: 'd', text: 'Boot firmware' },
        ],
        answer: 'a', hint: '“etc” = et cetera — it holds config.', explanation: '/etc holds configuration files such as /etc/passwd, /etc/shadow and /etc/hosts.', xp: 20,
      },
    ),
  },
  {
    id: 'sec-linux-process-users',
    stage: 2,
    number: 2,
    title: 'Processes, Users & Groups',
    minutes: 8,
    objectives: [
      'Identify what a process is and what a PID means',
      'Enumerate users and groups on a system',
      'Explain why least privilege matters',
      'Read common process tools (ps, top)',
    ],
    content: [
      { t: 'p', text: 'A process is a running program. Each process has a PID (process ID), a parent (PPID), an owner, and access to CPU/memory. Everything visible on screen is backed by processes.' },
      { t: 'code', code: 'ps -ef   # every process, full details\n# output columns:\n# UID  PID  PPID  C STIME    TTY  TIME  CMD', output: '' },
      { t: 'p', text: 'Users are accounts; groups bundle permissions. On Linux, did you know: root (UID 0) can do anything; regular users start at UID 1000; every file has an owner and a group.' },
      { t: 'p', text: 'Least privilege is the security principle that a user or process should have only the permissions it needs — no more. The classic attacker trick is finding a service running as root; a bug in it becomes full system compromise.' },
      { t: 'note', title: 'Why analysts care', text: 'Runaway CPU (top), unknown processes (ps aux), and services running as root are all common incident signs.' },
    ],
    syntax: [
      { name: 'ps', code: 'ps -ef', desc: 'List all processes with full details.' },
      { name: 'top', code: 'top -b -n1', desc: 'One batched snapshot of CPU/memory usage.' },
      { name: 'id', code: 'id', desc: 'Show your UID, GID and group memberships.' },
    ],
    examples: [
      { code: 'ps -ef | head -n 3', output: 'UID   PID  PPID  C STIME  TTY     TIME CMD\nroot     1     0  0 08:01  ?  00:00:00 /sbin/init' },
    ],
    commonMistakes: [
      { mistake: 'Running everything as root/admin', fix: 'Use a normal account and escalate only when a task genuinely needs it.' },
    ],
    exercises: exercises(
      {
        id: 'sec-linux-process-users-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'What does PID stand for and what is it?',
        options: [
          { id: 'a', text: 'Process identifier — a unique number for a running process' },
          { id: 'b', text: 'Primary identity daemon — a background service' },
          { id: 'c', text: 'Program input device' },
          { id: 'd', text: 'Processor index descriptor' },
        ],
        answer: 'a', hint: 'Every process gets its own number.', explanation: 'PID = process identifier, the unique numeric handle for each running process.', xp: 15,
      },
      {
        id: 'sec-linux-process-users-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Why should a web service NOT run as root on Linux?',
        options: [
          { id: 'a', text: 'A vulnerability in the service could give an attacker the whole system' },
          { id: 'b', text: 'Root cannot read files' },
          { id: 'c', text: 'It would run too fast' },
          { id: 'd', text: 'There is no reason not to' },
        ],
        answer: 'a', hint: 'Think about privilege scope.', explanation: 'Least privilege: a bug in a root process is a bug in the whole system. Run services under dedicated low-privilege accounts.', xp: 20,
      },
      {
        id: 'sec-linux-process-users-e3', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which UID is conventionally the superuser (root)?',
        options: [
          { id: 'a', text: '0' },
          { id: 'b', text: '1' },
          { id: 'c', text: '1000' },
          { id: 'd', text: '65535' },
        ],
        answer: 'a', hint: 'The smallest UID.', explanation: 'UID 0 is root — unlimited privileges. UID 1000+ is a typical first regular user.', xp: 15,
      },
    ),
  },
  {
    id: 'sec-permissions',
    stage: 2,
    number: 3,
    title: 'Permissions',
    minutes: 9,
    objectives: [
      'Read Linux permission notation (rwx / octal)',
      'Apply chmod and understand ownership (chown)',
      'Understand Windows permission concepts and ACLs',
      'Apply least privilege to files',
    ],
    content: [
      { t: 'p', text: 'Permissions decide who can read, write or execute a file. Run ls -l and you see a 10-character string:' },
      { t: 'code', code: '-rwxr-xr--  1 analyst staff 204 Sep 20 08:12 tool.sh\n││└─┘└─┘└─┘\n│ all  group  other\n│type (- file, d dir)\nr=4 read, w=2 write, x=1 execute', output: '' },
      { t: 'p', text: 'The three triads are owner, group, everyone. Octal sums make chmod short: 7=r+w+x, 5=r+x, 4=read-only. A common safe default for config with secrets is 600 (owner read/write only).' },
      { t: 'code', code: 'chmod 600 secrets.ini   # only you can read/write\nchmod 755 run.sh        # owner full, others read+execute', output: '' },
      { t: 'p', text: 'On Windows, the NTFS permission model uses ACLs (access control lists) with allow/deny entries per user or group — the idea of least privilege is identical. Folders inherit permissions from parents.' },
      { t: 'note', title: 'Permission creep', text: 'World-writable files (777), world-readable private keys (644), and services running with more privileges than needed are how incidents start. Audit permissions early.' },
    ],
    syntax: [
      { name: 'Read notation', code: '-rwxr-xr--', desc: 'type + owner + group + other triads of r/w/x.' },
      { name: 'Octal chmod', code: 'chmod 600 file', desc: 'Sum r(4) w(2) x(1) per class.' },
      { name: 'Windows check', code: 'icacls file', desc: 'Display the NTFS ACL for a file.' },
    ],
    examples: [
      { code: 'chmod 644 config.yml\nls -l config.yml', output: '-rw-r--r--  1 analyst staff 52 Sep 20 08:12 config.yml' },
    ],
    commonMistakes: [
      { mistake: 'chmod 777 on everything "so it works"', fix: 'Give only the minimum class of access; usually owner needs r/w and nothing else.' },
    ],
    exercises: exercises(
      {
        id: 'sec-permissions-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'What do the bits r, w, x mean for a file?',
        options: [
          { id: 'a', text: 'read, write, execute' },
          { id: 'b', text: 'run, wait, expand' },
          { id: 'c', text: 'record, weight, xform' },
          { id: 'd', text: 'read, write, encrypt' },
        ],
        answer: 'a', hint: 'The three capabilities, in order.', explanation: 'r=read, w=write, x=execute — the three permissions granted to a class of users.', xp: 15,
      },
      {
        id: 'sec-permissions-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'What octal mode gives the owner full access and everyone else read+execute?',
        options: [
          { id: 'a', text: '755' },
          { id: 'b', text: '777' },
          { id: 'c', text: '600' },
          { id: 'd', text: '644' },
        ],
        answer: 'a', hint: 'owner 7, group 5, other 5.', explanation: '755 = rwxr-xr-x: owner everything, group/others read+execute. 644 is read-only for others; 777 is everyone-everything.', xp: 20,
      },
      {
        id: 'sec-permissions-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'Why is a world-readable file containing passwords a problem?',
        options: [
          { id: 'a', text: 'Every user/process on the system could read it' },
          { id: 'b', text: 'It cannot be deleted' },
          { id: 'c', text: 'It slows the machine down' },
          { id: 'd', text: 'It is not a problem' },
        ],
        answer: 'a', hint: '“other” = everyone.', explanation: 'World-readable (644/644) means any account on the machine can open it. Secrets should be 600.', xp: 20,
      },
    ),
  },
  {
    id: 'sec-terminal-env',
    stage: 2,
    number: 4,
    title: 'Terminals, Environment Variables & Paths',
    minutes: 7,
    objectives: [
      'Explain what a terminal and shell are',
      'Use PATH and environment variables (export, echo $VAR)',
      'Distinguish relative and absolute paths',
      'Configure secrets via environment, not hardcoded values',
    ],
    content: [
      { t: 'p', text: 'A terminal is a text window into the system; the shell (bash, zsh, PowerShell, CMD) is the program that reads your commands and runs programs.' },
      { t: 'p', text: 'Environment variables are name=value pairs passed to every program. Common ones: HOME, USER, PATH. Read one with $NAME; list them with env on Linux or Get-ChildItem Env: in PowerShell.' },
      { t: 'code', code: 'echo $USER\n# analyst\nexport DB_PASSWORD="only-on-this-machine"\n# never hardcode secrets in source code!', output: '' },
      { t: 'p', text: 'Paths: absolute paths start at the root (/etc/hosts, C:\\Users), relative paths depend on your current directory. Understanding paths keeps you from editing the wrong file.' },
      { t: 'note', title: 'Secrets management basics', text: 'Config should come from environment variables or a git-ignored local file — never committed to source control. In the labs you will see exactly the mistake (a hardcoded password) this prevents.' },
    ],
    syntax: [
      { name: 'Print a variable', code: 'echo $HOME', desc: 'Shows the value of an environment variable.' },
      { name: 'Export', code: 'export NAME=value', desc: 'Set a variable for child processes (bash).' },
      { name: 'PowerShell', code: '$env:HOME', desc: 'Read an environment variable in PowerShell.' },
    ],
    examples: [{ code: 'echo "Home is $HOME and I am $USER"', output: 'Home is /home/analyst and I am analyst' }],
    commonMistakes: [
      { mistake: 'Hardcoding a database password in app.py', fix: 'Read it from os.environ or a .env file that is never committed.' },
    ],
    exercises: exercises(
      {
        id: 'sec-terminal-env-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which of the following is the least safe place to store a database password?',
        options: [
          { id: 'a', text: 'Hardcoded in the source code' },
          { id: 'b', text: 'In an environment variable' },
          { id: 'c', text: 'In a local .env file ignored by git' },
          { id: 'd', text: 'In the OS keyring/credential manager' },
        ],
        answer: 'a', hint: 'Think about what gets committed and shared.', explanation: 'Hardcoded secrets end up in version control, backups and copies. Environment variables and ignored config files keep them local.', xp: 20,
      },
      {
        id: 'sec-terminal-env-e2', type: 'multiple_choice', difficulty: 'easy',
        question: 'What does the PATH environment variable do?',
        options: [
          { id: 'a', text: 'Lists the directories the shell searches to find programs' },
          { id: 'b', text: 'Stores your home directory' },
          { id: 'c', text: 'Counts characters typed' },
          { id: 'd', text: 'Locks a terminal' },
        ],
        answer: 'a', hint: 'It is why you can type python anywhere.', explanation: 'PATH is a list of directories the shell scans to locate executable programs.', xp: 15,
      },
      {
        id: 'sec-terminal-env-e3', type: 'predict', difficulty: 'medium',
        question: 'If export CITY="Berlin" is set, what does the command echo "$CITY" print?',
        options: [
          { id: 'a', text: 'Berlin' },
          { id: 'b', text: '$CITY' },
          { id: 'c', text: 'CITY' },
          { id: 'd', text: 'An error' },
        ],
        answer: 'a', hint: 'Double quotes allow expansion of $VARIABLE.', explanation: 'In double quotes the shell expands $CITY to its value, Berlin.', xp: 20,
      },
    ),
  },
  // ================================================================= Stage 3
  {
    id: 'sec-net-ip-mac-ports',
    stage: 3,
    number: 1,
    title: 'IP Addresses, MAC Addresses & Ports',
    minutes: 9,
    objectives: [
      'Explain IPv4, IPv6 and private vs public addresses',
      'Read a port number and know common services (22, 80, 443, 3306, 8000)',
      'Explain what a MAC address is',
      'Understand localhost and loopback',
    ],
    content: [
      { t: 'p', text: 'Every device on a network needs an address. IP addresses identify a device on a network: IPv4 like 192.168.1.10 (32-bit), IPv6 like fe80::1 (128-bit). Private ranges (10.x, 172.16-31.x, 192.168.x) are for LANs; public addresses are globally routable.' },
      { t: 'p', text: 'localhost is the loopback address 127.0.0.1 (IPv6 ::1) — the machine talking to itself. It is ALWAYS safe to test against localhost.' },
      { t: 'p', text: 'A MAC address (00:1A:2B:3C:4D:5E) is the hardware address burned into a network interface, used to reach a device on the same local network.' },
      { t: 'p', text: 'A port is a numbered door on an IP address. Combined, IP:port addresses a specific service:' },
      { t: 'code', code: '22   SSH remote shell\n80   HTTP web\n443  HTTPS web (encrypted)\n3306 MySQL\n8000 dev servers (common default)', output: '' },
      { t: 'note', title: 'Why it matters', text: 'A port scan of YOUR OWN machine answers a spooky question: “what doors am I exposing?” That is exactly what ss -tln / netstat -ano are for.' },
    ],
    syntax: [
      { name: 'IP:port', code: '127.0.0.1:8000', desc: 'A specific service on a specific interface.' },
      { name: 'Show my IPs', code: 'ip addr (Linux) · ipconfig (Windows)', desc: 'List local addresses.' },
    ],
    examples: [
      { code: 'ss -tln', output: 'LISTEN 0 128 0.0.0.0:22  0.0.0.0:*   sshd' },
    ],
    commonMistakes: [
      { mistake: 'Confusing a MAC address with an IP address', fix: 'MAC = hardware interface (LAN), IP = logical address (routing).' },
    ],
    exercises: exercises(
      {
        id: 'sec-net-ip-mac-ports-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which address always refers to the local machine (loopback)?',
        options: [
          { id: 'a', text: '127.0.0.1' },
          { id: 'b', text: '192.168.1.1' },
          { id: 'c', text: '8.8.8.8' },
          { id: 'd', text: '255.255.255.255' },
        ],
        answer: 'a', hint: 'It is the first octet range 127.x.', explanation: '127.0.0.1 (localhost) is loopback — traffic stays on the machine.', xp: 15,
      },
      {
        id: 'sec-net-ip-mac-ports-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Which port does encrypted web traffic (HTTPS) normally use?',
        options: [
          { id: 'a', text: '443' },
          { id: 'b', text: '80' },
          { id: 'c', text: '22' },
          { id: 'd', text: '53' },
        ],
        answer: 'a', hint: '443 is the S in HTTPS.', explanation: '443 = HTTPS (TLS-encrypted web), 80 = plain HTTP, 22 = SSH, 53 = DNS.', xp: 20,
      },
      {
        id: 'sec-net-ip-mac-ports-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'A company uses 192.168.0.0/16 addresses internally. This range is:',
        options: [
          { id: 'a', text: 'Private, non-internet-routable' },
          { id: 'b', text: 'Always public' },
          { id: 'c', text: 'Loopback' },
          { id: 'd', text: 'A MAC address range' },
        ],
        answer: 'a', hint: '192.168.x is one of the RFC 1918 private blocks.', explanation: '192.168.0.0/16 is a private range used on LANs; public internet routers will not route it.', xp: 20,
      },
    ),
  },
  {
    id: 'sec-net-tcp-udp-dns-dhcp',
    stage: 3,
    number: 2,
    title: 'TCP, UDP, DNS & DHCP',
    minutes: 9,
    objectives: [
      'Contrast connection-oriented TCP with connectionless UDP',
      'Explain what a TCP handshake is',
      'Understand DNS name resolution',
      'Understand how DHCP hands out addresses',
    ],
    content: [
      { t: 'p', text: 'Two transport protocols carry data between IP:port pairs. TCP is connection-oriented and reliable: it establishes a session with a three-way handshake (SYN, SYN-ACK, ACK), guarantees ordering and retransmits lost data. Web, SSH and mail use TCP.' },
      { t: 'p', text: 'UDP is connectionless and fast: fire-and-forget with no delivery guarantee — ideal for DNS queries, video and games where a dropped packet is better than a retry.' },
      { t: 'p', text: 'DNS (port 53) translates names to IPs: www.example.com → 93.184.216.34. Think of it as the internet’s phone book. nslookup/dig query it.' },
      { t: 'p', text: 'DHCP (UDP 67/68) assigns IP addresses, subnet masks, gateway and DNS automatically when a device joins a network. It is why you can just plug into Wi-Fi.' },
      { t: 'code', code: 'TCP three-way handshake:\n  client → SYN\n  server → SYN-ACK\n  client → ACK\n  (now data flows)', output: '' },
      { t: 'note', title: 'Analyst view', text: 'A half-open connection (SYN sent, no ACK) or a flood of SYNs to one machine is a signal of a SYN flood — a classic DoS pattern you will see in challenge logs.' },
    ],
    syntax: [
      { name: 'Query DNS', code: 'nslookup example.com (Windows/Linux)', desc: 'Ask the resolver for an IP.' },
      { name: 'UDP/TCP sockets', code: 'ss -tu (Linux)', desc: 'Show TCP and UDP endpoints.' },
    ],
    examples: [{ code: 'ss -tu', output: 'ESTAB 0 0 192.168.1.10:51000  192.168.1.1:53   udp' }],
    commonMistakes: [
      { mistake: 'Thinking UDP guarantees delivery', fix: 'UDP is best-effort. Use TCP when reliability matters.' },
    ],
    exercises: exercises(
      {
        id: 'sec-net-tcp-udp-dns-dhcp-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which protocol guarantees ordered, reliable delivery?',
        options: [
          { id: 'a', text: 'TCP' },
          { id: 'b', text: 'UDP' },
          { id: 'c', text: 'ICMP' },
          { id: 'd', text: 'DHCP' },
        ],
        answer: 'a', hint: 'Connection-oriented.', explanation: 'TCP establishes a connection and guarantees ordering/delivery. UDP is best-effort.', xp: 15,
      },
      {
        id: 'sec-net-tcp-udp-dns-dhcp-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'What does DNS do?',
        options: [
          { id: 'a', text: 'Resolves hostnames to IP addresses' },
          { id: 'b', text: 'Encrypts all web traffic' },
          { id: 'c', text: 'Assigns MAC addresses' },
          { id: 'd', text: 'Blocks incoming connections' },
        ],
        answer: 'a', hint: 'Phone book.', explanation: 'DNS translates human-friendly names into the IP addresses computers need to connect.', xp: 20,
      },
      {
        id: 'sec-net-tcp-udp-dns-dhcp-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'A single SYN packet followed by no reply could indicate:',
        options: [
          { id: 'a', text: 'A handshake that was never answered — worth investigating' },
          { id: 'b', text: 'A normal DHCP renewal' },
          { id: 'c', text: 'Encrypted HTTPS session' },
          { id: 'd', text: 'Nothing, ever' },
        ],
        answer: 'a', hint: 'TCP opens with SYN.', explanation: 'TCP connections start with SYN. Repeated unanswered SYNs to one target are a classic scanning/DoS signature.', xp: 25,
      },
    ),
  },
  {
    id: 'sec-net-http-https-tls',
    stage: 3,
    number: 3,
    title: 'HTTP, HTTPS & TLS',
    minutes: 9,
    objectives: [
      'Read an HTTP request and response',
      'Explain headers, cookies and status codes',
      'Know what TLS/HTTPS protects (and what it does not)',
      'Understand certificate basics',
    ],
    content: [
      { t: 'p', text: 'HTTP is the request/response protocol of the web. A client (browser) sends a request with a method, path and headers; the server replies with a status line, headers and a body.' },
      { t: 'code', code: 'GET /login HTTP/1.1\nHost: lab.local\nCookie: session=abc123\nUser-Agent: PythonNexus/1.0\n\nHTTP/1.1 200 OK\nContent-Type: text/html\nSet-Cookie: session=abc123; HttpOnly', output: '' },
      { t: 'list', items: ['Status classes: 2xx success, 3xx redirect, 4xx client error (401 unauth, 403 forbidden, 404 missing), 5xx server error (500)', 'Cookies: small server-set values the browser stores and sends back — sessions ride on them', 'Headers: metadata (Content-Type, Set-Cookie, Authorization, security headers)'] },
      { t: 'p', text: 'HTTPS = HTTP over TLS. TLS encrypts the connection, authenticates the server with a certificate, and prevents eavesdropping and tampering in transit. What TLS does NOT do: it does not make an application secure — a misconfigured or vulnerable app is still vulnerable over HTTPS.' },
      { t: 'note', title: 'Missing security headers', text: 'Headers like Content-Security-Policy, X-Content-Type-Options and Strict-Transport-Security reduce attack surface. Challenges in this academy ask you to spot their absence.' },
    ],
    syntax: [
      { name: 'See headers', code: 'curl -I https://localhost:8000', desc: 'Fetch just the response headers.' },
      { name: 'Cookie flag', code: 'Set-Cookie: s=tok; HttpOnly; Secure; SameSite=Lax', desc: 'Hardening flags you want on cookies.' },
    ],
    examples: [{ code: 'curl -I http://localhost:8000', output: 'HTTP/1.1 200 OK\nContent-Type: text/plain' }],
    commonMistakes: [
      { mistake: 'Thinking HTTPS “fixes” a broken app', fix: 'HTTPS protects transport. Weak auth, injection and misconfiguration remain.' },
    ],
    exercises: exercises(
      {
        id: 'sec-net-http-https-tls-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which HTTP status code means “forbidden” (authenticated or not, you may not access it)?',
        options: [
          { id: 'a', text: '403' },
          { id: 'b', text: '404' },
          { id: 'c', text: '200' },
          { id: 'd', text: '500' },
        ],
        answer: 'a', hint: '3 = redirection, 2 = success, 4 = client problem.', explanation: '403 Forbidden: the server understood the request but refuses it. 404 is missing, 200 is OK, 500 is a server error.', xp: 15,
      },
      {
        id: 'sec-net-http-https-tls-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'What does TLS / HTTPS actually protect?',
        options: [
          { id: 'a', text: 'The connection in transit: confidentiality, integrity and server identity' },
          { id: 'b', text: 'The server’s entire filesystem' },
          { id: 'c', text: 'The application against SQL injection' },
          { id: 'd', text: 'Passwords stored in the database' },
        ],
        answer: 'a', hint: 'Transport layer security protects... the transport.', explanation: 'TLS encrypts data in motion and authenticates the server. It does not fix server-side application flaws.', xp: 20,
      },
      {
        id: 'sec-net-http-https-tls-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'Why is the HttpOnly flag on a session cookie useful?',
        options: [
          { id: 'a', text: 'It stops client-side JavaScript from reading the cookie, reducing theft' },
          { id: 'b', text: 'It makes the cookie last forever' },
          { id: 'c', text: 'It encrypts the cookie contents' },
          { id: 'd', text: 'It only works over HTTP, not HTTPS' },
        ],
        answer: 'a', hint: 'Script access is the risk.', explanation: 'HttpOnly cookies are invisible to document.cookie, so XSS cannot steal the session token as easily.', xp: 25,
      },
    ),
  },
  {
    id: 'sec-net-client-server-routers',
    stage: 3,
    number: 4,
    title: 'Client/Server, Routers & Firewalls',
    minutes: 7,
    objectives: [
      'Model a client/server exchange',
      'Explain the role of routers and default gateways',
      'Explain firewalls and their default-deny stance',
      'Identify your own private network boundaries',
    ],
    content: [
      { t: 'p', text: 'Client/server: the client initiates, the server listens. Your browser (client) connects to a web server; both end at an IP:port, but only the server binds the well-known port.' },
      { t: 'p', text: 'Routers forward packets between networks. Your default gateway (usually 192.168.x.1) is the door from your LAN to the internet. Private networks hide behind it with NAT.' },
      { t: 'p', text: 'A firewall applies rules — typically default-deny: everything is blocked except explicitly allowed services. Firewalls are the first line of a network boundary; app security is the second.' },
      { t: 'code', code: 'you ── 192.168.1.10 ──(router/gateway 192.168.1.1)── internet\n\nboundary     rules\n  allow in   → 443 only\n  allow in   → 22 from office IP only\n  block      → everything else', output: '' },
      { t: 'note', title: 'Analyst mindset', text: 'Map the network before judging alerts: what is inside (private), what is at the boundary (router/firewall), and what the default stance is.' },
    ],
    syntax: [{ name: 'Show default gateway', code: 'ip route (Linux) · ipconfig (Windows)', desc: 'The route that leaves the LAN.' }],
    examples: [{ code: 'ip route', output: 'default via 192.168.1.1 dev eth0' }],
    commonMistakes: [
      { mistake: 'Relying on a firewall instead of securing the app', fix: 'Defense in depth: firewall + hardened app + patching + monitoring.' },
    ],
    exercises: exercises(
      {
        id: 'sec-net-client-server-routers-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'In client/server terms, what does a web server do at start-up?',
        options: [
          { id: 'a', text: 'Binds a port and listens for incoming connections' },
          { id: 'b', text: 'Each page opens a brand new IP address' },
          { id: 'c', text: 'Refuses all inbound traffic' },
          { id: 'd', text: 'Only ever talks to DNS' },
        ],
        answer: 'a', hint: 'Server = listener.', explanation: 'A server binds an IP:port and listens; clients dial that endpoint.', xp: 15,
      },
      {
        id: 'sec-net-client-server-routers-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Your machine needs the internet but only knows its own address. Who must it ask?',
        options: [
          { id: 'a', text: 'The default gateway (router)' },
          { id: 'b', text: 'The DHCP server only after 30 days' },
          { id: 'c', text: 'The root filesystem' },
          { id: 'd', text: 'A MAC address' },
        ],
        answer: 'a', hint: 'The door out of the LAN.', explanation: 'The default gateway is the router that carries packets from the private LAN to other networks.', xp: 20,
      },
      {
        id: 'sec-net-client-server-routers-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'The most secure default policy for a firewall is:',
        options: [
          { id: 'a', text: 'Deny all by default, allow only what is needed' },
          { id: 'b', text: 'Allow all by default' },
          { id: 'c', text: 'Allow only UDP' },
          { id: 'd', text: 'Block all inbound and outbound forever' },
        ],
        answer: 'a', hint: 'Least privilege applies to networks too.', explanation: 'Default-deny with explicit allows is the safe posture; it minimizes exposed surface.', xp: 20,
      },
    ),
  },
  // ================================================================= Stage 4
  {
    id: 'sec-cmd-linux',
    stage: 4,
    number: 1,
    title: 'The Linux Command Line',
    minutes: 10,
    objectives: [
      'Navigate and inspect with pwd, ls, cd, cat, head, tail',
      'Search and analyze text with grep, wc, sort, uniq, find',
      'Read process and system state with ps, top, df, du, uname',
      'Use the simulated Terminal Lab safely',
    ],
    content: [
      { t: 'p', text: 'The command line is the analyst’s primary tool. Every command below is drilled interactively in the Terminal Lab — try them there instead of on machines you share.' },
      { t: 'list', items: ['Navigation: pwd (where am I), ls (list), cd (move), mkdir (create folder)', 'Read files: cat (whole file), less (page), head/tail (edges)', 'Text analysis: grep (match), wc (count), sort (order), uniq (dedupe/count), find (locate)', 'System: ps (processes), top (CPU/mem), df/du (disk), uname (kernel)'] },
      { t: 'p', text: 'The && and | operators wire commands together: | feeds one command’s output into the next. Log analysis is 90% pipelines.' },
      { t: 'code', code: 'grep "Failed password" /var/log/auth.log | wc -l\nsort ips.txt | uniq -c | sort -rn', output: '' },
      { t: 'note', title: 'Safety notes', text: 'rm is permanent — no recycle bin. Only run commands where you know the effect. In this academy, practice in the Terminal Lab sandbox which simulates all commands read-only.' },
    ],
    syntax: [
      { name: 'grep', code: 'grep -c "pattern" file', desc: 'Count matching lines.' },
      { name: 'head', code: 'head -n 5 file', desc: 'First 5 lines.' },
      { name: 'Pipeline', code: 'cmd1 | cmd2', desc: 'Feed cmd1 output into cmd2.' },
    ],
    examples: [
      { code: 'grep -i error /var/log/server.log | head -n 3', output: '2026-09-20 08:02:00 ERROR 127.0.0.1 POST /api/items 500' },
    ],
    commonMistakes: [
      { mistake: 'Running rm -rf without double-checking', fix: 'Use ls first, then rm; never blend paths with wildcards carelessly.' },
    ],
    exercises: exercises(
      {
        id: 'sec-cmd-linux-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which command prints your current directory?',
        options: [{ id: 'a', text: 'pwd' }, { id: 'b', text: 'ls' }, { id: 'c', text: 'whoami' }, { id: 'd', text: 'cp' }],
        answer: 'a', hint: 'print working directory.', explanation: 'pwd prints the current working directory.', xp: 15,
      },
      {
        id: 'sec-cmd-linux-e2', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which command counts lines in a file?',
        options: [{ id: 'a', text: 'wc -l' }, { id: 'b', text: 'ls -l' }, { id: 'c', text: 'cat -n' }, { id: 'd', text: 'ping -c' }],
        answer: 'a', hint: 'word count, with line flag.', explanation: 'wc -l prints the line count of a file (or stdin).', xp: 15,
      },
      {
        id: 'sec-cmd-linux-e3', type: 'predict', difficulty: 'medium',
        question: 'What does this pipeline print: echo "a a b" | tr " " "\\n" | sort | uniq -c',
        options: [
          { id: 'a', text: 'Counted unique lines: 2 a, 1 b' },
          { id: 'b', text: 'An error because echo has no flags' },
          { id: 'c', text: 'a a b' },
          { id: 'd', text: 'Nothing' },
        ],
        answer: 'a', hint: 'sort then uniq -c counts adjacent duplicates.', explanation: 'The words become lines, get sorted, and uniq -c counts them: two "a" and one "b".', xp: 25,
      },
    ),
  },
  {
    id: 'sec-cmd-windows',
    stage: 4,
    number: 2,
    title: 'Windows Security Basics: CMD & PowerShell',
    minutes: 8,
    objectives: [
      'Use dir, type, copy, move, tasklist, ipconfig, netstat, whoami',
      'Contrast CMD, PowerShell and Linux shells',
      'Read systeminfo and Event Log concepts',
      'Map Linux commands to Windows equivalents',
    ],
    content: [
      { t: 'p', text: 'Many learners use Windows, so the same ideas exist there under different names. CMD (Command Prompt) is the classic shell; PowerShell is modern (pipelining objects); Linux bash uses another syntax. The security concepts are identical.' },
      { t: 'code', code: 'Linux      Windows\ndir…       dir\ntype       type\ncp / mv    copy / move\nps         tasklist\nip addr    ipconfig\nnetstat    netstat -ano\ncat hosts  type \\Windows\\...\\hosts', output: '' },
      { t: 'p', text: 'tasklist lists processes with PIDs; combine with netstat -ano to name which process owns a listening port. systeminfo reveals OS build and hotfix level (patch status). whoami /all shows the current user and privileged groups.' },
      { t: 'note', title: 'PowerShell differs', text: 'PowerShell pipes objects, e.g. Get-Process | Where-Object CPU -gt 10, and reads env via $env:NAME. It is a scripting language, more powerful — and therefore more dangerous if copied blindly.' },
    ],
    syntax: [
      { name: 'Find port owners', code: 'netstat -ano', desc: 'Shows LISTENING with the PID; cross-reference tasklist.' },
      { name: 'Current user', code: 'whoami /all', desc: 'User + group memberships + privileges.' },
    ],
    examples: [{
      code: 'netstat -ano\n\n  TCP  0.0.0.0:135   0.0.0.0:0  LISTENING  1120\ntasklist /fi "PID eq 1120"',
      output: 'csrss.exe  1120  Console  4,512 K',
    }],
    commonMistakes: [
      { mistake: 'Blindly copying PowerShell snippets found online', fix: 'Read each step; preview with WhatIf where available; run only scripts you understand.' },
    ],
    exercises: exercises(
      {
        id: 'sec-cmd-windows-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'What is the Windows process-listing command?',
        options: [{ id: 'a', text: 'tasklist' }, { id: 'b', text: 'wmic reboot' }, { id: 'c', text: 'type' }, { id: 'd', text: 'ipconfig' }],
        answer: 'a', hint: 'Analogous to ps.', explanation: 'tasklist lists processes with image names and PIDs.', xp: 15,
      },
      {
        id: 'sec-cmd-windows-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'You see a suspicious LISTENING port in netstat -ano. What is the next step?',
        options: [
          { id: 'a', text: 'Cross-reference the PID with tasklist to name the process' },
          { id: 'b', text: 'Reboot immediately' },
          { id: 'c', text: 'Run ipconfig /all' },
          { id: 'd', text: 'Ignore it' },
        ],
        answer: 'a', hint: 'Port number alone is not a process name.', explanation: 'netstat -ano includes the owning PID — tasklist /fi "PID eq N" identifies the image.', xp: 20,
      },
      {
        id: 'sec-cmd-windows-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'How does PowerShell differ most from CMD?',
        options: [
          { id: 'a', text: 'It pipes rich objects, not just text' },
          { id: 'b', text: 'It has no variables' },
          { id: 'c', text: 'It cannot run any command' },
          { id: 'd', text: 'It only works without an OS' },
        ],
        answer: 'a', hint: 'Object pipeline.', explanation: 'PowerShell passes .NET objects between commands, enabling structured filtering like Get-Process | Where-Object.', xp: 20,
      },
    ),
  },
  // ================================================================= Stage 6
  {
    id: 'sec-hashing',
    stage: 6,
    number: 1,
    title: 'Hashing Fundamentals',
    minutes: 9,
    objectives: [
      'Hash files with hashlib (SHA-256 / SHA-512)',
      'Distinguish hashing from encryption',
      'Use hashes for integrity verification',
      'Explain why passwords need dedicated password hashing',
    ],
    content: [
      { t: 'p', text: 'A hash is a fixed-size fingerprint of data. hash_int of "hello" is always the same, differs wildly at any change, and cannot be reversed to recover the input. hashlib provides SHA-256, SHA-512 and friends.' },
      { t: 'code', code: 'import hashlib\n\nprint(hashlib.sha256(b"hello").hexdigest())\n# 2cf24dba5fb0a3... (64 hex chars)', output: '' },
      { t: 'list', items: ['Deterministic: same input → same hash', 'One-way: practical to compute, infeasible to reverse', 'Avalanche: changing one byte changes the whole hash', 'Integrity: compare a stored hash (baseline) against a recomputed hash'] },
      { t: 'p', text: 'Hashing ≠ encryption. Encryption is two-way (encrypt/decrypt with a key); hashing is one-way and has no key. Hashing hides nothing that you can “unlock”.' },
      { t: 'p', text: 'Passwords: fast generic hashes (SHA-256) are weak for passwords because attackers can try billions per second. Dedicated password hashes (bcrypt, argon2) are slow and salted — never roll your own scheme.' },
      { t: 'note', title: 'Where this is used', text: 'File Integrity Checker project + File Integrity Lab: hash a file, store the baseline, rehash later, compare. Any mismatch = the file changed (or died mid-copy).' },
    ],
    syntax: [
      { name: 'Hash bytes', code: 'hashlib.sha256(data).hexdigest()', desc: 'Returns a 64-char hex digest.' },
      { name: 'Hash a file in chunks', code: 'hashlib.sha256(f.read()).hexdigest()', desc: 'Read the file bytes and hash them.' },
    ],
    examples: [
      { code: 'import hashlib\nprint(hashlib.sha256(b"PythonNexus").hexdigest()[:16] + "...")', output: '93a8afd3c0a1fc78...' },
    ],
    commonMistakes: [
      { mistake: 'Storing passwords with plain SHA-256', fix: 'Use slow, salted, memory-hard functions (bcrypt/argon2). SHA-256 alone is too fast for passwords.' },
      { mistake: 'Hashing a string instead of bytes', fix: 'hashlib needs bytes: use b"..." or .encode().' },
    ],
    exercises: exercises(
      {
        id: 'sec-hashing-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'If you change a single byte of a file, what happens to its SHA-256 hash?',
        options: [
          { id: 'a', text: 'It changes completely (avalanche effect)' },
          { id: 'b', text: 'It stays exactly the same' },
          { id: 'c', text: 'It changes by one character' },
          { id: 'd', text: 'The file can no longer be read' },
        ],
        answer: 'a', hint: 'Avalanche.', explanation: 'Hashes are designed so any input change produces a completely different digest.', xp: 15,
      },
      {
        id: 'sec-hashing-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'Which statement correctly distinguishes hashing from encryption?',
        options: [
          { id: 'a', text: 'Encryption is reversible with a key; hashing is one-way' },
          { id: 'b', text: 'Hashing is reversible with a key; encryption is one-way' },
          { id: 'c', text: 'They are the same thing' },
          { id: 'd', text: 'Hashing stores plaintext passwords' },
        ],
        answer: 'a', hint: 'Encrypt/decrypt vs fingerprint.', explanation: 'Encryption is two-way (keyed). Hashing is a one-way fingerprint.', xp: 20,
      },
      {
        id: 'sec-hashing-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'The File Integrity Checker compares a baseline hash with a current hash to detect:',
        options: [
          { id: 'a', text: 'That a file changed or was altered' },
          { id: 'b', text: 'THE IP address of the writer' },
          { id: 'c', text: 'The file’s owner' },
          { id: 'd', text: 'Whether the disk is full' },
        ],
        answer: 'a', hint: 'Integrity = has not changed.', explanation: 'A digest mismatch means the content differs from the baseline — the signal integrity checking exists for.', xp: 20,
      },
      {
        id: 'sec-hashing-e4', type: 'fill_in', difficulty: 'medium',
        question: 'Hash the bytes "lab" with SHA-256 into a variable named digest using hashlib.',
        starter: 'import hashlib\ndigest = `______`("lab").hexdigest()',
        expected: 'import hashlib\ndigest = hashlib.sha256("lab".encode()).hexdigest()',
        hint: 'hashlib.sha256(...) needs bytes: use "lab".encode().',
        explanation: 'hashlib.sha256(b"...") hashes bytes; .hexdigest() returns the hex string.', xp: 25,
      },
    ),
  },
  {
    id: 'sec-crypto',
    stage: 6,
    number: 2,
    title: 'Cryptography Concepts',
    minutes: 8,
    objectives: [
      'Explain plaintext vs ciphertext and key-based encryption',
      'Contrast symmetric and asymmetric encryption',
      'Explain digital signatures and certificates',
      'Understand why you should use trusted libraries, never homemade crypto',
    ],
    content: [
      { t: 'p', text: 'Cryptography turns readable plaintext into unreadable ciphertext using a key. Encryption is two-way: the right key reverses it. Decryption without the key is the attacker’s (usually infeasible) problem.' },
      { t: 'p', text: 'Symmetric encryption uses ONE shared key for both directions (AES). Asymmetric (public-key) encryption uses a public/private key pair: encrypt with the public key, decrypt with the private key (RSA, ECC).' },
      { t: 'p', text: 'A digital signature is an asymmetric operation proving authenticity and non-repudiation: the sender signs a hash with their private key; anyone with the public key can verify. Certificates bind a public key to an identity and are how HTTPS authenticates servers.' },
      { t: 'note', title: 'Golden rule', text: 'Understand the concepts — never implement your own cipher. In real systems, use vetted libraries (cryptography, pycryptodome) and protocols (TLS). Homemade crypto is the #1 way to break security yourself.' },
    ],
    syntax: [
      { name: 'Symmetric', code: 'AES with one shared key', desc: 'Encrypt and decrypt with the same secret.' },
      { name: 'Asymmetric', code: 'RSA public/private pair', desc: 'Public encrypts, private decrypts (and vice versa for signatures).' },
    ],
    examples: [{ code: 'plaintext  --AES(key)-->  ciphertext  --AES(key)-->  plaintext\nplaintext  --signed(private)-->  signature  --verify(public)-->  authentic', output: '' }],
    commonMistakes: [
      { mistake: 'Building your own encryption "because the library is confusing"', fix: 'Use proven libraries and standard protocols; add defense in depth elsewhere.' },
    ],
    exercises: exercises(
      {
        id: 'sec-crypto-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Encryption that uses one secret key for both encrypting and decrypting is called:',
        options: [{ id: 'a', text: 'Symmetric' }, { id: 'b', text: 'Asymmetric' }, { id: 'c', text: 'Hashing' }, { id: 'd', text: 'Compression' }],
        answer: 'a', hint: 'Same key both ways.', explanation: 'Symmetric cryptography uses a single shared key (e.g., AES).', xp: 15,
      },
      {
        id: 'sec-crypto-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'In public-key encryption, what does the sender use to encrypt a message TO you?',
        options: [
          { id: 'a', text: 'Your public key' },
          { id: 'b', text: 'Your private key' },
          { id: 'c', text: 'A random MAC address' },
          { id: 'd', text: 'The plaintext hash' },
        ],
        answer: 'a', hint: 'Public keys are for anyone; private keys stay secret.', explanation: 'Encrypt with the recipient’s public key; only their private key can decrypt.', xp: 20,
      },
      {
        id: 'sec-crypto-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'Why should you never implement your own encryption algorithm?',
        options: [
          { id: 'a', text: 'Custom crypto almost always has flaws; proven libraries are reviewed and tested' },
          { id: 'b', text: 'It is illegal to use ciphers' },
          { id: 'c', text: 'The CPU cannot handle it' },
          { id: 'd', text: 'You have to, teams do this all the time' },
        ],
        answer: 'a', hint: 'Security comes from review, not obscurity.', explanation: 'Homegrown crypto lacks years of testing and almost always fails. Use vetted libraries and protocols.', xp: 20,
      },
    ),
  },
  {
    id: 'sec-eth-theory',
    stage: 6,
    number: 3,
    title: 'Ethical Hacking Theory',
    minutes: 8,
    objectives: [
      'Explain authorization, scope and rules of engagement',
      'Distinguish vulnerability from exploit',
      'Describe threat modeling, risk and mitigation',
      'Practice only with explicit permission',
    ],
    content: [
      { t: 'p', text: 'Ethical hacking is security testing WITH permission. Unauthorized access is simply crime no matter your intent. The three anchors are: authorization (written permission), scope (exactly which systems and tests), and rules of engagement (when, how, and how far).' },
      { t: 'p', text: 'A vulnerability is a weakness (a bug, a misconfiguration). An exploit is the code that takes advantage of it. Vulnerability → risk = the harm IF an attacker uses it; mitigation reduces the risk.' },
      { t: 'list', items: ['Attack surface: everything an attacker can touch (open ports, web pages, APIs, users)', 'Threat model: who might attack, how, and what they want', 'Responsible disclosure: report findings to the owner privately, give them time to fix', 'Security testing lifecycle: scope → recon → test → report → remediate → retest'] },
      { t: 'note', title: 'Hard rule', text: 'This academy teaches concepts on your own machine, synthetic data, and intentionally vulnerable local training apps. If a scenario names another person’s system, that is an example to describe — never a target.' },
    ],
    syntax: [{ name: 'Scope line', code: 'Scope: only 192.168.1.0/24 on this lab · No social engineering · Read-only', desc: 'A correct scope is written, specific and limited.' }],
    examples: [{ code: 'vulnerability: password stored in plaintext\nrisk: account takeover if the DB leaks\nmitigation: salted password hashing (bcrypt/argon2)', output: '' }],
    commonMistakes: [
      { mistake: 'Testing a network without written permission', fix: 'No permission = not security testing, and it is illegal. Stop at your own lab or an authorized scope.' },
    ],
    exercises: exercises(
      {
        id: 'sec-eth-theory-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'The single most important line between ethical testing and crime is:',
        options: [
          { id: 'a', text: 'Explicit written authorization from the owner' },
          { id: 'b', text: 'Using famous tools' },
          { id: 'c', text: 'Wearing a hoodie' },
          { id: 'd', text: 'Testing at night' },
        ],
        answer: 'a', hint: 'Permission is everything.', explanation: 'Authorization defines ethical testing. Without it, the same actions are unauthorized access.', xp: 15,
      },
      {
        id: 'sec-eth-theory-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'What is the difference between a vulnerability and an exploit?',
        options: [
          { id: 'a', text: 'A vulnerability is a weakness; an exploit is code that uses it' },
          { id: 'b', text: 'They are synonyms' },
          { id: 'c', text: 'An exploit is a report about a weakness' },
          { id: 'd', text: 'A vulnerability is code and an exploit is a weakness' },
        ],
        answer: 'a', hint: 'Weakness vs weapon.', explanation: 'The vulnerability is the flaw; the exploit is the attack code that exploits it.', xp: 20,
      },
      {
        id: 'sec-eth-theory-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'You find a serious flaw in a service you are allowed to test. Best practice is:',
        options: [
          { id: 'a', text: 'Privately report it (responsible disclosure) and give the owner time to fix it' },
          { id: 'b', text: 'Publish it instantly with a demo video' },
          { id: 'c', text: 'Keep it secret forever and charge for silence' },
          { id: 'd', text: 'Exploit it to prove it works' },
        ],
        answer: 'a', hint: 'Disclosure should protect users, not harm them.', explanation: 'Responsible disclosure: tell the owner first, coordinate a fix, then publish if needed.', xp: 25,
      },
    ),
  },
  // ================================================================= Stage 7
  {
    id: 'sec-tools-diagnostics',
    stage: 7,
    number: 1,
    title: 'Defensive Network Diagnostics',
    minutes: 8,
    objectives: [
      'Use ping, ip/ipconfig, ss/netstat, traceroute/tracert, nslookup, curl',
      'Interpret diagnostic output on your own machine',
      'Understand why defenders use each tool',
    ],
    content: [
      { t: 'p', text: 'Defenders do not scan strangers — they inspect their OWN network. Diagnosing reachability, listening services and names is day-to-day work.' },
      { t: 'list', items: ['ping — is the host reachable and how fast (ICMP)', 'ip addr / ipconfig — what are my own addresses', 'ss -tln / netstat -ano — what ports am I listening on', 'traceroute / tracert — what path do packets take', 'nslookup / dig — DNS resolution and records', 'curl -I — response headers of a local service'] },
      { t: 'code', code: 'ping -c 4 localhost         # reachable? latency?\nss -tln                     # listening services\ncurl -I http://localhost:8000 # headers of a local app', output: '' },
      { t: 'note', title: 'Boundary', text: 'Every example here uses localhost or your own LAN. Pinging or probing other people’s infrastructure without permission is not “practice”.' },
    ],
    syntax: [
      { name: 'Listening ports', code: 'ss -tln (Linux) · netstat -ano (Windows)', desc: 'Everything listening on your machine.' },
      { name: 'Own addresses', code: 'ip addr (Linux) · ipconfig (Windows)', desc: 'All local IP addresses.' },
    ],
    examples: [{ code: 'ss -tln', output: 'LISTEN 0 128 0.0.0.0:22  0.0.0.0:*' }],
    commonMistakes: [
      { mistake: 'Scanning neighbours while "learning"', fix: 'Practice exclusively on localhost and your own lab.' },
    ],
    exercises: exercises(
      {
        id: 'sec-tools-diagnostics-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which command shows all listening ports on Linux?',
        options: [{ id: 'a', text: 'ss -tln' }, { id: 'b', text: 'whoami' }, { id: 'c', text: 'du -sh' }, { id: 'd', text: 'history' }],
        answer: 'a', hint: 'Socket statistics, listening, tcp.', explanation: 'ss -tln lists TCP listeners; netstat -ano is the Windows equivalent.', xp: 15,
      },
      {
        id: 'sec-tools-diagnostics-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'As a defender, why do you list your listening ports?',
        options: [
          { id: 'a', text: 'To find services exposed unintentionally' },
          { id: 'b', text: 'To slow the network' },
          { id: 'c', text: 'To count users' },
          { id: 'd', text: 'To encrypt files' },
        ],
        answer: 'a', hint: 'Attack surface.', explanation: 'Every listener is attack surface; knowing them is the first step to closing unneeded ones.', xp: 20,
      },
      {
        id: 'sec-tools-diagnostics-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'ping tells you a host answers. What does a missing reply NOT prove?',
        options: [
          { id: 'a', text: 'The service is secure' },
          { id: 'b', text: 'The host is definitely down' },
          { id: 'c', text: 'The route is one hop' },
          { id: 'd', text: 'Nothing useful' },
        ],
        answer: 'a', hint: 'Many firewalls drop ICMP.', explanation: 'Firewalls often ignore pings, so no reply ≠ insecure/present. Ping checks reachability, not security.', xp: 20,
      },
    ),
  },
  {
    id: 'sec-tools-nmap',
    stage: 7,
    number: 2,
    title: 'Nmap Fundamentals (Your Lab Only)',
    minutes: 8,
    objectives: [
      'Explain what Nmap does and what port scanning reveals',
      'Interpret a scan result table',
      'Explain TCP connect vs UDP scanning at a high level',
      'Understand why authorization matters absolutely',
    ],
    content: [
      { t: 'p', text: 'Nmap is a network scanner: it sends probes and reports which hosts are up and which ports are open. It answers “what is exposed on MY machines?” — a defensive question when pointed at your own lab.' },
      { t: 'code', code: 'nmap -sT 127.0.0.1        # TCP connect scan of localhost\nnmap -p 1-1000 127.0.0.1 # scan only the first thousand ports', output: 'PORT     STATE SERVICE\n22/tcp   open  ssh\n8000/tcp open  http-alt' },
      { t: 'p', text: 'Open ports map to services (service discovery): 22 ssh, 80/443 http/https, 3306 mysql. An unexpected open port is a lead. UDP scanning is slower and less reliable than TCP.' },
      { t: 'p', text: 'Interpreting results: open (something listens), filtered (a firewall drops probes), closed (nothing there). A "filtered" fleet is normal behind a firewall — it is not a vulnerability.' },
      { t: 'note', title: 'Authorization is the whole law', text: 'Scan only 127.0.0.1 and lab machines YOU control. This academy does not scan arbitrary public IPs — Nmap against other people’s infrastructure is illegal.' },
    ],
    syntax: [
      { name: 'Scan localhost', code: 'nmap 127.0.0.1', desc: 'Safe, always-local practice target.' },
      { name: 'Port range', code: 'nmap -p 1-1024 127.0.0.1', desc: 'Limit the scan.' },
    ],
    examples: [{ code: 'nmap -T4 127.0.0.1', output: 'PORT     STATE SERVICE\n22/tcp   open  ssh\n8000/tcp open  http-alt' }],
    commonMistakes: [
      { mistake: 'Scanning the subnet of your café', fix: 'Scan is only legal with permission. Practice on localhost and your own lab VMs.' },
    ],
    exercises: exercises(
      {
        id: 'sec-tools-nmap-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'What does port scanning reveal about a machine?',
        options: [
          { id: 'a', text: 'Which ports are open and reachable (what is listening)' },
          { id: 'b', text: 'The owner’s identity' },
          { id: 'c', text: 'Every user’s password' },
          { id: 'd', text: 'The hard disk capacity' },
        ],
        answer: 'a', hint: 'Service discovery.', explanation: 'A scan reports open/closed/filtered ports, revealing exposed services.', xp: 15,
      },
      {
        id: 'sec-tools-nmap-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'A scan result shows all ports "filtered". Most likely:',
        options: [
          { id: 'a', text: 'A firewall is dropping the probes' },
          { id: 'b', text: 'The host is storing passwords' },
          { id: 'c', text: 'Nmap is broken' },
          { id: 'd', text: 'The IP is public' },
        ],
        answer: 'a', hint: 'Filtered = no reply, usually by policy.', explanation: '"filtered" typically means packets are dropped by a firewall — common and not, by itself, suspicious.', xp: 20,
      },
      {
        id: 'sec-tools-nmap-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'Port 8000 is open on a machine you administer. What does the report alone tell you?',
        options: [
          { id: 'a', text: 'Something listens there — identify it (ss/netstat) before judging' },
          { id: 'b', text: 'The machine is hacked' },
          { id: 'c', text: 'UDP is enabled' },
          { id: 'd', text: 'Nothing to act on' },
        ],
        answer: 'a', hint: 'Open port = question, not verdict.', explanation: 'An open port is a starting point: identify the service and whether it should be exposed.', xp: 25,
      },
    ),
  },
  {
    id: 'sec-tools-wireshark',
    stage: 7,
    number: 3,
    title: 'Wireshark & Packet Analysis Concepts',
    minutes: 8,
    objectives: [
      'Explain packets, frames and capture basics',
      'Read the packet list/detail layers (Ethernet, IP, TCP/UDP)',
      'Recognize DNS, HTTP and TLS flows in sample traffic',
      'Analyze only captured/sample traffic you own',
    ],
    content: [
      { t: 'p', text: 'A packet is a unit of data on the wire. Wireshark captures and dissects them into layers: the frame (Ethernet + MACs), the IP layer (src/dst addresses), the transport layer (TCP/UDP + ports), and the application layer (DNS, HTTP, TLS).' },
      { t: 'p', text: 'Reading a capture: the packet list shows time, source, destination, protocol and info. Click one and the details pane decomposes it layer by layer — e.g. an HTTP GET shows the request line and headers.' },
      { t: 'list', items: ['Ethernet frame: MAC addresses + protocol type', 'IP: source/destination addresses, TTL', 'TCP: ports, sequence numbers, flags (SYN/ACK/FIN)', 'DNS: the query/response name and answers', 'TLS: ClientHello, certificates, encrypted application data', 'HTTP: method, path, status, headers'] },
      { t: 'note', title: 'Only your traffic', text: 'Analyze traffic you generate yourself (open a page, run curl) or provided sample captures. Intercepting other people’s communications is illegal everywhere in this curriculum.' },
    ],
    syntax: [
      { name: 'Filter', code: 'tcp.port == 443 · dns.qry.name contains "example"', desc: 'Wireshark display filters narrow the list.' },
    ],
    examples: [{ code: 'DNS query: example.com → answer 93.184.216.34\nHTTP GET /login → 302 → Set-Cookie: session=…\nTLS ClientHello → ServerHello → encrypted', output: '' }],
    commonMistakes: [
      { mistake: 'Capturing on a shared network hoping to see "interesting" traffic', fix: 'Capture your own loopback/session traffic or provided samples only.' },
    ],
    exercises: exercises(
      {
        id: 'sec-tools-wireshark-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Which information is visible in the Ethernet (frame) layer?',
        options: [
          { id: 'a', text: 'Source and destination MAC addresses' },
          { id: 'b', text: 'The web page contents' },
          { id: 'c', text: 'Passwords in plaintext' },
          { id: 'd', text: 'HTTP response bodies' },
        ],
        answer: 'a', hint: 'Hardware addressing.', explanation: 'The frame header carries MAC addresses — the local hop addressing for the packet.', xp: 15,
      },
      {
        id: 'sec-tools-wireshark-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'In a TLS packet capture, the application data (the actual content) is:',
        options: [
          { id: 'a', text: 'Encrypted — you see the handshake but not the plaintext content' },
          { id: 'b', text: 'Always readable' },
          { id: 'c', text: 'Included in the MAC address' },
          { id: 'd', text: 'Never sent' },
        ],
        answer: 'a', hint: 'That is what TLS is for.', explanation: 'TLS encrypts application data; captures show the handshake and ciphertext unless keys are supplied.', xp: 20,
      },
      {
        id: 'sec-tools-wireshark-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'A display filter like tcp.port == 443 does what?',
        options: [
          { id: 'a', text: 'Shows only packets to/from TCP port 443' },
          { id: 'b', text: 'Deletes other packets from the disk' },
          { id: 'c', text: 'Encrypts the capture' },
          { id: 'd', text: 'Reboots the NIC' },
        ],
        answer: 'a', hint: 'Filtering, not deleting.', explanation: 'Display filters just control what is shown; the capture itself is unchanged.', xp: 20,
      },
    ),
  },
  // ================================================================= Stage 9
  {
    id: 'sec-web-http-auth',
    stage: 9,
    number: 1,
    title: 'Web Security: Requests, Cookies & Auth',
    minutes: 9,
    objectives: [
      'Trace a request through authentication and authorization',
      'Explain sessions, cookies and why flags matter',
      'Understand input validation and secure password storage',
      'Audit a local app for the classic mistakes',
    ],
    content: [
      { t: 'p', text: 'Web security begins with the request lifecycle. A login form sends credentials; the server verifies against a store, creates a session, and sets a session cookie. Every later request carries that cookie; the server checks it before acting.' },
      { t: 'list', items: ['Authentication = who you are; Authorization = what you may do', 'Sessions transport state via cookies — stealable via XSS if not HttpOnly', 'Input validation = refuse bad/unexpected input at the edge (Do not trust users)', 'Secure password storage = salted, slow password hashing (never plaintext, never fast SHA)', 'HTTPS everywhere, HSTS to prevent downgrade'] },
      { t: 'code', code: 'POST /login  →  verify password (salted hash)\n→ Set-Cookie: session=<random>; HttpOnly; Secure; SameSite=Lax\nGET /admin  →  check session AND role\n           403 if the user is not an admin', output: '' },
      { t: 'note', title: 'Common auth mistakes', text: 'Trusting client input for authorization (role=admin in a form), infinite login attempts, session IDs in URLs, and missing cookie flags. The labs let you spot all of these safely.' },
    ],
    syntax: [
      { name: 'Login flow', code: 'validate input → verify stored hash → create session → set cookie', desc: 'The happy path, done right.' },
    ],
    examples: [{ code: 'user_input escapes validation\n→ injection into a query or XSS into the page\n=> validate, escape, parameterize', output: '' }],
    commonMistakes: [
      { mistake: 'Storing passwords in plaintext (even in a "private" DB)', fix: 'Store salted password hashes (bcrypt/argon2). A breach then leaks hashes, not passwords.' },
    ],
    exercises: exercises(
      {
        id: 'sec-web-http-auth-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Authentication answers which question?',
        options: [
          { id: 'a', text: 'Who are you?' },
          { id: 'b', text: 'What are you allowed to do?' },
          { id: 'c', text: 'How many requests happened?' },
          { id: 'd', text: 'Which OS is running?' },
        ],
        answer: 'a', hint: 'Identity first, then permissions.', explanation: 'Authentication proves identity; authorization decides what that identity may do.', xp: 15,
      },
      {
        id: 'sec-web-http-auth-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'A session cookie missing the HttpOnly flag is risky because:',
        options: [
          { id: 'a', text: 'JavaScript can read it, so XSS could steal the session' },
          { id: 'b', text: 'It expires too fast' },
          { id: 'c', text: 'It cannot be sent over HTTPS' },
          { id: 'd', text: 'It is too long' },
        ],
        answer: 'a', hint: 'document.cookie.', explanation: 'Without HttpOnly, script can read the session token via document.cookie, enabling session theft after XSS.', xp: 20,
      },
      {
        id: 'sec-web-http-auth-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'The app should store passwords as:',
        options: [
          { id: 'a', text: 'Salted hashes from a slow password-hashing function' },
          { id: 'b', text: 'Plaintext in the database' },
          { id: 'c', text: 'Base64 of the plaintext' },
          { id: 'd', text: 'Fast SHA-256 with no salt' },
        ],
        answer: 'a', hint: 'Slow + salted + one-way.', explanation: 'bcrypt/argon2 (slow, salted, memory-hard) resist offline brute force. Base64 is not encryption.', xp: 20,
      },
    ),
  },
  {
    id: 'sec-web-owasp',
    stage: 9,
    number: 2,
    title: 'OWASP-Style Web Vulnerabilities',
    minutes: 9,
    objectives: [
      'Recognize injection, broken access control and auth failures',
      'Recognize misconfiguration, crypto failures, vulnerable components',
      'Explain insecure design and logging/monitoring failures',
      'Practice only inside intentionally vulnerable local labs',
    ],
    content: [
      { t: 'p', text: 'The OWASP Top 10 names the most critical web risks. You do not need to memorize scores — you need to recognize the pattern class and where to look in code.' },
      { t: 'list', items: ['Injection (SQL, command): untrusted input executed as code — parameterize queries / validate input', 'Broken access control: trusting client hints for permissions → enforce on the server', 'Authentication failures: weak session, brute-forceable logins, missing flags', 'Security misconfiguration: defaults, debug mode on, verbose errors, missing headers', 'Cryptographic failures: data protected with weak or no encryption in transit/at rest', 'Vulnerable components: outdated libraries with known CVEs — patch and track', 'Insecure design: the architecture itself makes misuse likely', 'Logging/monitoring failures: no logs or nobody watches them → incidents go unseen'] },
      { t: 'code', code: `# risky
query = "SELECT * FROM users WHERE name = '" + name + "'"

# safer
cursor.execute("SELECT * FROM users WHERE name = ?", (name,))`, output: '' },
      { t: 'note', title: 'Practice boundary', text: 'These patterns are taught on synthetic code and intentionally vulnerable LOCAL training apps. They are descriptions of defense, not targeting instructions.' },
    ],
    syntax: [
      { name: 'Parameterized query', code: 'cursor.execute(sql, (params,))', desc: 'Never concatenate user input into SQL strings.' },
    ],
    examples: [{ code: "name = \"'; DROP TABLE students; --\"\n# without parameterization this is executed as SQL!", output: '' }],
    commonMistakes: [
      { mistake: 'Fixing only the last thing on a checklist', fix: 'Treat each class as a discipline: validate input, enforce authorization server-side, patch components, log and monitor.' },
    ],
    exercises: exercises(
      {
        id: 'sec-web-owasp-e1', type: 'multiple_choice', difficulty: 'easy',
        question: 'Building a SQL query by pasting user input into a string is a classic example of:',
        options: [
          { id: 'a', text: 'Injection' },
          { id: 'b', text: 'Logging failure' },
          { id: 'c', text: 'Certificate pinning' },
          { id: 'd', text: 'Rate limiting' },
        ],
        answer: 'a', hint: 'Untrusted data executed as code.', explanation: 'String-concatenated SQL lets input change the query’s meaning — SQL injection. Parameterized queries fix it.', xp: 15,
      },
      {
        id: 'sec-web-owasp-e2', type: 'multiple_choice', difficulty: 'medium',
        question: 'An app trusts a "role=admin" value coming from the browser instead of the server session. That is:',
        options: [
          { id: 'a', text: 'Broken access control' },
          { id: 'b', text: 'A healthy design' },
          { id: 'c', text: 'Cryptographic failure' },
          { id: 'd', text: 'Secure input handling' },
        ],
        answer: 'a', hint: 'Client-driven permissions.', explanation: 'Authorization decided by client data is broken access control; it must be enforced server-side.', xp: 20,
      },
      {
        id: 'sec-web-owasp-e3', type: 'multiple_choice', difficulty: 'medium',
        question: 'Why do logging and monitoring failures belong in the Top 10?',
        options: [
          { id: 'a', text: 'Incidents cannot be detected or investigated without good logs' },
          { id: 'b', text: 'Logs make passwords weaker' },
          { id: 'c', text: 'Monitoring slows websites' },
          { id: 'd', text: 'Logs should never exist' },
        ],
        answer: 'a', hint: 'Visibility.', explanation: 'If you do not log and watch, attacks run silently — no detection, no response, no forensic evidence.', xp: 20,
      },
    ),
  },
]

export const SEC_LESSONS = secLessons

export function secLessonById(id) {
  return SEC_LESSONS.find((l) => l.id === id) || null
}

export function secLessonsByStage(stage) {
  return SEC_LESSONS.filter((l) => l.stage === stage)
}

export default {
  SEC_LESSONS,
  secLessonById,
  secLessonsByStage,
}