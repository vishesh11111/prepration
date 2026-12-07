import type { HinglishTopic } from "./types";

export const HL_CN: Record<string, HinglishTopic> = {
  "cn-models": {
    notes: [
      "OSI (upar→neeche): Application, Presentation, Session, Transport, Network, Data Link, Physical — yaad rakhne ki line 'All People Seem To Need Data Processing'.",
      "PDUs: data (application), segment (transport), packet/datagram (network), frame (data link), bits (physical).",
      "Devices: hub & repeater — physical layer; switch & bridge — data link (MAC addresses); router — network layer (IP addresses); gateway — saare layers / protocol conversion.",
      "TCP/IP model: Application, Transport, Internet, Network Access (Link). Presentation ke kaam (encryption, compression, translation) aur session ke kaam (dialogue control, sync points) application layer mein hote hain.",
      "Topologies: bus, star (central hub/switch chahiye), ring, mesh (full mesh mein n(n−1)/2 links), tree, hybrid.",
      "Transmission modes: simplex (keyboard), half-duplex (walkie-talkie), full-duplex (telephone). Guided media: twisted pair, coaxial, optical fibre; unguided: radio, microwave, infrared.",
      "Area ke hisaab se network types: PAN < LAN < MAN < WAN.",
    ],
    simple: [
      "Network bas computers ka aapas mein judna hai taaki data share ho sake — jaise ghar sadkon se jude hote hain.\n\nSize ke hisaab se: PAN (aapka phone + earbuds, kuch meter), LAN (ek office ya college), MAN (poora shehar), WAN (desh / duniya — Internet).\n\nTopology 'road map' ka shape hai: bus (ek main sadak), star (saare ghar ek central hub se jude — sabse common), ring (ek gola), mesh (har ghar se har ghar tak sadak — bahut reliable, bahut mehenga), tree (levels mein jude stars).",
      "OSI model data bhejne ke kaam ko 7 manzilon mein baant'ta hai, har manzil ka ek kaam. Bhejne wale ke paas data manzilon se NEECHE jaata hai aur receiver ke paas UPAR.\n7 Application – jo app aap use karte ho (browser, email)\n6 Presentation – translation, encryption, compression\n5 Session – baatcheet shuru, manage aur khatam karta hai\n4 Transport – programs ke beech end-to-end delivery (ports), reliability\n3 Network – networks ke paar raasta dhoondhta hai (IP addresses, routers)\n2 Data Link – same link par agle device tak delivery (MAC addresses, switches)\n1 Physical – cable ya hawa par raw bits",
      "TCP/IP wo model hai jo Internet asal mein use karta hai. Ye OSI ki 7 manzilon ko 4 (ya 5) mein daba deta hai:\n• Application (= OSI 5 + 6 + 7)\n• Transport (= 4)\n• Internet (= 3)\n• Network Access / Link (= 2 + 1)\n\nHar layer par 'packet' ka naam alag hai (PDU): Application → data/message, Transport → segment (TCP) ya datagram (UDP), Network → packet, Data link → frame, Physical → bits.",
      "Har network device ek khaas manzil par kaam karta hai:\n• Hub / repeater (Layer 1): signal sabko copy kar deta hai — bewakoof.\n• Bridge / switch (Layer 2): MAC address padhkar frame sirf sahi port par bhejta hai — ek LAN ke andar smart.\n• Router (Layer 3): IP address padhta hai aur ALAG networks ko jodta hai.\n• Gateway (saare layers / 7 tak): bilkul alag protocols ke beech translate karta hai.",
      "Transmission media signals ki 'sadakein' hain: guided (cables — twisted pair, coaxial, optical fibre) aur unguided (hawa — radio, microwave, infrared). Optical fibre light use karta hai: sabse fast, sabse lambi doori, electrical noise ka koi asar nahi.\n\nModes batate hain 'kab kaun bol sakta hai':\n• Simplex: sirf ek taraf (TV broadcast, keyboard → computer).\n• Half-duplex: dono taraf, par ek waqt mein ek (walkie-talkie).\n• Full-duplex: dono taraf ek saath (phone call).",
    ],
    remember: [
      "Mesh links = n(n−1)/2. Star: hub fail to sab fail. Bus: main cable fail to sab fail.",
      "Upar → neeche: 'All People Seem To Need Data Processing' (Application, Presentation, Session, Transport, Network, Data link, Physical).",
      "'Do Some People Fear Birthdays?' = Data, Segment, Packet, Frame, Bits (upar se neeche).",
      "Switch collision domains todta hai; router broadcast domains todta hai. Hub kuch nahi todta.",
      "Fibre = light + total internal reflection; koi electromagnetic interference nahi. Twisted pair: RJ-45 connector.",
    ],
  },
  "cn-ip": {
    notes: [
      "IPv4 = 32 bits. Pehle octet se classes: A 1–126 (/8), B 128–191 (/16), C 192–223 (/24), D 224–239 (multicast), E 240–255 (reserved). 127.x.x.x loopback hai.",
      "Private ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. APIPA: 169.254.0.0/16.",
      "/n subnet mein 2^(32−n) addresses aur 2^(32−n) − 2 usable hosts (network aur broadcast address chhodkar).",
      "Subnet mask /26 = 255.255.255.192 (64 addresses, 62 hosts); /27 = .224 (30 hosts); /28 = .240 (14 hosts); /30 = .252 (2 hosts — point-to-point links).",
      "IPv6 = 128 bits, hex ke 8 groups mein likha jaata hai; broadcast nahi (uski jagah multicast/anycast); header mein checksum nahi.",
      "Routing: distance vector (RIP — hop count, max 15, Bellman-Ford, count-to-infinity problem), link state (OSPF — Dijkstra), path vector (BGP — autonomous systems ke beech).",
      "Helper protocols: ARP (IP → MAC), RARP (MAC → IP), ICMP (errors, ping, traceroute), DHCP (automatic IP, UDP 67/68), NAT (private ↔ public addresses).",
    ],
    simple: [
      "IPv4 address computer ka postal address jaisa hai: 32 bits, 0–255 ke 4 numbers mein likha (jaise 192.168.1.10). Pehla number class batata hai:\n• A: 1–126 (bahut bade networks)\n• B: 128–191\n• C: 192–223 (chhote networks)\n• D: 224–239 (multicast)\n• E: 240–255 (research)\n\nSpecial addresses: 127.x.x.x = loopback ('main khud'); private ranges 10.x.x.x, 172.16–31.x.x, 192.168.x.x (gharon aur offices ke andar use); 169.254.x.x = APIPA (DHCP se jawab nahi mila).",
      "Subnet mask batata hai address ka kaunsa hissa 'gali' (network) hai aur kaunsa 'ghar number' (host). /24 matlab pehle 24 bits network → hosts ke liye 8 bits bache.\n\nSubnet mein hosts = 2^(host bits) − 2 (network address — saare host bits 0 — aur broadcast address — saare host bits 1 — hata dete hain).",
      "Subnet ke addresses nikaalne ke liye 'block size' trick: block size = 256 − (mask ka aakhri non-255 number). Subnets block size ke multiples par shuru hote hain. Network address = start, broadcast = agla start − 1, valid hosts = beech ka sab.",
      "IPv4 ke addresses khatam ho rahe hain (sirf lagbhag 4.3 billion). IPv6 128-bit addresses use karta hai — dharti ke har device ke liye kai guna kaafi.\n\nIPv6 hexadecimal ke 8 groups mein likha jaata hai (2001:0db8:0000:0000:0000:0000:0000:0001), shuru ke zeros hatakar aur zero groups ki EK series ko :: se badalkar chhota hota hai → 2001:db8::1.\n\nFarak: broadcast nahi (multicast/anycast use), simple fixed 40-byte header, header mein checksum nahi, built-in IPsec support, auto-configuration.",
      "IP ke aas-paas ke helper protocols:\n• ARP: 'IP pata hai, MAC kya hai?' (LAN par poochhta hai).\n• RARP: ulta — 'Mera MAC pata hai, mera IP kya hai?' (purana).\n• ICMP: error aur test messages — ping aur traceroute ise use karte hain.\n• DHCP: device judte hi use automatically IP, mask, gateway aur DNS deta hai (Discover → Offer → Request → Acknowledge).\n• NAT: kai private devices ko ek public IP share karne deta hai (aapka home router).",
      "Routers ko best raasta seekhna padta hai. Teen tareeke:\n• Distance vector (RIP): har router apne PADOSIYON ko batata hai use kya pata hai ('main X tak 3 hops mein pahunch sakta hoon'). Simple, badlaav dheere seekhta hai, count-to-infinity problem. RIP max = 15 hops.\n• Link state (OSPF): har router POORA map seekhta hai, phir Dijkstra chalata hai. Fast aur accurate.\n• Path vector (BGP): Internet par bade networks (ISPs) ke BEECH use hota hai; poora path share karta hai.",
    ],
    remember: [
      "A 1–126 | B 128–191 | C 192–223 | D 224–239 | E 240–255. Private: 10/8, 172.16/12, 192.168/16.",
      "Hosts = 2^(32−n) − 2. Last-octet masks: /25 = 128, /26 = 192, /27 = 224, /28 = 240, /29 = 248, /30 = 252.",
      "Block size = 256 − mask octet. Network = block ka sabse bada multiple jo IP se ≤ ho.",
      "IPv4 = 32 bits, 4 decimal octets. IPv6 = 128 bits, 8 hex groups, header 40 bytes, :: sirf ek baar.",
      "DHCP = DORA (Discover, Offer, Request, Ack); UDP 67/68 use karta hai. ARP request = broadcast, ARP reply = unicast.",
      "RIP → distance vector, Bellman-Ford, hop count, max 15. OSPF → link state, Dijkstra. BGP → path vector, ASes ke beech.",
    ],
  },
  "cn-transport": {
    notes: [
      "TCP: connection-oriented, reliable, ordered byte stream, flow + congestion control; 3-way handshake SYN → SYN-ACK → ACK; connection band karne mein FIN/ACK (4 segments).",
      "UDP: connectionless, unreliable, 8-byte header, kam overhead — DNS, DHCP, SNMP, TFTP, VoIP aur video streaming mein use.",
      "TCP header 20–60 bytes ka; sequence numbers bytes ginte hain; flow control ke liye receiver ek window advertise karta hai.",
      "Sliding window: Stop-and-Wait (window 1), Go-Back-N (sender window ≤ 2^m − 1, loss ke baad ka sab dobara bhejo), Selective Repeat (window ≤ 2^(m−1), sirf khoye frames dobara bhejo).",
      "Congestion control: slow start (cwnd har RTT double, ssthresh tak), congestion avoidance (har RTT +1 MSS), timeout par ssthresh = cwnd/2 aur cwnd = 1 MSS; 3 duplicate ACKs ke baad fast retransmit.",
      "Stop-and-Wait ki efficiency = 1 / (1 + 2a), jahan a = propagation delay / transmission delay.",
      "Socket = IP address + port. Well-known ports: 0–1023; registered: 1024–49151; dynamic: 49152–65535.",
    ],
    simple: [
      "IP address computer dhoondhta hai; PORT us computer par program dhoondhta hai (jaise building mein flat number). IP + port = socket.\n\nTCP registered post jaisa hai: pehle connection, har tukde par number, acknowledgement, kho jaaye to dobara, order mein. UDP postcard daalne jaisa hai: koi connection nahi, koi guarantee nahi, par bahut fast — video calls, games, DNS, live streaming ke liye achha.",
      "TCP connection 3-way handshake se kholta hai, phone call jaisa:\n1. Client: 'Hello, baat karein?' (SYN)\n2. Server: 'Haan, sun raha hoon — aap mujhe sun rahe ho?' (SYN + ACK)\n3. Client: 'Haan!' (ACK)\nBand karne mein aam taur par 4 steps (FIN, har side se ACK), kyunki har side apni direction khud band karti hai.",
      "Flow control fast sender ko slow receiver ko dubaane se rokta hai.\n• Stop-and-Wait: ek frame bhejo, uske ACK ka wait karo, phir agla. Simple par time barbaad.\n• Go-Back-N: bina ruke N frames tak bhejo; ek kho jaaye to WO AUR USKE BAAD KE SAB dobara bhejo. Receiver window = 1.\n• Selective Repeat: SIRF khoya frame dobara bhejo; receiver out-of-order frames buffer karta hai.\n\nSequence numbers ke k bits ho to: Go-Back-N window ≤ 2ᵏ − 1; Selective Repeat window ≤ 2ᵏ⁻¹.",
      "Congestion control senders ko SADAK (network) jam karne se rokta hai, sirf receiver ko nahi.\n• Slow start: 1 segment ki window se shuru, har round trip mein DOUBLE (1, 2, 4, 8 …) threshold tak.\n• Congestion avoidance: threshold ke baad har round trip bas +1.\n• Timeout par: threshold = current window ka aadha, window wapas 1.\n• Fast retransmit: 3 duplicate ACKs → missing segment turant dobara bhejo (fast recovery window ko 1 ki jagah aadha karta hai).",
      "Stop-and-Wait ki efficiency = kaam ka data bhejne mein laga time ÷ har frame ka total time.\n\nTransmission time Tt = frame size ÷ bandwidth. Propagation time Tp = doori ÷ signal speed. a = Tp / Tt maano. Tab efficiency = 1 / (1 + 2a). Sliding window se line ko poora busy rakhne ke liye window ≥ 1 + 2a frames chahiye.",
    ],
    remember: [
      "TCP header 20–60 bytes; UDP header fixed 8 bytes. Ports: 0–1023 well-known, 1024–49151 registered, 49152–65535 dynamic.",
      "Kholna = 3 messages (SYN, SYN-ACK, ACK); band karna = 4 (FIN, ACK, FIN, ACK). SYN aur FIN har ek 1 sequence number lete hain.",
      "GBN: sender window 2ᵏ−1, receiver window 1, cumulative ACK. SR: dono windows 2ᵏ⁻¹.",
      "Threshold se neeche → ×2 (exponential). Upar → +1 (linear). Timeout → threshold = cwnd/2, cwnd = 1.",
      "η = 1/(1+2a), a = Tp/Tt. Zaroori window = 1 + 2a. Sequence numbers ke liye bits = ⌈log₂(1+2a)⌉.",
    ],
  },
};
