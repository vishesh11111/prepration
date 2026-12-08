import type { HinglishTopic } from "./types";

/** हिंदी + English (technical terms English में). */
export const HL_CN: Record<string, HinglishTopic> = {
  "cn-models": {
    "notes": [
      "OSI (ऊपर→नीचे): Application, Presentation, Session, Transport, Network, Data Link, Physical — याद रखने की line 'All People Seem To Need Data Processing'.",
      "PDUs: data (application), segment (transport), packet/datagram (network), frame (data link), bits (physical).",
      "Devices: hub & repeater — physical layer; switch & bridge — data link (MAC addresses); router — network layer (IP addresses); gateway — सारे layers / protocol conversion.",
      "TCP/IP model: Application, Transport, Internet, Network Access (Link). Presentation के काम (encryption, compression, translation) और session के काम (dialogue control, sync points) application layer में होते हैं।",
      "Topologies: bus, star (central hub/switch चाहिए), ring, mesh (full mesh में n(n−1)/2 links), tree, hybrid.",
      "Transmission modes: simplex (keyboard), half-duplex (walkie-talkie), full-duplex (telephone). Guided media: twisted pair, coaxial, optical fibre; unguided: radio, microwave, infrared.",
      "Area के हिसाब से network types: PAN < LAN < MAN < WAN."
    ],
    "simple": [
      "Network बस computers का आपस में जुड़ना है ताकि data share हो सके — जैसे घर सड़कों से जुड़े होते हैं।\n\nSize के हिसाब से: PAN (आपका phone + earbuds, कुछ meter), LAN (एक office या college), MAN (पूरा शहर), WAN (देश / दुनिया — Internet).\n\nTopology 'road map' का shape है: bus (एक main सड़क), star (सारे घर एक central hub से जुड़े — सबसे common), ring (एक गोला), mesh (हर घर से हर घर तक सड़क — बहुत reliable, बहुत महँगा), tree (levels में जुड़े stars).",
      "OSI model data भेजने के काम को 7 मंज़िलों में बाँटता है, हर मंज़िल का एक काम। भेजने वाले के पास data मंज़िलों से नीचे जाता है और receiver के पास ऊपर।\n7 Application – जो app आप use करते हो (browser, email)\n6 Presentation – translation, encryption, compression\n5 Session – बातचीत शुरू, manage और ख़त्म करता है\n4 Transport – programs के बीच end-to-end delivery (ports), reliability\n3 Network – networks के पार रास्ता ढूँढता है (IP addresses, routers)\n2 Data Link – same link पर अगले device तक delivery (MAC addresses, switches)\n1 Physical – cable या हवा पर raw bits",
      "TCP/IP वो model है जो Internet असल में use करता है। ये OSI की 7 मंज़िलों को 4 (या 5) में दबा देता है:\n• Application (= OSI 5 + 6 + 7)\n• Transport (= 4)\n• Internet (= 3)\n• Network Access / Link (= 2 + 1)\n\nहर layer पर 'packet' का नाम अलग है (PDU): Application → data/message, Transport → segment (TCP) या datagram (UDP), Network → packet, Data link → frame, Physical → bits.",
      "हर network device एक ख़ास मंज़िल पर काम करता है:\n• Hub / repeater (Layer 1): signal सबको copy कर देता है — बेवक़ूफ़।\n• Bridge / switch (Layer 2): MAC address पढ़कर frame सिर्फ़ सही port पर भेजता है — एक LAN के अंदर smart.\n• Router (Layer 3): IP address पढ़ता है और अलग networks को जोड़ता है।\n• Gateway (सारे layers / 7 तक): बिल्कुल अलग protocols के बीच translate करता है।",
      "Transmission media signals की 'सड़कें' हैं: guided (cables — twisted pair, coaxial, optical fibre) और unguided (हवा — radio, microwave, infrared). Optical fibre light use करता है: सबसे fast, सबसे लंबी दूरी, electrical noise का कोई असर नहीं।\n\nModes बताते हैं 'कब कौन बोल सकता है':\n• Simplex: सिर्फ़ एक तरफ़ (TV broadcast, keyboard → computer).\n• Half-duplex: दोनों तरफ़, पर एक वक़्त में एक (walkie-talkie).\n• Full-duplex: दोनों तरफ़ एक साथ (phone call)."
    ],
    "remember": [
      "Mesh links = n(n−1)/2. Star: hub fail तो सब fail. Bus: main cable fail तो सब fail.",
      "ऊपर → नीचे: 'All People Seem To Need Data Processing' (Application, Presentation, Session, Transport, Network, Data link, Physical).",
      "'दो Some People Fear Birthdays?' = Data, Segment, Packet, Frame, Bits (ऊपर से नीचे).",
      "Switch collision domains तोड़ता है; router broadcast domains तोड़ता है। Hub कुछ नहीं तोड़ता।",
      "Fibre = light + total internal reflection; कोई electromagnetic interference नहीं। Twisted pair: RJ-45 connector."
    ]
  },
  "cn-ip": {
    "notes": [
      "IPv4 = 32 bits. पहले octet से classes: A 1–126 (/8), B 128–191 (/16), C 192–223 (/24), D 224–239 (multicast), E 240–255 (reserved). 127.x.x.x loopback है।",
      "Private ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. APIPA: 169.254.0.0/16.",
      "/n subnet में 2^(32−n) addresses और 2^(32−n) − 2 usable hosts (network और broadcast address छोड़कर).",
      "Subnet mask /26 = 255.255.255.192 (64 addresses, 62 hosts); /27 = .224 (30 hosts); /28 = .240 (14 hosts); /30 = .252 (2 hosts — point-to-point links).",
      "IPv6 = 128 bits, hex के 8 groups में लिखा जाता है; broadcast नहीं (उसकी जगह multicast/anycast); header में checksum नहीं।",
      "Routing: distance vector (RIP — hop count, max 15, Bellman-Ford, count-to-infinity problem), link state (OSPF — Dijkstra), path vector (BGP — autonomous systems के बीच).",
      "Helper protocols: ARP (IP → MAC), RARP (MAC → IP), ICMP (errors, ping, traceroute), DHCP (automatic IP, UDP 67/68), NAT (private ↔ public addresses)."
    ],
    "simple": [
      "IPv4 address computer का postal address जैसा है: 32 bits, 0–255 के 4 numbers में लिखा (जैसे 192.168.1.10). पहला number class बताता है:\n• A: 1–126 (बहुत बड़े networks)\n• B: 128–191\n• C: 192–223 (छोटे networks)\n• D: 224–239 (multicast)\n• E: 240–255 (research)\n\nSpecial addresses: 127.x.x.x = loopback ('main ख़ुद'); private ranges 10.x.x.x, 172.16–31.x.x, 192.168.x.x (घरों और offices के अंदर use); 169.254.x.x = APIPA (DHCP से जवाब नहीं मिला).",
      "Subnet mask बताता है address का कौन-सा हिस्सा 'गली' (network) है और कौन-सा 'घर number' (host). /24 मतलब पहले 24 bits network → hosts के लिए 8 bits बचे।\n\nSubnet में hosts = 2^(host bits) − 2 (network address — सारे host bits 0 — और broadcast address — सारे host bits 1 — हटा देते हैं).",
      "Subnet के addresses निकालने के लिए 'block size' trick: block size = 256 − (mask का आख़िरी non-255 number). Subnets block size के multiples पर शुरू होते हैं। Network address = start, broadcast = अगला start − 1, valid hosts = बीच का सब।",
      "IPv4 के addresses ख़त्म हो रहे हैं (सिर्फ़ लगभग 4.3 billion). IPv6 128-bit addresses use करता है — धरती के हर device के लिए कई गुना काफ़ी।\n\nIPv6 hexadecimal के 8 groups में लिखा जाता है (2001:0db8:0000:0000:0000:0000:0000:0001), शुरू के zeros हटाकर और zero groups की एक series को :: से बदलकर छोटा होता है → 2001:db8::1.\n\nफ़र्क़: broadcast नहीं (multicast/anycast use), simple fixed 40-byte header, header में checksum नहीं, built-in IPsec support, auto-configuration.",
      "IP के आस-पास के helper protocols:\n• ARP: 'IP पता है, MAC क्या है?' (LAN पर पूछता है).\n• RARP: उल्टा — 'मेरा MAC पता है, मेरा IP क्या है?' (पुराना).\n• ICMP: error और test messages — ping और traceroute इसे use करते हैं।\n• DHCP: device जुड़ते ही use automatically IP, mask, gateway और DNS देता है (Discover → Offer → Request → Acknowledge).\n• NAT: कई private devices को एक public IP share करने देता है (आपका home router).",
      "Routers को best रास्ता सीखना पड़ता है। तीन तरीक़े:\n• Distance vector (RIP): हर router अपने पड़ोसियों को बताता है use क्या पता है ('main X तक 3 hops में पहुँच सकता हूँ'). Simple, बदलाव धीरे सीखता है, count-to-infinity problem. RIP max = 15 hops.\n• Link state (OSPF): हर router पूरा map सीखता है, फिर Dijkstra चलाता है। Fast और accurate.\n• Path vector (BGP): Internet पर बड़े networks (ISPs) के बीच use होता है; पूरा path share करता है।"
    ],
    "remember": [
      "A 1–126 | B 128–191 | C 192–223 | D 224–239 | E 240–255. Private: 10/8, 172.16/12, 192.168/16.",
      "Hosts = 2^(32−n) − 2. Last-octet masks: /25 = 128, /26 = 192, /27 = 224, /28 = 240, /29 = 248, /30 = 252.",
      "Block size = 256 − mask octet. Network = block का सबसे बड़ा multiple जो IP से ≤ हो।",
      "IPv4 = 32 bits, 4 decimal octets. IPv6 = 128 bits, 8 hex groups, header 40 bytes, :: सिर्फ़ एक बार।",
      "DHCP = DORA (Discover, Offer, Request, Ack); UDP 67/68 use करता है। ARP request = broadcast, ARP reply = unicast.",
      "RIP → distance vector, Bellman-Ford, hop count, max 15. OSPF → link state, Dijkstra. BGP → path vector, ASes के बीच।"
    ]
  },
  "cn-transport": {
    "notes": [
      "TCP: connection-oriented, reliable, ordered byte stream, flow + congestion control; 3-way handshake SYN → SYN-ACK → ACK; connection बंद करने में FIN/ACK (4 segments).",
      "UDP: connectionless, unreliable, 8-byte header, कम overhead — DNS, DHCP, SNMP, TFTP, VoIP और video streaming में use.",
      "TCP header 20–60 bytes का; sequence numbers bytes गिनते हैं; flow control के लिए receiver एक window advertise करता है।",
      "Sliding window: Stop-and-Wait (window 1), Go-Back-N (sender window ≤ 2^m − 1, loss के बाद का सब दोबारा भेजो), Selective Repeat (window ≤ 2^(m−1), सिर्फ़ खोए frames दोबारा भेजो).",
      "Congestion control: slow start (cwnd हर RTT double, ssthresh तक), congestion avoidance (हर RTT +1 MSS), timeout पर ssthresh = cwnd/2 और cwnd = 1 MSS; 3 duplicate ACKs के बाद fast retransmit.",
      "Stop-and-Wait की efficiency = 1 / (1 + 2a), जहाँ a = propagation delay / transmission delay.",
      "Socket = IP address + port. Well-known ports: 0–1023; registered: 1024–49151; dynamic: 49152–65535."
    ],
    "simple": [
      "IP address computer ढूँढता है; PORT उस computer पर program ढूँढता है (जैसे building में flat number). IP + port = socket.\n\nTCP registered post जैसा है: पहले connection, हर टुकड़े पर number, acknowledgement, खो जाए तो दोबारा, order में। UDP postcard डालने जैसा है: कोई connection नहीं, कोई guarantee नहीं, पर बहुत fast — video calls, games, DNS, live streaming के लिए अच्छा।",
      "TCP connection 3-way handshake से खोलता है, phone call जैसा:\n1. Client: 'Hello, बात करें?' (SYN)\n2. Server: 'हाँ, sun रहा हूँ — आप मुझे sun रहे हो?' (SYN + ACK)\n3. Client: 'हाँ!' (ACK)\nBand करने में आम तौर पर 4 steps (FIN, हर side से ACK), क्योंकि हर side अपनी direction ख़ुद बंद करती है।",
      "Flow control fast sender को slow receiver को डुबाने से रोकता है।\n• Stop-and-Wait: एक frame भेजो, उसके ACK का wait करो, फिर अगला। Simple पर time बर्बाद।\n• Go-Back-N: बिना रुके N frames तक भेजो; एक खो जाए तो वो और उसके बाद के सब दोबारा भेजो। Receiver window = 1.\n• Selective Repeat: सिर्फ़ खोया frame दोबारा भेजो; receiver out-of-order frames buffer करता है।\n\nSequence numbers के k bits हो तो: Go-Back-N window ≤ 2ᵏ − 1; Selective Repeat window ≤ 2ᵏ⁻¹.",
      "Congestion control senders को सड़क (network) जम करने से रोकता है, सिर्फ़ receiver को नहीं।\n• Slow start: 1 segment की window से शुरू, हर round trip में DOUBLE (1, 2, 4, 8 …) threshold तक।\n• Congestion avoidance: threshold के बाद हर round trip बस +1.\n• Timeout पर: threshold = current window का आधा, window वापस 1.\n• Fast retransmit: 3 duplicate ACKs → missing segment तुरंत दोबारा भेजो (fast recovery window को 1 की जगह आधा करता है).",
      "Stop-and-Wait की efficiency = काम का data भेजने में लगा time ÷ हर frame का total time.\n\nTransmission time Tt = frame size ÷ bandwidth. Propagation time Tp = दूरी ÷ signal speed. a = Tp / Tt मानो। Tab efficiency = 1 / (1 + 2a). Sliding window से line को पूरा busy रखने के लिए window ≥ 1 + 2a frames चाहिए।"
    ],
    "remember": [
      "TCP header 20–60 bytes; UDP header fixed 8 bytes. Ports: 0–1023 well-known, 1024–49151 registered, 49152–65535 dynamic.",
      "खोलना = 3 messages (SYN, SYN-ACK, ACK); बंद करना = 4 (FIN, ACK, FIN, ACK). SYN और FIN हर एक 1 sequence number लेते हैं।",
      "GBN: sender window 2ᵏ−1, receiver window 1, cumulative ACK. SR: दोनों windows 2ᵏ⁻¹.",
      "Threshold से नीचे → ×2 (exponential). ऊपर → +1 (linear). Timeout → threshold = cwnd/2, cwnd = 1.",
      "η = 1/(1+2a), a = Tp/Tt. ज़रूरी window = 1 + 2a. Sequence numbers के लिए bits = ⌈log₂(1+2a)⌉."
    ]
  }
};
