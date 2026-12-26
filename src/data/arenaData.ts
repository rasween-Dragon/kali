export interface HashcatMode {
  code: string;
  name: string;
  speedLabel: string;
  speedHps: number;
  strengthNote: string;
}

export interface HashcatSample {
  id: string;
  label: string;
  modeCode: string;
  hash: string;
  attackHint: 'dict' | 'mask' | 'rule' | 'strong';
  plaintext: string | null;
  maskExample: string;
  explanation: string;
}

export interface HydraTarget {
  id: string;
  ip: string;
  host: string;
  service: 'ssh' | 'ftp' | 'http-post-form' | 'smb' | 'rdp';
  port: number;
  validUser: string;
  validPass: string;
  note: string;
  remediation: string;
}

export interface ArenaQuestion {
  id: string;
  prompt: string;
  answer: string; // compared case-insensitively trimmed
  placeholder: string;
  hint: string;
  points: number;
  noAnswerNeeded?: boolean;
}

export interface ArenaTask {
  id: string;
  number: number;
  title: string;
  content: string[];
  codeExample?: string;
  questions: ArenaQuestion[];
}

export interface ArenaRoom {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: 'Fundamentals' | 'Network' | 'Passwords' | 'Web' | 'Full Lab';
  estMinutes: number;
  targetIp: string;
  targetOs: string;
  xpReward: number;
  tags: string[];
  embeddedSim?: 'firewall' | 'routing' | 'handshake' | 'lan' | 'tap' | 'soc';
  initialPrompt: string;
  commandResponses: Record<string, string[]>;
  tasks: ArenaTask[];
}

export interface ArenaBadge {
  id: string;
  title: string;
  description: string;
  requirement: string;
}

export const HASHCAT_MODES: HashcatMode[] = [
  {
    code: '0',
    name: 'MD5',
    speedLabel: '42.8 GH/s (sim GPU)',
    speedHps: 42800000000,
    strengthNote: 'Obsolete fast hash. Vulnerable to rapid dictionary and mask guessing without salt.',
  },
  {
    code: '100',
    name: 'SHA-1',
    speedLabel: '16.4 GH/s (sim GPU)',
    speedHps: 16400000000,
    strengthNote: 'Deprecated for passwords and signatures. Too fast on modern GPUs.',
  },
  {
    code: '1400',
    name: 'SHA-256',
    speedLabel: '6.9 GH/s (sim GPU)',
    speedHps: 6900000000,
    strengthNote: 'Great for file checksums, unsafe for unsalted password storage.',
  },
  {
    code: '1000',
    name: 'NTLM',
    speedLabel: '84.1 GH/s (sim GPU)',
    speedHps: 84100000000,
    strengthNote: 'Legacy Windows hash format with no salt; requires long complex passwords.',
  },
  {
    code: '3200',
    name: 'bcrypt $2b$',
    speedLabel: '9.4 kH/s (sim GPU)',
    speedHps: 9400,
    strengthNote: 'Slow, salted password hashing algorithm. Millions of times harder to brute-force than MD5.',
  },
];

export const HASHCAT_WORDLISTS: Record<string, string[]> = {
  'rockyou-mini.txt': [
    '123456',
    'password',
    '12345678',
    'qwerty',
    'letmein',
    'welcome',
    'admin123',
    'dragon',
    'football',
    'sunshine',
    'shadow',
    'master',
    'monkey',
    'kali2026',
    'passw0rd',
    'summer2026!',
    'iloveyou',
    'trustno1',
  ],
  'lab-common.txt': [
    'student',
    'labpass',
    'sandbox',
    'winter25',
    'coffee12',
    'bluewave',
    'access99',
    'server01',
    'p@ssw0rd',
    'cyber101',
  ],
  'mutated-rules.txt': [
    'Password1!',
    'Summer2026!',
    'W3lc0me!',
    'Dr@gon99',
    'K4liL4b!',
    'Qwerty2026',
    'Adm1n!23',
  ],
};

export const HASHCAT_SAMPLES: HashcatSample[] = [
  {
    id: 'hc-md5-dict',
    label: 'lab_intern (MD5 — Dictionary)',
    modeCode: '0',
    hash: '5f4dcc3b5aa765d61d8327deb882cf99',
    attackHint: 'dict',
    plaintext: 'password',
    maskExample: '?l?l?l?l?l?l?l?l',
    explanation: 'Found immediately in rockyou-mini.txt using attack mode -a 0 (Dictionary).',
  },
  {
    id: 'hc-md5-pin',
    label: 'door_pin (MD5 — 4-Digit Brute-Force)',
    modeCode: '0',
    hash: '81dc9bdb52d04dc20036dbd8313ed055',
    attackHint: 'mask',
    plaintext: '1234',
    maskExample: '?d?d?d?d',
    explanation: 'Short numeric PINs have only 10,000 combinations (0000-9999) and fall in milliseconds with mask ?d?d?d?d.',
  },
  {
    id: 'hc-sha1-dict',
    label: 'dev_staging (SHA-1 — Dictionary)',
    modeCode: '100',
    hash: '5baa61e4c9b93f3f0682250b6cf8331b7ee68fd8',
    attackHint: 'dict',
    plaintext: 'password',
    maskExample: '?l?l?l?l?l?l?l?l',
    explanation: 'Switching from MD5 to unsalted SHA-1 does not stop dictionary attacks.',
  },
  {
    id: 'hc-sha256-rule',
    label: 'portal_user (SHA-256 — Rule Mutation)',
    modeCode: '1400',
    hash: '9e9b664f9c7f99e80f124455e127d9b0094d587f0793b219937e72f3465a7b84',
    attackHint: 'rule',
    plaintext: 'summer2026!',
    maskExample: '?l?l?l?l?l?l?d?d?d?d?s',
    explanation: 'Word + year + symbol is caught easily by rule-based mutations (best64.rule).',
  },
  {
    id: 'hc-ntlm-dict',
    label: 'win_student (NTLM — Dictionary)',
    modeCode: '1000',
    hash: 'a4f49c406510bdcab6824ee7c30fd852',
    attackHint: 'dict',
    plaintext: 'P@ssword',
    maskExample: '?u?s?l?l?l?l?l?l',
    explanation: 'Simple leetspeak substitutions remain predictable on legacy unsalted NTLM hashes.',
  },
  {
    id: 'hc-bcrypt-strong',
    label: 'vault_admin (bcrypt — Strong Defense)',
    modeCode: '3200',
    hash: '$2b$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW',
    attackHint: 'strong',
    plaintext: null,
    maskExample: '?a?a?a?a?a?a?a?a?a?a?a?a',
    explanation: 'Unique salt + high bcrypt work factor + random passphrase stops both dictionary and brute-force attacks.',
  },
];

export const HYDRA_TARGETS: HydraTarget[] = [
  {
    id: 'ht-ssh',
    ip: '10.10.24.12',
    host: 'web-sandbox.local',
    service: 'ssh',
    port: 22,
    validUser: 'student',
    validPass: 'cyber101',
    note: 'Simulated SSH service allowing password authentication without lockout when defense mode is off.',
    remediation: 'Disable SSH password auth in favor of Ed25519 keys and enable Fail2Ban rate limiting.',
  },
  {
    id: 'ht-ftp',
    ip: '10.10.24.25',
    host: 'files-nas.local',
    service: 'ftp',
    port: 21,
    validUser: 'ftpuser',
    validPass: 'welcome',
    note: 'Legacy plaintext FTP endpoint with a weak dictionary password.',
    remediation: 'Replace FTP with SFTP over SSH and enforce strong unique credentials.',
  },
  {
    id: 'ht-http',
    ip: '10.10.24.12',
    host: 'web-sandbox.local',
    service: 'http-post-form',
    port: 80,
    validUser: 'admin',
    validPass: 'admin123',
    note: 'Simulated training login form lacking CAPTCHA, MFA, or lockout protections.',
    remediation: 'Implement account throttling, MFA, generic error responses, and HTTPS.',
  },
  {
    id: 'ht-smb',
    ip: '10.10.24.25',
    host: 'files-nas.local',
    service: 'smb',
    port: 445,
    validUser: 'backup',
    validPass: 'server01',
    note: 'Internal file-share simulation using a predictable operational password.',
    remediation: 'Restrict SMB to internal VLANs, enable SMB signing, and rotate service account secrets.',
  },
  {
    id: 'ht-rdp',
    ip: '10.10.24.48',
    host: 'workstation-04.local',
    service: 'rdp',
    port: 3389,
    validUser: 'student',
    validPass: 'labpass',
    note: 'Simulated lab remote desktop endpoint for auditing lockout behavior.',
    remediation: 'Never expose RDP directly to the internet; place behind a VPN with MFA.',
  },
];

export const ARENA_BADGES: ArenaBadge[] = [
  { id: 'b-first-flag', title: 'First Flag', description: 'Capture your first simulated lab flag.', requirement: '1 question solved' },
  { id: 'b-hash-breaker', title: 'Hash Auditor', description: 'Crack a sample weak hash in CrackLab or Room 3.', requirement: 'Solve Hashcat room' },
  { id: 'b-room-master', title: 'Room Finisher', description: 'Complete any full LabArena room 100%.', requirement: '1 room completed' },
  { id: 'b-defender', title: 'Blue Team Mind', description: 'Reach 500 XP across rooms and labs.', requirement: '500 XP earned' },
];

export const ARENA_LEADERBOARD = [
  { rank: 1, handle: 'atlas_sec', rooms: 5, xp: 1420, country: 'Global' },
  { rank: 2, handle: 'packet_owl', rooms: 4, xp: 1180, country: 'Global' },
  { rank: 3, handle: 'blue_shield', rooms: 4, xp: 960, country: 'Global' },
  { rank: 4, handle: 'kali_learner', rooms: 2, xp: 540, country: 'Global' },
];

export const ARENA_PATHS = [
  {
    id: 'path-pre',
    title: 'Pre-Security Foundations',
    level: 'Beginner',
    summary: 'Master Linux shell navigation, IP subnets, and basic network discovery.',
    roomIds: ['room-linux', 'room-nmap'],
  },
  {
    id: 'path-cred',
    title: 'Password & Auth Auditing',
    level: 'Easy – Medium',
    summary: 'Practice offline dictionary/mask cracking with Hashcat and online service defense with Hydra.',
    roomIds: ['room-hashcat', 'room-hydra'],
  },
  {
    id: 'path-web',
    title: 'Web Misconfig & System Pwn',
    level: 'Medium',
    summary: 'Enumerate simulated web servers, headers, and misconfigurations from start to root flag.',
    roomIds: ['room-web'],
  },
];

export const ARENA_ROOMS: ArenaRoom[] = [
  {
    id: 'room-linux',
    slug: 'linux-fundamentals',
    title: 'Linux Fundamentals',
    subtitle: 'Navigate filesystems, search hidden logs, and capture your first lab flag safely.',
    difficulty: 'Easy',
    category: 'Fundamentals',
    estMinutes: 15,
    targetIp: '10.10.90.14',
    targetOs: 'Ubuntu 22.04 (Sim)',
    xpReward: 150,
    tags: ['Linux', 'CLI', 'Beginner'],
    initialPrompt: 'student@linux-box:~$',
    commandResponses: {
      help: [
        'Available AttackBox commands for this room:',
        '  whoami        - print current user',
        '  ls -la        - list visible and hidden files',
        '  cat welcome.txt',
        '  cat .secret_note',
        '  find / -name flag.txt',
        '  cat /var/lab/flag.txt',
      ],
      whoami: ['student'],
      'ls -la': [
        'total 16',
        'drwxr-x--- 2 student student 4096 Dec 25 03:30 .',
        '-rw-r--r-- 1 student student  112 Dec 25 03:20 welcome.txt',
        '-rw------- 1 student student   84 Dec 25 03:21 .secret_note',
      ],
      ls: ['welcome.txt'],
      'cat welcome.txt': [
        'Welcome to your first simulated Linux machine!',
        'Tip: Hidden files start with a dot (.). Try: ls -la',
      ],
      'cat .secret_note': [
        'Nice eye! Hidden files often hold configs or reminders.',
        'Next, search for flag.txt using: find / -name flag.txt',
      ],
      'find / -name flag.txt': ['/var/lab/flag.txt'],
      'cat /var/lab/flag.txt': ['LAB{linux_basics_mastered_01}'],
    },
    tasks: [
      {
        id: 't-linux-1',
        number: 1,
        title: 'Deploy & Check Identity',
        content: [
          'Click "Start Machine" on the right to boot the simulated Linux box.',
          'In the AttackBox terminal, run whoami to confirm which account you are logged into.',
        ],
        codeExample: 'whoami',
        questions: [
          {
            id: 'q-linux-1',
            prompt: 'What is the username returned by whoami?',
            answer: 'student',
            placeholder: 'username',
            hint: 'Run whoami in the simulated terminal.',
            points: 40,
          },
        ],
      },
      {
        id: 't-linux-2',
        number: 2,
        title: 'Reveal Hidden Files & Find the Flag',
        content: [
          'On Linux, filenames starting with a dot are hidden from plain ls. Use ls -la to inspect them.',
          'Then locate flag.txt with find and read its contents with cat.',
        ],
        codeExample: 'find / -name flag.txt',
        questions: [
          {
            id: 'q-linux-2',
            prompt: 'Where is flag.txt located?',
            answer: '/var/lab/flag.txt',
            placeholder: '/path/to/flag.txt',
            hint: 'Run find / -name flag.txt in the terminal.',
            points: 50,
          },
          {
            id: 'q-linux-3',
            prompt: 'Submit the flag inside flag.txt.',
            answer: 'LAB{linux_basics_mastered_01}',
            placeholder: 'LAB{...}',
            hint: 'Run cat /var/lab/flag.txt.',
            points: 60,
          },
        ],
      },
    ],
  },
  {
    id: 'room-nmap',
    slug: 'network-recon-nmap',
    title: 'Network Recon with Nmap',
    subtitle: 'Enumerate open ports, grab a service banner, and spot a risky legacy protocol.',
    difficulty: 'Easy',
    category: 'Network',
    estMinutes: 20,
    targetIp: '10.10.24.25',
    targetOs: 'Debian 12 (Sim)',
    xpReward: 200,
    tags: ['Nmap', 'Ports', 'Banner'],
    initialPrompt: 'kali@attackbox:~$',
    commandResponses: {
      help: [
        'Available AttackBox commands for this room:',
        '  nmap -sV 10.10.24.25',
        '  nc 10.10.24.25 9001',
        '  curl http://10.10.24.25:8080',
      ],
      'nmap -sV 10.10.24.25': [
        'Starting Nmap 7.94 (simulated)',
        'PORT     STATE SERVICE VERSION',
        '21/tcp   open  ftp     vsftpd 3.0.5',
        '22/tcp   open  ssh     OpenSSH 9.2p1',
        '8080/tcp open  http    LabInfo 1.2',
        '9001/tcp open  banner  CustomNotice (try nc 10.10.24.25 9001)',
      ],
      'nc 10.10.24.25 9001': [
        'Connected to 10.10.24.25 9001 (simulated banner)',
        'Notice: Always close forgotten debug listeners!',
        'Flag: LAB{open_port_banner_found}',
      ],
      'curl http://10.10.24.25:8080': [
        'HTTP/1.1 200 OK',
        'Server: LabInfo/1.2',
        'Body: Internal diagnostics page — auth required.',
      ],
    },
    tasks: [
      {
        id: 't-nmap-1',
        number: 1,
        title: 'Enumerate Services',
        content: [
          'Run a simulated Nmap version scan against the target IP to identify open TCP ports and banners.',
        ],
        codeExample: 'nmap -sV 10.10.24.25',
        questions: [
          {
            id: 'q-nmap-1',
            prompt: 'Which unencrypted legacy file-transfer port is open (number only)?',
            answer: '21',
            placeholder: 'port number',
            hint: 'FTP runs on port 21 by default.',
            points: 60,
          },
          {
            id: 'q-nmap-2',
            prompt: 'What version of OpenSSH is running?',
            answer: '9.2p1',
            placeholder: 'e.g. 8.9p1',
            hint: 'Read the VERSION column for port 22.',
            points: 60,
          },
        ],
      },
      {
        id: 't-nmap-2',
        number: 2,
        title: 'Grab the Debug Banner',
        content: [
          'Port 9001 exposes a custom notice banner. Connect with nc (netcat) in the AttackBox to read the flag.',
        ],
        codeExample: 'nc 10.10.24.25 9001',
        questions: [
          {
            id: 'q-nmap-3',
            prompt: 'Submit the flag returned by port 9001.',
            answer: 'LAB{open_port_banner_found}',
            placeholder: 'LAB{...}',
            hint: 'Run nc 10.10.24.25 9001.',
            points: 80,
          },
        ],
      },
    ],
  },
  {
    id: 'room-hashcat',
    slug: 'hashcat-password-lab',
    title: 'Hashcat & Password Auditing',
    subtitle: 'Identify hash formats, run dictionary & mask simulations, and learn why bcrypt resists.',
    difficulty: 'Easy',
    category: 'Passwords',
    estMinutes: 20,
    targetIp: '10.10.55.8',
    targetOs: 'Kali Offline Lab',
    xpReward: 220,
    tags: ['Hashcat', 'MD5', 'Masks'],
    initialPrompt: 'kali@crackbox:~$',
    commandResponses: {
      help: [
        'Available AttackBox commands for this room:',
        '  cat hash.txt',
        '  hashcat -m 0 -a 0 hash.txt rockyou-mini.txt',
        '  hashcat -m 0 -a 3 pin.hash ?d?d?d?d',
        '  cat proof.txt',
      ],
      'cat hash.txt': ['5f4dcc3b5aa765d61d8327deb882cf99  (32 hex chars = MD5)'],
      'hashcat -m 0 -a 0 hash.txt rockyou-mini.txt': [
        'hashcat (v6.2-sim) starting dictionary mode (-a 0)...',
        '5f4dcc3b5aa765d61d8327deb882cf99:password',
        'Status: Cracked (1/1) in 0.02s [SIMULATION]',
      ],
      'hashcat -m 0 -a 3 pin.hash ?d?d?d?d': [
        'hashcat (v6.2-sim) starting brute-force mask (?d?d?d?d)...',
        '81dc9bdb52d04dc20036dbd8313ed055:1234',
        'Status: Cracked (1/1) in 0.01s [SIMULATION]',
      ],
      'cat proof.txt': ['Flag unlocked: LAB{hashcat_modes_understood}'],
    },
    tasks: [
      {
        id: 't-hc-1',
        number: 1,
        title: 'Dictionary Attack (-a 0)',
        content: [
          'Inspect hash.txt and identify its Hashcat mode (-m 0 for MD5).',
          'You can practice visually inside the CrackLab app too!',
        ],
        codeExample: 'hashcat -m 0 -a 0 hash.txt rockyou-mini.txt',
        questions: [
          {
            id: 'q-hc-1',
            prompt: 'What is the Hashcat mode number for MD5?',
            answer: '0',
            placeholder: 'mode number',
            hint: 'Check the -m flag in the example command.',
            points: 50,
          },
          {
            id: 'q-hc-2',
            prompt: 'What plaintext matches 5f4dcc3b5aa765d61d8327deb882cf99?',
            answer: 'password',
            placeholder: 'cracked word',
            hint: 'Run the dictionary command or test inside CrackLab.',
            points: 70,
          },
        ],
      },
      {
        id: 't-hc-2',
        number: 2,
        title: 'Brute-Force Mask Attack (-a 3)',
        content: [
          'A 4-digit numeric PIN uses the mask ?d?d?d?d. Run the simulated mask attack, then read proof.txt.',
        ],
        codeExample: 'hashcat -m 0 -a 3 pin.hash ?d?d?d?d',
        questions: [
          {
            id: 'q-hc-3',
            prompt: 'What 4-digit PIN was recovered?',
            answer: '1234',
            placeholder: '4 digits',
            hint: 'Run the -a 3 mask command in the terminal.',
            points: 50,
          },
          {
            id: 'q-hc-4',
            prompt: 'Submit the flag inside proof.txt.',
            answer: 'LAB{hashcat_modes_understood}',
            placeholder: 'LAB{...}',
            hint: 'Run cat proof.txt.',
            points: 50,
          },
        ],
      },
    ],
  },
  {
    id: 'room-hydra',
    slug: 'hydra-service-auditing',
    title: 'Hydra Service Auditing',
    subtitle: 'Enumerate SSH, audit weak credentials safely, and capture user + root lab flags.',
    difficulty: 'Medium',
    category: 'Full Lab',
    estMinutes: 30,
    targetIp: '10.10.24.12',
    targetOs: 'Ubuntu 22.04 (Sim)',
    xpReward: 320,
    tags: ['Hydra', 'SSH', 'Privilege'],
    initialPrompt: 'kali@attackbox:~$',
    commandResponses: {
      help: [
        'Available AttackBox commands for this room:',
        '  nmap -p 22,80 10.10.24.12',
        '  hydra -l student -P lab-common.txt ssh://10.10.24.12',
        '  ssh student@10.10.24.12',
        '  cat user.txt',
        '  sudo -l',
        '  cat /root/root.txt',
      ],
      'nmap -p 22,80 10.10.24.12': [
        'PORT   STATE SERVICE',
        '22/tcp open  ssh     OpenSSH 8.9p1',
        '80/tcp open  http    Apache 2.4.52',
      ],
      'hydra -l student -P lab-common.txt ssh://10.10.24.12': [
        'Hydra v9.5 (simulated educational run)',
        '[22][ssh] host: 10.10.24.12   login: student   password: <cyber101>',
        '1 valid credential pair found! [SIMULATION]',
      ],
      'ssh student@10.10.24.12': [
        'Authenticated to simulated host web-sandbox.local as student!',
        'Tip: run `cat user.txt` and `sudo -l` to check permissions.',
      ],
      'cat user.txt': ['LAB{user_shell_via_weak_ssh}'],
      'sudo -l': [
        'User student may run the following simulated training check:',
        '  (root) NOPASSWD: /usr/local/bin/read_root_flag',
      ],
      'cat /root/root.txt': ['LAB{defense_enable_ssh_keys_and_fail2ban}'],
    },
    tasks: [
      {
        id: 't-hy-1',
        number: 1,
        title: 'Audit SSH Credentials with Hydra',
        content: [
          'Run the simulated Hydra check against 10.10.24.12 for user student using lab-common.txt.',
          'Also try toggling Fail2Ban Defense inside the CrackLab Hydra tab to see how defenders block this attack.',
        ],
        codeExample: 'hydra -l student -P lab-common.txt ssh://10.10.24.12',
        questions: [
          {
            id: 'q-hy-1',
            prompt: 'What valid password did Hydra discover for student?',
            answer: 'cyber101',
            placeholder: 'password',
            hint: 'Run the hydra command shown above.',
            points: 100,
          },
        ],
      },
      {
        id: 't-hy-2',
        number: 2,
        title: 'Capture User & Root Flags',
        content: [
          'Simulate logging in with ssh student@10.10.24.12, read user.txt, and inspect sudo -l to learn why least privilege matters.',
        ],
        codeExample: 'ssh student@10.10.24.12',
        questions: [
          {
            id: 'q-hy-2',
            prompt: 'Submit user.txt flag.',
            answer: 'LAB{user_shell_via_weak_ssh}',
            placeholder: 'LAB{...}',
            hint: 'Run cat user.txt.',
            points: 100,
          },
          {
            id: 'q-hy-3',
            prompt: 'Submit /root/root.txt flag.',
            answer: 'LAB{defense_enable_ssh_keys_and_fail2ban}',
            placeholder: 'LAB{...}',
            hint: 'Run cat /root/root.txt.',
            points: 120,
          },
        ],
      },
    ],
  },
  {
    id: 'room-web',
    slug: 'web-misconfig-lab',
    title: 'Web Misconfig & Headers Lab',
    subtitle: 'Check robots.txt, inspect missing security headers, and fix an exposed staging path.',
    difficulty: 'Medium',
    category: 'Web',
    estMinutes: 25,
    targetIp: '10.10.24.12',
    targetOs: 'Apache 2.4.52 (Sim)',
    xpReward: 280,
    tags: ['Web', 'HTTP', 'Headers'],
    initialPrompt: 'kali@attackbox:~$',
    commandResponses: {
      help: [
        'Available AttackBox commands for this room:',
        '  curl -I http://10.10.24.12/portal/login',
        '  curl http://10.10.24.12/robots.txt',
        '  curl http://10.10.24.12/staging-notes',
      ],
      'curl -I http://10.10.24.12/portal/login': [
        'HTTP/1.1 200 OK',
        'Server: Apache/2.4.52 (Ubuntu)',
        'Set-Cookie: lab_session=a89e4b1; Path=/',
        '(Notice: missing HttpOnly, Secure, and Strict-Transport-Security)',
      ],
      'curl http://10.10.24.12/robots.txt': [
        'User-agent: *',
        'Disallow: /staging-notes',
      ],
      'curl http://10.10.24.12/staging-notes': [
        'Reminder: Never rely on robots.txt to hide private endpoints!',
        'Flag: LAB{robots_txt_is_not_security}',
      ],
    },
    tasks: [
      {
        id: 't-web-1',
        number: 1,
        title: 'Inspect HTTP Security Headers',
        content: [
          'Use curl -I to inspect response headers on the simulated login portal and note which cookie protection flag is missing.',
        ],
        codeExample: 'curl -I http://10.10.24.12/portal/login',
        questions: [
          {
            id: 'q-web-1',
            prompt: 'Which cookie flag stops client-side JavaScript from reading session cookies?',
            answer: 'HttpOnly',
            placeholder: 'Cookie flag name',
            hint: 'It starts with Http...',
            points: 120,
          },
        ],
      },
      {
        id: 't-web-2',
        number: 2,
        title: 'Discover the Hidden Staging Path',
        content: [
          'Read robots.txt to see what path developers mistakenly tried to hide from search engines, then fetch it with curl.',
        ],
        codeExample: 'curl http://10.10.24.12/robots.txt',
        questions: [
          {
            id: 'q-web-2',
            prompt: 'Submit the flag discovered at /staging-notes.',
            answer: 'LAB{robots_txt_is_not_security}',
            placeholder: 'LAB{...}',
            hint: 'Run curl http://10.10.24.12/staging-notes.',
            points: 160,
          },
        ],
      },
    ],
  },
  {
    id: 'room-extending-net',
    slug: 'extending-your-network',
    title: 'Extending Your Network',
    subtitle: 'Configure custom Firewall/ACL rules to stop a simulated DoS flood and explore packet routing.',
    difficulty: 'Easy',
    category: 'Network',
    estMinutes: 20,
    targetIp: '10.10.24.12',
    targetOs: 'Firewall & Router Sim',
    xpReward: 200,
    tags: ['Firewall', 'ACL', 'Routing', 'View Site'],
    embeddedSim: 'firewall',
    initialPrompt: 'kali@attackbox:~$',
    commandResponses: {
      help: ['Click the green "View Site" button to open the Firewall Rule Simulator!'],
    },
    tasks: [
      {
        id: 't-ext-1',
        number: 1,
        title: 'Firewall Simulator (DoS Defense)',
        content: [
          'Click the green View Site button in the top-right to open the interactive Firewall & ACL simulator in split-screen mode.',
          'Add a DROP rule for attacker IP 198.51.100.44 hitting 10.10.24.12 on port 80 while keeping 10.10.24.5 allowed.',
        ],
        questions: [
          {
            id: 'q-ext-1',
            prompt: 'Submit the flag shown when DoS traffic is blocked and legitimate HTTP stays online.',
            answer: 'LAB{firewall_acl_dos_mitigated}',
            placeholder: 'LAB{...}',
            hint: 'Click View Site, add the DROP rule for 198.51.100.44, then click Simulate Attack Traffic.',
            points: 200,
          },
        ],
      },
    ],
  },
  {
    id: 'room-packets-frames',
    slug: 'packets-and-frames',
    title: 'Packets & Frames',
    subtitle: 'Manually step through the TCP 3-way handshake, data transfer, and session teardown.',
    difficulty: 'Easy',
    category: 'Network',
    estMinutes: 15,
    targetIp: 'Static Site',
    targetOs: 'TCP State Simulator',
    xpReward: 160,
    tags: ['TCP', 'Handshake', 'View Site'],
    embeddedSim: 'handshake',
    initialPrompt: 'kali@attackbox:~$',
    commandResponses: {
      help: ['Click the green "View Site" button to launch the TCP 3-Way Handshake Simulator!'],
    },
    tasks: [
      {
        id: 't-pf-1',
        number: 1,
        title: 'TCP Three-Way Handshake Simulator',
        content: [
          'Open the interactive site and trigger SYN, SYN/ACK, ACK, DATA, and FIN packets in exact order.',
        ],
        questions: [
          {
            id: 'q-pf-1',
            prompt: 'Submit the flag earned upon completing the TCP session lifecycle.',
            answer: 'LAB{tcp_handshake_complete}',
            placeholder: 'LAB{...}',
            hint: 'Click View Site and send SYN -> SYN/ACK -> ACK -> DATA -> FIN.',
            points: 160,
          },
        ],
      },
    ],
  },
  {
    id: 'room-intro-lan',
    slug: 'intro-to-lan',
    title: 'Intro to LAN',
    subtitle: 'Observe how DHCP assigns IPs and how ARP maps IP addresses to MAC addresses on a switch.',
    difficulty: 'Easy',
    category: 'Network',
    estMinutes: 15,
    targetIp: 'Static Site',
    targetOs: 'LAN & Switch Simulator',
    xpReward: 150,
    tags: ['LAN', 'ARP', 'DHCP', 'View Site'],
    embeddedSim: 'lan',
    initialPrompt: 'kali@attackbox:~$',
    commandResponses: {
      help: ['Click the green "View Site" button to launch the LAN ARP/DHCP Simulator!'],
    },
    tasks: [
      {
        id: 't-lan-1',
        number: 1,
        title: 'LAN & ARP/DHCP Simulator',
        content: [
          'Launch the interactive simulator and run DHCP Discover (DORA) followed by an ARP Request for 192.168.1.20.',
        ],
        questions: [
          {
            id: 'q-lan-1',
            prompt: 'What IP address did DHCP assign to computer1?',
            answer: '192.168.1.42',
            placeholder: '192.168.x.x',
            hint: 'Click Run DHCP Discover inside View Site.',
            points: 75,
          },
          {
            id: 'q-lan-2',
            prompt: 'What MAC address responded for 192.168.1.20?',
            answer: '52:54:00:AB:12:20',
            placeholder: 'XX:XX:XX:XX:XX:XX',
            hint: 'Run Send ARP Request and read the Live ARP Cache Table.',
            points: 75,
          },
        ],
      },
    ],
  },
  {
    id: 'room-traffic-basics',
    slug: 'network-traffic-basics',
    title: 'Network Traffic Basics',
    subtitle: 'Place virtual network taps in the optimal topology link to capture outbound C2 traffic.',
    difficulty: 'Easy',
    category: 'Network',
    estMinutes: 15,
    targetIp: 'Static Site',
    targetOs: 'Network Tap Simulator',
    xpReward: 160,
    tags: ['Tap', 'Traffic', 'View Site'],
    embeddedSim: 'tap',
    initialPrompt: 'kali@attackbox:~$',
    commandResponses: {
      help: ['Click the green "View Site" button to launch the Network Tap Simulator!'],
    },
    tasks: [
      {
        id: 't-tap-1',
        number: 1,
        title: 'Network Tap Placement',
        content: [
          'Open the site and test placing the virtual network tap until you intercept outbound C2 traffic.',
        ],
        questions: [
          {
            id: 'q-tap-1',
            prompt: 'Submit the flag captured when the tap is placed on the correct link.',
            answer: 'LAB{tap_placed_at_egress}',
            placeholder: 'LAB{...}',
            hint: 'Select the Internet Edge Link (Router <-> ISP).',
            points: 160,
          },
        ],
      },
    ],
  },
  {
    id: 'room-soc-siem',
    slug: 'soc-siem-simulator',
    title: 'SOC & SIEM Alert Triage',
    subtitle: 'Investigate real-time style EDR, IDS, and SSH alerts like a live Security Operations Center analyst.',
    difficulty: 'Medium',
    category: 'Full Lab',
    estMinutes: 25,
    targetIp: 'SIEM Console',
    targetOs: 'Splunk / Sentinel Sim',
    xpReward: 260,
    tags: ['SOC', 'SIEM', 'Blue Team', 'View Site'],
    embeddedSim: 'soc',
    initialPrompt: 'analyst@soc-box:~$',
    commandResponses: {
      help: ['Click the green "View Site" button to open the SOC & SIEM Alert Queue!'],
    },
    tasks: [
      {
        id: 't-soc-1',
        number: 1,
        title: 'Triage Live Security Alerts',
        content: [
          'Open the SOC Console via View Site and classify each simulated alert as True Positive or False Positive before the timer runs out.',
        ],
        questions: [
          {
            id: 'q-soc-1',
            prompt: 'Submit the flag revealed when all 3 alerts are accurately triaged.',
            answer: 'LAB{soc_analyst_triage_complete}',
            placeholder: 'LAB{...}',
            hint: 'PowerShell = TP, Scheduled Scanner = FP, SSH Brute-Force = TP.',
            points: 260,
          },
        ],
      },
    ],
  },
];
