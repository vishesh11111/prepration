import type { EasySection } from "./types";

export const CN_EASY: Record<string, EasySection[]> = {
  "cn-models": [
    {
      simple: "A network is simply computers connected so they can share data — like houses connected by roads.\n\nBy size: PAN (your phone + earbuds, a few metres), LAN (one office or college), MAN (a whole city), WAN (country / world — the Internet).\n\nTopology is the 'road map' shape: bus (one main road), star (all houses connect to one central hub — most common), ring (a circle), mesh (every house has a road to every other — very reliable, very costly), tree (stars joined in levels).",
      solved: {
        problem: "A bank wants to connect 6 branches so that every branch has a direct link to every other branch (full mesh). How many links and how many ports per branch?",
        steps: [
          "In a full mesh every pair of nodes needs one link.",
          "Number of pairs = n(n − 1)/2 = 6 × 5 / 2 = 15 links.",
          "Each branch connects to the other 5 → 5 ports per branch.",
        ],
        answer: "15 links, 5 ports per branch.",
      },
      remember: "Mesh links = n(n−1)/2. Star: if the hub fails, everything fails. Bus: if the main cable fails, everything fails.",
    },
    {
      simple: "The OSI model splits the job of sending data into 7 floors, each with one job. Data goes DOWN the floors at the sender and UP at the receiver.\n7 Application – the app you use (browser, email)\n6 Presentation – translation, encryption, compression\n5 Session – starts, manages and ends a conversation\n4 Transport – end-to-end delivery between programs (ports), reliability\n3 Network – finds the path across networks (IP addresses, routers)\n2 Data Link – delivery to the next device on the same link (MAC addresses, switches)\n1 Physical – raw bits on the cable or air",
      solved: {
        problem: "At which OSI layer does each happen? (a) Encryption (b) Routing (c) Error-free hop-to-hop delivery (d) Port numbers (e) Voltage on a wire.",
        steps: [
          "(a) Encryption / translation → Presentation (6).",
          "(b) Choosing the path between networks → Network (3).",
          "(c) Hop-to-hop framing and error control → Data Link (2).",
          "(d) Ports identify the process → Transport (4).",
          "(e) Signals and bits → Physical (1).",
        ],
        answer: "(a) 6 (b) 3 (c) 2 (d) 4 (e) 1.",
      },
      remember: "Top → bottom: 'All People Seem To Need Data Processing' (Application, Presentation, Session, Transport, Network, Data link, Physical).",
      traps: ["Process-to-process = Transport; host-to-host = Network; hop-to-hop (node-to-node) = Data Link."],
    },
    {
      simple: "TCP/IP is the model the Internet actually uses. It squeezes OSI's 7 floors into 4 (or 5):\n• Application (= OSI 5 + 6 + 7)\n• Transport (= 4)\n• Internet (= 3)\n• Network Access / Link (= 2 + 1)\n\nAt each layer the 'packet' has a different name (PDU): Application → data/message, Transport → segment (TCP) or datagram (UDP), Network → packet, Data link → frame, Physical → bits.",
      solved: {
        problem: "Name the PDU at each layer when a browser sends a request using TCP.",
        steps: [
          "Application: message / data (the HTTP request).",
          "Transport: TCP adds its header → segment.",
          "Network: IP adds its header → packet.",
          "Data link: Ethernet adds header + trailer → frame.",
          "Physical: bits on the wire.",
        ],
        answer: "Data → Segment → Packet → Frame → Bits.",
      },
      remember: "'Do Some People Fear Birthdays?' = Data, Segment, Packet, Frame, Bits (top to bottom).",
    },
    {
      simple: "Each network device works at a certain floor:\n• Hub / repeater (Layer 1): just copies the signal to everyone — dumb.\n• Bridge / switch (Layer 2): reads MAC addresses and sends the frame only to the right port — smart within one LAN.\n• Router (Layer 3): reads IP addresses and connects DIFFERENT networks.\n• Gateway (all layers / up to 7): translates between totally different protocols.",
      solved: {
        problem: "A 24-port hub vs a 24-port switch vs a router with 4 ports. Count collision domains and broadcast domains for each.",
        steps: [
          "Hub: all ports share one collision domain → 1 collision, 1 broadcast domain.",
          "Switch: each port is its own collision domain → 24 collision, but still 1 broadcast domain.",
          "Router: each port is a separate network → 4 collision and 4 broadcast domains.",
        ],
        answer: "Hub 1/1, switch 24/1, router 4/4.",
      },
      remember: "Switch breaks collision domains; router breaks broadcast domains. Hub breaks nothing.",
    },
    {
      simple: "Transmission media are the 'roads' for signals: guided (cables — twisted pair, coaxial, optical fibre) and unguided (air — radio, microwave, infrared). Optical fibre uses light: fastest, longest distance, immune to electrical noise.\n\nModes are 'who can talk when':\n• Simplex: one way only (TV broadcast, keyboard → computer).\n• Half-duplex: both ways, one at a time (walkie-talkie).\n• Full-duplex: both ways at the same time (phone call).",
      solved: {
        problem: "Classify: (a) Walkie-talkie (b) Mobile call (c) Radio station (d) Wi-Fi in classic shared mode.",
        steps: [
          "(a) Press-to-talk, one side at a time → half-duplex.",
          "(b) Both speak and hear together → full-duplex.",
          "(c) Only the station transmits → simplex.",
          "(d) One shared channel, devices take turns → half-duplex.",
        ],
        answer: "(a) half (b) full (c) simplex (d) half.",
      },
      remember: "Fibre = light + total internal reflection; no electromagnetic interference. Twisted pair: RJ-45 connector.",
    },
  ],
  "cn-ip": [
    {
      simple: "An IPv4 address is like a postal address for a computer: 32 bits, written as 4 numbers from 0–255 (e.g. 192.168.1.10). The first number tells the class:\n• A: 1–126 (huge networks)\n• B: 128–191\n• C: 192–223 (small networks)\n• D: 224–239 (multicast)\n• E: 240–255 (research)\n\nSpecial addresses: 127.x.x.x = loopback ('myself'); private ranges 10.x.x.x, 172.16–31.x.x, 192.168.x.x (used inside homes and offices); 169.254.x.x = APIPA (no DHCP answer).",
      solved: {
        problem: "Find the class and whether the address is private: (a) 10.5.6.7 (b) 172.20.1.1 (c) 200.1.2.3 (d) 127.0.0.1",
        steps: [
          "(a) First octet 10 → class A; 10.x.x.x is private.",
          "(b) 172 → class B; 172.16–172.31 is private, 20 is in range → private.",
          "(c) 200 → class C; not in 192.168 → public.",
          "(d) 127 → loopback (reserved, used for testing yourself).",
        ],
        answer: "(a) A, private (b) B, private (c) C, public (d) loopback.",
      },
      remember: "A 1–126 | B 128–191 | C 192–223 | D 224–239 | E 240–255. Private: 10/8, 172.16/12, 192.168/16.",
    },
    {
      simple: "A subnet mask says which part of the address is the 'street' (network) and which part is the 'house number' (host). /24 means the first 24 bits are network → 8 bits left for hosts.\n\nHosts in a subnet = 2^(host bits) − 2 (we remove the network address — all host bits 0 — and the broadcast address — all host bits 1).",
      solved: {
        problem: "How many usable hosts in a /26 network? What is the mask in dotted form?",
        steps: [
          "Host bits = 32 − 26 = 6.",
          "Usable hosts = 2⁶ − 2 = 64 − 2 = 62.",
          "Mask: 26 ones = 255.255.255.(11000000)₂ = 255.255.255.192.",
        ],
        answer: "62 hosts; mask 255.255.255.192.",
      },
      remember: "Hosts = 2^(32−n) − 2. Last-octet masks: /25 = 128, /26 = 192, /27 = 224, /28 = 240, /29 = 248, /30 = 252.",
      traps: ["A /30 has only 2 usable hosts (used for point-to-point links); a /31 or /32 is special."],
    },
    {
      simple: "To find a subnet's addresses, use the 'block size' trick: block size = 256 − (last non-255 number of the mask). Subnets start at multiples of the block size. Network address = the start, broadcast = next start − 1, valid hosts = everything in between.",
      solved: {
        problem: "IP 192.168.10.77/27. Find the network address, broadcast address and valid host range.",
        steps: [
          "/27 → mask 255.255.255.224 → block size = 256 − 224 = 32.",
          "Subnets: .0, .32, .64, .96 … 77 lies between 64 and 96.",
          "Network address = 192.168.10.64.",
          "Broadcast = next start − 1 = 95 → 192.168.10.95.",
          "Valid hosts = .65 to .94 (30 hosts).",
        ],
        answer: "Network .64, broadcast .95, hosts .65–.94.",
      },
      remember: "Block size = 256 − mask octet. Network = largest multiple of the block ≤ the IP.",
    },
    {
      simple: "IPv4 is running out of addresses (only about 4.3 billion). IPv6 uses 128-bit addresses — enough for every device on Earth many times over.\n\nIPv6 is written in 8 groups of hexadecimal (2001:0db8:0000:0000:0000:0000:0000:0001), shortened by dropping leading zeros and replacing ONE run of zero groups with :: → 2001:db8::1.\n\nDifferences: no broadcast (uses multicast/anycast), simpler fixed 40-byte header, no checksum in the header, built-in IPsec support, auto-configuration.",
      solved: {
        problem: "Shorten 2001:0db8:0000:0000:0000:ff00:0042:8329.",
        steps: [
          "Remove leading zeros in each group: 2001:db8:0:0:0:ff00:42:8329.",
          "Replace the longest run of zero groups (three 0s) with :: once.",
        ],
        answer: "2001:db8::ff00:42:8329",
      },
      remember: "IPv4 = 32 bits, 4 decimal octets. IPv6 = 128 bits, 8 hex groups, header 40 bytes, :: only once.",
      traps: ["IPv6 has NO broadcast address.", ":: can appear only once in an address."],
    },
    {
      simple: "Helper protocols around IP:\n• ARP: 'I know the IP, what is the MAC?' (asks on the LAN).\n• RARP: the opposite — 'I know my MAC, what is my IP?' (old).\n• ICMP: error and test messages — ping and traceroute use it.\n• DHCP: automatically gives a device an IP, mask, gateway and DNS when it joins (Discover → Offer → Request → Acknowledge).\n• NAT: lets many private devices share one public IP (your home router).",
      solved: {
        problem: "Which protocol? (a) ping a server (b) phone gets an IP when it joins Wi-Fi (c) PC finds the router's MAC address (d) 20 office PCs share one public IP.",
        steps: [
          "(a) ping uses ICMP echo request/reply.",
          "(b) Automatic IP assignment → DHCP.",
          "(c) IP → MAC lookup → ARP.",
          "(d) Translating private to public addresses → NAT.",
        ],
        answer: "(a) ICMP (b) DHCP (c) ARP (d) NAT.",
      },
      remember: "DHCP = DORA (Discover, Offer, Request, Ack); uses UDP 67/68. ARP request = broadcast, ARP reply = unicast.",
    },
    {
      simple: "Routers must learn the best path. Three styles:\n• Distance vector (RIP): each router tells its NEIGHBOURS what it knows ('I can reach X in 3 hops'). Simple, slow to learn changes, count-to-infinity problem. RIP max = 15 hops.\n• Link state (OSPF): every router learns the WHOLE map, then runs Dijkstra. Fast and accurate.\n• Path vector (BGP): used BETWEEN big networks (ISPs) on the Internet; shares the full path.",
      solved: {
        problem: "Router A's neighbours: B at cost 2 and C at cost 5. B says 'D is 4 away from me'; C says 'D is 1 away from me'. What is A's best cost to D, and via whom?",
        steps: [
          "Via B: 2 + 4 = 6.",
          "Via C: 5 + 1 = 6.",
          "Both equal → cost 6 (either path).",
        ],
        answer: "Cost 6 to D (tie between B and C).",
      },
      remember: "RIP → distance vector, Bellman-Ford, hop count, max 15. OSPF → link state, Dijkstra. BGP → path vector, between ASes.",
    },
  ],
  "cn-transport": [
    {
      simple: "An IP address finds the computer; a PORT finds the program on that computer (like a flat number in a building). IP + port = socket.\n\nTCP is like registered post: connection first, every piece numbered, acknowledged and resent if lost, in order. UDP is like dropping postcards: no connection, no guarantee, but very fast — good for video calls, games, DNS, live streaming.",
      solved: {
        problem: "TCP or UDP? (a) Bank fund transfer (b) Live cricket video (c) DNS lookup (d) Email (e) Online game voice chat.",
        steps: [
          "(a) Must never lose data → TCP.",
          "(b) A late frame is useless; speed matters → UDP.",
          "(c) One small question/answer → UDP (port 53).",
          "(d) SMTP needs reliability → TCP.",
          "(e) Real-time → UDP.",
        ],
        answer: "TCP: a, d. UDP: b, c, e.",
      },
      remember: "TCP header 20–60 bytes; UDP header fixed 8 bytes. Ports: 0–1023 well-known, 1024–49151 registered, 49152–65535 dynamic.",
    },
    {
      simple: "TCP opens a connection with a 3-way handshake, like a phone call:\n1. Client: 'Hello, can we talk?' (SYN)\n2. Server: 'Yes, I hear you — can you hear me?' (SYN + ACK)\n3. Client: 'Yes!' (ACK)\nClosing normally takes 4 steps (FIN, ACK from each side), because each side closes its own direction.",
      solved: {
        problem: "Client starts with sequence number 100, server with 300. Write the three handshake segments with numbers.",
        steps: [
          "1. Client → Server: SYN, seq = 100.",
          "2. Server → Client: SYN + ACK, seq = 300, ack = 101 (SYN uses one sequence number).",
          "3. Client → Server: ACK, seq = 101, ack = 301.",
        ],
        answer: "SYN(100) → SYN-ACK(300, ack 101) → ACK(ack 301).",
      },
      remember: "Open = 3 messages (SYN, SYN-ACK, ACK); close = 4 (FIN, ACK, FIN, ACK). SYN and FIN each consume 1 sequence number.",
    },
    {
      simple: "Flow control stops a fast sender from drowning a slow receiver.\n• Stop-and-Wait: send one frame, wait for its ACK, then send the next. Simple but wastes time.\n• Go-Back-N: send up to N frames without waiting; if one is lost, resend THAT ONE AND EVERYTHING AFTER IT. Receiver window = 1.\n• Selective Repeat: resend ONLY the lost frame; receiver buffers out-of-order frames.\n\nWith k bits for sequence numbers: Go-Back-N window ≤ 2ᵏ − 1; Selective Repeat window ≤ 2ᵏ⁻¹.",
      solved: {
        problem: "Go-Back-N with window 4 sends frames 0–6. Frame 2 is lost. How many frames are sent in total?",
        steps: [
          "First the sender sends 0, 1, 2, 3 (window 4). 0 and 1 are ACKed → window slides, it sends 4 and 5.",
          "Frame 2 times out. Go-Back-N resends 2 and everything after it that was sent: 2, 3, 4, 5.",
          "Then it continues with 6.",
          "Count: first round 0,1,2,3,4,5 = 6 frames; resend 2,3,4,5 = 4; plus 6 = 1. Total = 11.",
        ],
        answer: "11 transmissions (Selective Repeat would need only 8).",
      },
      remember: "GBN: sender window 2ᵏ−1, receiver window 1, cumulative ACK. SR: both windows 2ᵏ⁻¹.",
    },
    {
      simple: "Congestion control stops senders from jamming the ROAD (the network), not just the receiver.\n• Slow start: start with a window of 1 segment, DOUBLE it every round trip (1, 2, 4, 8 …) until the threshold.\n• Congestion avoidance: after the threshold grow by just +1 per round trip.\n• On timeout: threshold = half the current window, window back to 1.\n• Fast retransmit: 3 duplicate ACKs → resend the missing segment immediately (fast recovery halves the window instead of dropping to 1).",
      solved: {
        problem: "Threshold = 8, window starts at 1. Window size for rounds 1–7, if a timeout happens after round 6?",
        steps: [
          "Slow start (doubling): round 1 = 1, round 2 = 2, round 3 = 4, round 4 = 8 (threshold reached).",
          "Congestion avoidance (+1): round 5 = 9, round 6 = 10.",
          "Timeout after round 6: new threshold = 10 / 2 = 5, window = 1.",
          "Round 7 = 1 (slow start again).",
        ],
        answer: "1, 2, 4, 8, 9, 10, then 1 (new threshold 5).",
      },
      remember: "Below threshold → ×2 (exponential). Above → +1 (linear). Timeout → threshold = cwnd/2, cwnd = 1.",
    },
    {
      simple: "Efficiency of Stop-and-Wait = time spent sending useful data ÷ total time per frame.\n\nTransmission time Tt = frame size ÷ bandwidth. Propagation time Tp = distance ÷ signal speed. Let a = Tp / Tt. Then efficiency = 1 / (1 + 2a). To keep the line fully busy with a sliding window you need window ≥ 1 + 2a frames.",
      solved: {
        problem: "Frame 1000 bits, bandwidth 1 Mbps, propagation delay 2 ms. Find Stop-and-Wait efficiency and the window size for 100% use.",
        steps: [
          "Tt = 1000 / 10⁶ = 1 ms.",
          "a = Tp / Tt = 2 / 1 = 2.",
          "Efficiency = 1 / (1 + 2a) = 1 / 5 = 20%.",
          "Window for full use = 1 + 2a = 5 frames.",
        ],
        answer: "Efficiency 20%; window of 5 frames needed.",
      },
      remember: "η = 1/(1+2a), a = Tp/Tt. Window needed = 1 + 2a. Bits needed for sequence numbers = ⌈log₂(1+2a)⌉.",
    },
  ],
  "cn-datalink": [
    {
      simple: "The data link layer delivers data to the NEXT device on the same link (hop to hop). Its jobs:\n• Framing: wrapping the packet with a header and trailer so the receiver knows where it starts and ends (character stuffing / bit stuffing).\n• Error control: detecting damaged frames.\n• Flow control: not flooding the next device.\n• Access control (MAC): deciding who may use a shared channel.",
      solved: {
        problem: "Bit stuffing: data 01111110 01111111. The flag is 01111110. Show the stuffed data (insert 0 after five consecutive 1s).",
        steps: [
          "Rule: whenever you see five 1s in a row, insert a 0 right after them.",
          "First byte 0 11111 10 → 0 11111 [0] 10 = 011111010.",
          "Second byte 0 11111 11 → 0 11111 [0] 11 = 011111011.",
        ],
        answer: "011111010 011111011 (a 0 inserted after every run of five 1s).",
      },
      remember: "Bit stuffing: after five 1s add a 0 — so the flag 01111110 never appears inside data. Sub-layers: LLC (upper) + MAC (lower).",
    },
    {
      simple: "Error detection is like a checksum on a cheque. The sender adds a few extra bits calculated from the data; the receiver recalculates and compares.\n• Parity: one extra bit to make the count of 1s even (or odd). Detects any single-bit error.\n• Checksum: add the data words, send the complement.\n• CRC: divide the data by a fixed generator polynomial (XOR division); send the remainder. Very strong.\n• Hamming code: can even CORRECT a single-bit error.",
      solved: {
        problem: "Data 1101, generator 1011 (x³ + x + 1). Find the CRC bits.",
        steps: [
          "Generator has 4 bits → append 3 zeros: 1101000.",
          "XOR-divide: 1101 ⊕ 1011 = 0110 → bring down → 1100 ⊕ 1011 = 0111 → bring down → 1110 ⊕ 1011 = 0101 → bring down → 1010 ⊕ 1011 = 0001.",
          "Remainder (last 3 bits) = 001.",
        ],
        answer: "CRC = 001; transmitted frame = 1101001.",
      },
      remember: "Append (generator length − 1) zeros. Hamming: 2ʳ ≥ m + r + 1 for r parity bits. Hamming distance d: detects d−1, corrects ⌊(d−1)/2⌋ errors.",
    },
    {
      simple: "When many devices share one channel, rules decide who talks:\n• Pure ALOHA: talk whenever you want; if there is a collision, wait randomly and retry. Max efficiency 18.4%.\n• Slotted ALOHA: talk only at the start of time slots → max 36.8%.\n• CSMA/CD (wired Ethernet): listen first; if a collision is detected while talking, stop and retry.\n• CSMA/CA (Wi-Fi): avoid collisions in advance (wait + RTS/CTS), because collisions can't be detected well over radio.",
      solved: {
        problem: "CSMA/CD: bandwidth 10 Mbps, maximum propagation delay 25.6 µs. Minimum frame size?",
        steps: [
          "A sender must still be transmitting when the collision news returns: Tt ≥ 2 × Tp.",
          "2 × 25.6 µs = 51.2 µs.",
          "Frame size = bandwidth × time = 10⁷ × 51.2 × 10⁻⁶ = 512 bits = 64 bytes.",
        ],
        answer: "512 bits = 64 bytes (the Ethernet minimum frame).",
      },
      remember: "Pure ALOHA 18.4% (1/2e), slotted 36.8% (1/e). CSMA/CD: min frame = 2 × Tp × bandwidth. CD = wired, CA = wireless.",
    },
    {
      simple: "Ethernet (IEEE 802.3) is the standard for wired LANs. Each network card has a 48-bit MAC address written in hex (e.g. 3C:52:82:1A:9F:00) — the first 24 bits identify the maker.\n\nEthernet frame data size is 46–1500 bytes; the whole frame is 64–1518 bytes. A switch learns which MAC is on which port and forwards frames only there. A VLAN splits one physical switch into several separate logical LANs (e.g. separate Finance and HR networks).",
      solved: {
        problem: "A switch's table is empty. PC-A (port 1) sends a frame to PC-B (port 3). What does the switch do, and what does it learn?",
        steps: [
          "It reads the source MAC (A) and records: A is on port 1.",
          "It looks up B: unknown → it floods the frame out of all ports except port 1.",
          "When B replies, the switch learns B is on port 3; later frames go only to port 3.",
        ],
        answer: "Learns A→port 1; floods the first frame; later forwards directly.",
      },
      remember: "MAC = 48 bits (6 bytes). IPv4 = 32 bits. Ethernet payload 46–1500 bytes (MTU 1500).",
    },
    {
      simple: "IEEE (Institute of Electrical and Electronics Engineers) writes the rulebooks that make devices from different companies work together — the way every plug in India fits every socket. The 802 family covers local networks: wired Ethernet, Wi-Fi, Bluetooth and so on.\n\nYou only need to match the number with the technology — a pure memory topic, and an easy mark if you revise the table below a few times.",
      solved: {
        problem: "Match: 802.3, 802.5, 802.11, 802.15, 802.16, 802.1Q.",
        steps: [
          "802.3 → Ethernet (wired LAN).",
          "802.5 → Token Ring.",
          "802.11 → Wi-Fi (wireless LAN).",
          "802.15 → Bluetooth / WPAN (802.15.4 = Zigbee).",
          "802.16 → WiMAX.",
          "802.1Q → VLAN tagging.",
        ],
        answer: "As above.",
      },
      remember: "3 = Ethernet, 5 = Token Ring, 11 = Wi-Fi, 15 = Bluetooth, 16 = WiMAX, 1Q = VLAN.",
    },
  ],
  "cn-app": [
    {
      simple: "DNS is the phone book of the Internet: you type www.sbi.co.in, DNS finds its IP address.\n\nIt is a tree: root servers → top-level domains (.com, .in, .org) → domain (sbi.co.in) → host (www).\n\nRecursive query: your resolver does all the work and gives you the final answer. Iterative query: each server says 'ask that one next'.\n\nRecords: A (name → IPv4), AAAA (→ IPv6), CNAME (alias), MX (mail server), NS (name server), PTR (IP → name).",
      solved: {
        problem: "Which DNS record do you need for: (a) the IPv4 of a website (b) the mail server of a domain (c) www pointing to another name (d) IPv6 address?",
        steps: ["(a) A record.", "(b) MX record.", "(c) CNAME record.", "(d) AAAA record."],
        answer: "A, MX, CNAME, AAAA.",
      },
      remember: "DNS uses UDP port 53 (TCP 53 for zone transfers). There are 13 root server names (A–M).",
    },
    {
      simple: "HTTP is how a browser talks to a web server: the browser sends a request (method + URL), the server sends a response (status code + page). HTTP is stateless — it forgets you after every request, so websites use cookies and sessions to remember you. HTTPS = HTTP + TLS encryption (port 443).\n\nMethods: GET (read), POST (send/create), PUT (replace), PATCH (partly update), DELETE, HEAD (headers only).",
      solved: {
        problem: "What do these status codes mean? 200, 301, 404, 403, 500.",
        steps: [
          "200 → OK (2xx = success).",
          "301 → Moved permanently (3xx = redirect).",
          "404 → Not found (4xx = client error).",
          "403 → Forbidden (not allowed).",
          "500 → Internal server error (5xx = server error).",
        ],
        answer: "As above.",
      },
      remember: "1xx info, 2xx success, 3xx redirect, 4xx client error, 5xx server error. HTTP 80, HTTPS 443.",
    },
    {
      simple: "Email uses different protocols for sending and receiving:\n• SMTP (port 25 / 587): SENDS mail — from your app to the server and between servers ('push').\n• POP3 (port 110): DOWNLOADS mail to one device and usually deletes it from the server.\n• IMAP (port 143): keeps mail ON the server and syncs it across phone and laptop.\n• MIME: lets email carry attachments, images and non-English text.",
      solved: {
        problem: "Rahul reads the same email on phone and laptop and both show it as read. Which protocol? Which one sends his reply?",
        steps: [
          "Mail stays on the server and stays in sync across devices → IMAP.",
          "Sending the reply → SMTP.",
        ],
        answer: "IMAP for reading, SMTP for sending.",
      },
      remember: "SMTP = Send Mail To People (push). POP = Pull and delete. IMAP = keep on server.",
    },
    {
      simple: "More application protocols:\n• FTP: transfers files; uses TWO connections — port 21 for commands, port 20 for data.\n• TFTP: very simple FTP over UDP (port 69), no login.\n• Telnet (23): remote login, but sends everything — including passwords — as plain text. Unsafe.\n• SSH (22): the secure, encrypted replacement for Telnet.\n• SNMP (161/162): monitors and manages network devices like routers and printers.",
      solved: {
        problem: "An admin must log in to a remote server safely and later copy a file. Which protocols?",
        steps: [
          "Secure remote login → SSH (port 22), not Telnet (plain text).",
          "Secure file copy → SFTP / SCP, which run over SSH.",
        ],
        answer: "SSH for login, SFTP/SCP over SSH for files.",
      },
      remember: "FTP is 'out-of-band' (separate control connection). TFTP, DNS, DHCP, SNMP use UDP.",
    },
    {
      simple: "If an IP address is a building's address, a port number is the flat number inside it: it tells the computer WHICH program should get the data — web server, mail server, DNS and so on. Well-known services always use the same port numbers (0–1023).\n\nPort questions are free marks — learn the table below. Make flash cards and test yourself daily for a week; group them as shown (20s, 50s/60s, 80, 100s, 443).",
      solved: {
        problem: "Give the port numbers: FTP, SSH, Telnet, SMTP, DNS, DHCP, HTTP, POP3, IMAP, SNMP, HTTPS, RDP.",
        steps: [
          "FTP 20/21, SSH 22, Telnet 23, SMTP 25.",
          "DNS 53, DHCP 67 (server) / 68 (client), TFTP 69, HTTP 80.",
          "POP3 110, IMAP 143, SNMP 161/162, HTTPS 443.",
          "MySQL 3306, RDP 3389.",
        ],
        answer: "As above.",
      },
      remember: "20-21-22-23-25 (FTP, FTP, SSH, Telnet, SMTP), 53 DNS, 67/68 DHCP, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS.",
    },
  ],
};
