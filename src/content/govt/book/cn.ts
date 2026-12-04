import type { Chapter } from "./types";

export const CN_BOOK: Record<string, Chapter> = {
  "cn-models": {
    intro: "Networking questions are the second-largest block in IBPS SO IT. They start from the layered models: if you know which layer does what, and which device works at which layer, many questions become direct.",
    uses: ["Connecting thousands of bank branches and ATMs to the data centre (WAN)", "Troubleshooting 'is it a cable, a switch or a router problem?' layer by layer", "Choosing the right device when setting up an office LAN"],
    sections: [
      {
        explain: "A computer network connects devices so they can share data. By area: PAN (personal, a few metres — Bluetooth), LAN (a building or campus), MAN (a city), WAN (countries — the Internet is the largest WAN).\nTopologies (how devices are wired): bus (one backbone cable — a cable break stops everything), star (every device to a central switch — most common today), ring (each device to two neighbours), mesh (every device to every other — very reliable; a full mesh of n devices needs n(n−1)/2 links), tree and hybrid.",
        example: "A branch office with 20 PCs connected to one switch = star topology LAN. Linking all branches to the head office over leased lines/MPLS = WAN.",
      },
      {
        explain: "The OSI model (by ISO) has 7 layers. From top (7) to bottom (1):\n7 Application — services for users (HTTP, FTP, SMTP, DNS).\n6 Presentation — translation, encryption, compression.\n5 Session — starts, manages and ends sessions; synchronisation checkpoints.\n4 Transport — end-to-end delivery between processes: ports, segmentation, flow and error control (TCP/UDP).\n3 Network — logical (IP) addressing and routing between networks.\n2 Data link — framing, MAC addresses, error detection on one link.\n1 Physical — bits on the wire: signals, cables, connectors.\nMnemonic (top → bottom): All People Seem To Need Data Processing.",
        example: "Sending an email: the application layer creates the message, transport splits it into segments with port numbers, network adds IP addresses, data link wraps each packet in a frame with MAC addresses, physical sends the bits.",
      },
      {
        explain: "The TCP/IP model is what the Internet actually uses: Application (covers OSI 5–7), Transport (4), Internet (3), Network Access/Link (1–2).\nPDU (data unit) names: data/message (application), segment (TCP) or datagram (UDP) at transport, packet at network, frame at data link, bits at physical. Each layer adds its own header — this is called encapsulation.",
        example: "An HTTP request becomes: [Ethernet header [IP header [TCP header [HTTP data]]] Ethernet trailer].",
      },
      {
        explain: "Devices and their layers:\n• Repeater / hub — physical layer: just regenerate/repeat bits to all ports (a hub is one collision domain).\n• Bridge / switch — data link layer: forward frames using MAC addresses; each switch port is its own collision domain.\n• Router — network layer: forwards packets between networks using IP addresses; each router port is its own broadcast domain.\n• Gateway — can work at all layers; connects networks using different protocols.\n• Modem — converts digital ↔ analog signals; a firewall filters traffic (network/transport, or application layer for proxies).",
        example: "Inside a branch, PCs connect through a switch (layer 2); the branch connects to the bank's WAN through a router (layer 3).",
      },
      {
        explain: "Transmission media: guided (wired) — twisted pair (cheapest; Cat5e/Cat6 for LANs), coaxial (cable TV), optical fibre (light, fastest, longest distance, immune to electromagnetic interference); unguided (wireless) — radio waves (Wi-Fi, mobile), microwaves (satellite, line-of-sight towers), infrared (remote controls, short range).\nTransmission modes: simplex (one direction only — keyboard to computer), half-duplex (both directions, one at a time — walkie-talkie), full-duplex (both directions at once — telephone).",
        example: "Data-centre backbone = optical fibre; office desks = twisted pair; ATMs in remote villages may use VSAT satellite links.",
      },
    ],
  },
  "cn-ip": {
    intro: "IP addressing and subnetting appear in almost every paper, often as a calculation. Learn the method once and these become easy marks.",
    uses: ["Giving every branch its own subnet in a bank's private network", "Using private IP ranges inside the office and NAT to reach the Internet", "DHCP handing out addresses to hundreds of PCs automatically"],
    sections: [
      {
        explain: "An IPv4 address is 32 bits, written as 4 decimal octets (e.g. 192.168.1.10). Classful ranges by first octet: A 1–126 (default mask /8), B 128–191 (/16), C 192–223 (/24), D 224–239 (multicast), E 240–255 (reserved/experimental). 127.x.x.x is loopback (127.0.0.1 = this computer).\nPrivate ranges (not routed on the Internet): 10.0.0.0/8, 172.16.0.0 – 172.31.255.255 (/12), 192.168.0.0/16. 169.254.x.x = APIPA (assigned automatically when DHCP fails).",
        example: "172.20.5.1 is private (inside 172.16–172.31); 172.32.1.1 is public.",
      },
      {
        explain: "A subnet mask marks which bits are the network part. CIDR notation /n means the first n bits are network bits. Number of addresses = 2^(32−n); usable hosts = 2^(32−n) − 2 (the first address is the network address and the last is the broadcast address).\nUseful table: /24 = 255.255.255.0 (254 hosts), /25 = .128 (126), /26 = .192 (62), /27 = .224 (30), /28 = .240 (14), /29 = .248 (6), /30 = .252 (2 — point-to-point links).",
        example: "A branch needs 50 PCs: 2^6 − 2 = 62 ≥ 50, so 6 host bits → /26 (255.255.255.192).",
      },
      {
        explain: "Subnetting method for an address like 192.168.10.77/27:\n1. Block size = 256 − last non-255 mask octet = 256 − 224 = 32.\n2. Subnets start at multiples of 32: 0, 32, 64, 96… 77 lies in the block starting at 64.\n3. Network address = 192.168.10.64; broadcast = next block − 1 = 192.168.10.95.\n4. Valid hosts = 192.168.10.65 to 192.168.10.94 (30 hosts).",
        example: "10.0.0.130/25: block size 128 → block 128–255 → network 10.0.0.128, broadcast 10.0.0.255, hosts .129–.254.",
      },
      {
        explain: "IPv6 uses 128-bit addresses written as 8 groups of 4 hex digits (2001:0db8:0000:…); leading zeros can be dropped and one run of zero groups can be written as '::'. Differences from IPv4: a huge address space, no broadcast (multicast and anycast instead), a simpler fixed 40-byte header with no header checksum, built-in support for IPsec and auto-configuration (SLAAC). ::1 is the IPv6 loopback.",
        example: "2001:0db8:0000:0000:0000:0000:0000:0001 can be written as 2001:db8::1.",
      },
      {
        explain: "Helper protocols of the network layer:\n• ARP: finds the MAC address for a known IP address on the local network (RARP does the reverse — obsolete).\n• ICMP: error and diagnostic messages — used by ping (echo request/reply) and traceroute.\n• DHCP: automatically gives a device an IP address, mask, gateway and DNS server (UDP ports 67 server / 68 client; DORA: Discover, Offer, Request, Acknowledge).\n• NAT: translates private addresses to a public address so many devices share one Internet IP.",
        example: "A new laptop joins office Wi-Fi: DHCP gives it 192.168.1.37; to reach the gateway it uses ARP to learn the router's MAC; NAT lets it browse using the office's single public IP.",
      },
      {
        explain: "Routing decides the path of packets between networks.\n• Distance vector (e.g. RIP): each router shares its table with neighbours; metric = hop count (max 15, 16 = unreachable); uses Bellman-Ford; slow convergence and the count-to-infinity problem.\n• Link state (e.g. OSPF): every router learns the full map and runs Dijkstra's shortest-path algorithm; fast convergence; used inside large organisations.\n• Path vector (BGP): routing between autonomous systems — the protocol that holds the Internet together.\nStatic routes are entered manually; default route = 0.0.0.0/0.",
        example: "Inside a bank's own network OSPF may be used; the bank's Internet provider uses BGP to exchange routes with other providers.",
      },
    ],
  },
  "cn-transport": {
    intro: "The transport layer delivers data between applications. TCP vs UDP, the 3-way handshake and window sizes are asked again and again.",
    uses: ["Net banking and UPI use TCP (with TLS) — every byte must arrive correctly", "Video calls and DNS use UDP — speed matters more than resending", "Network engineers tune window sizes for long-distance links"],
    sections: [
      {
        explain: "A port number (16 bits, 0–65535) identifies an application on a host; IP address + port = socket. Ranges: 0–1023 well-known, 1024–49151 registered, 49152–65535 dynamic/ephemeral.\nTCP: connection-oriented, reliable (acknowledgements, retransmission), ordered, flow control and congestion control, 20–60 byte header — used by HTTP/HTTPS, FTP, SMTP, SSH.\nUDP: connectionless, no guarantee of delivery or order, 8-byte header, very fast — used by DNS queries, DHCP, SNMP, TFTP, VoIP and live video.",
        example: "Your browser (port 52341) talks to a bank server's port 443: socket pair (your-IP:52341, bank-IP:443).",
      },
      {
        explain: "Opening a TCP connection — 3-way handshake: (1) client sends SYN with its initial sequence number, (2) server replies SYN-ACK, (3) client sends ACK. Data can now flow both ways.\nClosing: each side sends FIN and receives an ACK — usually 4 segments (FIN, ACK, FIN, ACK). TCP sequence numbers count bytes, not segments.",
        example: "A SYN flood attack sends many SYNs and never completes step 3, filling the server's half-open connection table — a classic DoS attack.",
      },
      {
        explain: "Flow control stops a fast sender from overwhelming a slow receiver. Sliding-window protocols:\n• Stop-and-Wait: send one frame, wait for its ACK. Window = 1. Efficiency = 1/(1 + 2a), where a = propagation time / transmission time.\n• Go-Back-N: send up to N frames; if one is lost, resend it and everything after it. Sender window ≤ 2^m − 1 (m = sequence-number bits), receiver window = 1.\n• Selective Repeat: resend only the lost frames; window ≤ 2^(m−1) on both sides.",
        example: "With 3-bit sequence numbers: Go-Back-N window ≤ 7, Selective Repeat window ≤ 4.",
      },
      {
        explain: "Congestion control protects the network itself. TCP keeps a congestion window (cwnd):\n• Slow start: cwnd starts at 1 MSS and doubles every round-trip time (exponential) until it reaches the threshold (ssthresh).\n• Congestion avoidance: after ssthresh, cwnd grows by 1 MSS per RTT (linear).\n• On a timeout: ssthresh = cwnd/2 and cwnd = 1 MSS (back to slow start).\n• Fast retransmit: 3 duplicate ACKs → resend the missing segment immediately (fast recovery halves cwnd instead of resetting to 1).",
        example: "cwnd: 1, 2, 4, 8, 16 (ssthresh = 16), then 17, 18, 19… Timeout at 20 → ssthresh = 10, cwnd = 1.",
      },
      {
        explain: "Numerical patterns to practise:\n• Transmission time = frame size / bandwidth; propagation time = distance / signal speed.\n• Stop-and-Wait efficiency = 1/(1 + 2a).\n• Window size for full utilisation ≈ 1 + 2a frames.\n• Throughput = efficiency × bandwidth.",
        example: "Frame 1,000 bits, bandwidth 1 Mbps → transmission time 1 ms. Propagation 2 ms → a = 2 → efficiency = 1/(1 + 4) = 20%. To keep the link busy you need a window of about 1 + 2a = 5 frames.",
      },
    ],
  },
  "cn-datalink": {
    intro: "The data link layer moves frames across one link and catches errors. Expect questions on CRC/Hamming, ALOHA efficiency, CSMA/CD vs CSMA/CA and IEEE standard numbers.",
    uses: ["Ethernet in every office LAN", "Wi-Fi access points in branches using CSMA/CA", "VLANs separating the ATM network from staff PCs on the same switches"],
    sections: [
      {
        explain: "Jobs of the data link layer: framing (marking where a frame starts and ends — byte or bit stuffing), physical addressing with MAC addresses, error control (detect and possibly correct errors), flow control between two neighbours, and access control on shared media (who may transmit). It has two sub-layers: LLC (logical link control) and MAC (media access control).",
        example: "Bit stuffing in HDLC: after five consecutive 1s, the sender inserts a 0 so the data never looks like the flag 01111110.",
      },
      {
        explain: "Error detection:\n• Parity bit — detects any odd number of flipped bits.\n• Checksum — sum of data words (used by IP, TCP, UDP).\n• CRC (cyclic redundancy check) — divide the data by a generator polynomial; the remainder is sent. Very strong: detects all burst errors shorter than the CRC length; used by Ethernet.\nError correction: Hamming code — number of parity bits r must satisfy 2^r ≥ m + r + 1 for m data bits. A code with minimum distance d detects d − 1 errors and corrects ⌊(d−1)/2⌋.",
        example: "For 7 data bits: r = 4 because 2^4 = 16 ≥ 7 + 4 + 1 = 12 (r = 3 gives 8 < 11).",
      },
      {
        explain: "When many devices share one channel they need a medium-access rule:\n• Pure ALOHA: send whenever you have data → maximum throughput 18.4% (1/2e).\n• Slotted ALOHA: send only at slot starts → maximum 36.8% (1/e).\n• CSMA/CD (wired Ethernet): listen before sending; if a collision is detected, stop and wait a random back-off time. Frames must be long enough that transmission time ≥ 2 × propagation time.\n• CSMA/CA (Wi-Fi): wireless stations cannot detect collisions, so they avoid them with random waits and RTS/CTS + ACKs.",
        example: "Minimum Ethernet frame = 64 bytes exists so that a collision is detected before the sender finishes sending.",
      },
      {
        explain: "Ethernet (IEEE 802.3) is the standard wired LAN. Frame size: minimum 64 bytes, maximum 1518 bytes (payload/MTU up to 1500). MAC addresses are 48 bits (6 bytes, e.g. 00:1A:2B:3C:4D:5E); the first half identifies the manufacturer.\nA switch learns which MAC address is on which port (its MAC table) and forwards frames only there. A VLAN splits one physical switch into several logical networks (separate broadcast domains).",
        example: "On one switch, VLAN 10 for staff PCs and VLAN 20 for ATMs — they cannot see each other's broadcasts without a router.",
      },
      {
        explain: "IEEE 802 standards to memorise: 802.1Q VLAN tagging, 802.3 Ethernet, 802.5 Token Ring, 802.11 Wireless LAN (Wi-Fi: 802.11n = Wi-Fi 4, 802.11ac = Wi-Fi 5, 802.11ax = Wi-Fi 6), 802.15.1 Bluetooth, 802.15.4 Zigbee, 802.16 WiMAX.",
        example: "Q: 'Wi-Fi is defined by?' → IEEE 802.11.",
      },
    ],
  },
  "cn-app": {
    intro: "Application-layer protocols are what users actually touch: web, email, file transfer, name lookup. Port numbers are among the easiest marks in the paper — learn the table perfectly.",
    uses: ["DNS turning www.onlinesbi.sbi into an IP address", "Banks sending OTP emails through SMTP servers", "SSH used by IT officers to manage Linux servers securely"],
    sections: [
      {
        explain: "DNS (Domain Name System) translates names to IP addresses. It is a distributed hierarchy: root servers → TLD servers (.com, .in) → authoritative servers for the domain. A resolver asks recursively or iteratively and caches answers for their TTL.\nRecord types: A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail server), NS (name server), PTR (IP → name, reverse lookup), TXT. DNS uses UDP port 53 for queries and TCP 53 for zone transfers.",
        example: "Typing www.example.in: the resolver asks a root server → .in server → example.in's server → gets the A record 93.184.x.x.",
      },
      {
        explain: "HTTP is the request/response protocol of the web; it is stateless (cookies and sessions remember the user). HTTPS = HTTP over TLS (port 443) — encrypted and authenticated.\nMethods: GET (read), POST (create/submit), PUT (replace), PATCH (modify), DELETE, HEAD (headers only), OPTIONS.\nStatus codes: 1xx informational, 2xx success (200 OK, 201 Created), 3xx redirection (301 permanent, 302 temporary, 304 not modified), 4xx client error (400 bad request, 401 unauthorised, 403 forbidden, 404 not found), 5xx server error (500 internal error, 503 service unavailable).",
        example: "Logging in to net banking sends a POST over HTTPS; if your session expires the server may answer 401 and redirect you to the login page.",
      },
      {
        explain: "Email uses three protocols: SMTP (port 25; 587 for submission) sends/pushes mail from client to server and between servers. POP3 (port 110) downloads mail to one device and usually deletes it from the server. IMAP (port 143) keeps mail on the server and synchronises folders across devices. MIME lets emails carry attachments, images and non-English text.",
        example: "Gmail on both phone and laptop showing the same read/unread status = IMAP behaviour.",
      },
      {
        explain: "Other protocols:\n• FTP — file transfer; port 21 control, port 20 data; sends passwords in plain text (SFTP/FTPS are secure versions).\n• TFTP — trivial FTP over UDP 69, no login.\n• Telnet (23) — remote terminal, unencrypted; replaced by SSH (22), which is encrypted.\n• SNMP (161/162) — monitoring network devices.\n• NTP (123) — clock synchronisation.\n• LDAP (389) — directory/login services.",
        example: "Bank servers disable Telnet and FTP and allow only SSH and SFTP because the old protocols send passwords in clear text.",
      },
      {
        explain: "Port table to memorise: FTP 20/21 · SSH 22 · Telnet 23 · SMTP 25 · DNS 53 · DHCP 67/68 · TFTP 69 · HTTP 80 · POP3 110 · NTP 123 · IMAP 143 · SNMP 161 · LDAP 389 · HTTPS 443 · SMTPS 465 · IMAPS 993 · POP3S 995 · MySQL 3306 · RDP 3389.\nTip: write the table from memory once a day for a week.",
        example: "Q: 'Which port does IMAP over SSL use?' → 993.",
      },
    ],
  },
};
