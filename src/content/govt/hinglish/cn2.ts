import type { HinglishTopic } from "./types";

export const HL_CN2: Record<string, HinglishTopic> = {
  "cn-datalink": {
    notes: [
      "Kaam: framing, error control, flow control, MAC addressing (48-bit, hex mein likha).",
      "Error detection: parity, checksum, CRC (polynomial division — length ≤ r wale saare burst errors pakadta hai). Error correction: Hamming code mein 2^r ≥ m + r + 1 parity bits chahiye; minimum distance d ⌊(d−1)/2⌋ errors correct aur d−1 detect karta hai.",
      "Multiple access: ALOHA (pure max throughput 18.4% = 1/(2e); slotted 36.8% = 1/e), CSMA/CD (Ethernet; minimum frame size aisa ki transmission time ≥ 2 × propagation time), CSMA/CA (Wi-Fi 802.11).",
      "Ethernet (IEEE 802.3): minimum frame 64 bytes, maximum 1518 bytes, MTU 1500 bytes. Token ring 802.5 hai, Wi-Fi 802.11, Bluetooth 802.15.1.",
      "Switches MAC addresses ko table mein seekhte hain; har switch port apna collision domain hai, jabki router port broadcast domains alag karta hai. VLANs ek switch ko kai broadcast domains mein baant'te hain.",
    ],
    simple: [
      "Data link layer data ko same link par AGLE device tak pahunchata hai (hop to hop). Iske kaam:\n• Framing: packet ko header aur trailer mein lapetna taaki receiver ko pata chale kahan shuru aur kahan khatam (character stuffing / bit stuffing).\n• Error control: kharaab frames pakadna.\n• Flow control: agle device ko data se dubaana nahi.\n• Access control (MAC): decide karna ki shared channel kaun use karega.",
      "Error detection cheque par checksum jaisa hai. Sender data se calculate kiye kuch extra bits jodta hai; receiver dobara calculate karke compare karta hai.\n• Parity: ek extra bit jisse 1s ki ginti even (ya odd) ho jaaye. Kisi bhi single-bit error ko pakadta hai.\n• Checksum: data words jodo, uska complement bhejo.\n• CRC: data ko ek fixed generator polynomial se divide karo (XOR division); remainder bhejo. Bahut strong.\n• Hamming code: single-bit error ko CORRECT bhi kar sakta hai.",
      "Jab kai devices ek channel share karte hain, rules decide karte hain kaun bolega:\n• Pure ALOHA: jab mann ho bolo; collision ho to random wait karke phir try karo. Max efficiency 18.4%.\n• Slotted ALOHA: sirf time slots ki shuruaat mein bolo → max 36.8%.\n• CSMA/CD (wired Ethernet): pehle suno; bolte waqt collision dikhe to ruko aur phir try karo.\n• CSMA/CA (Wi-Fi): collisions ko pehle se bachao (wait + RTS/CTS), kyunki radio par collisions theek se detect nahi hote.",
      "Ethernet (IEEE 802.3) wired LANs ka standard hai. Har network card ka 48-bit MAC address hex mein likha hota hai (jaise 3C:52:82:1A:9F:00) — pehle 24 bits company batate hain.\n\nEthernet frame ka data size 46–1500 bytes; poora frame 64–1518 bytes. Switch seekhta hai kaunsa MAC kis port par hai aur frames sirf wahin bhejta hai. VLAN ek physical switch ko kai alag logical LANs mein baant'ta hai (jaise Finance aur HR ke alag networks).",
      "IEEE (Institute of Electrical and Electronics Engineers) wo rulebooks likhta hai jinse alag-alag companies ke devices saath kaam karte hain — jaise India mein har plug har socket mein fit hota hai. 802 family local networks cover karti hai: wired Ethernet, Wi-Fi, Bluetooth waghaira.\n\nBas number ko technology se match karna hai — pure yaad karne wala topic, aur neeche ki table kuch baar revise karo to aasaan marks.",
    ],
    remember: [
      "Bit stuffing: paanch 1s ke baad ek 0 jodo — taaki flag 01111110 data ke andar kabhi na aaye. Sub-layers: LLC (upar) + MAC (neeche).",
      "(Generator length − 1) zeros jodo. Hamming: r parity bits ke liye 2ʳ ≥ m + r + 1. Hamming distance d: d−1 detect, ⌊(d−1)/2⌋ errors correct.",
      "Pure ALOHA 18.4% (1/2e), slotted 36.8% (1/e). CSMA/CD: min frame = 2 × Tp × bandwidth. CD = wired, CA = wireless.",
      "MAC = 48 bits (6 bytes). IPv4 = 32 bits. Ethernet payload 46–1500 bytes (MTU 1500).",
      "3 = Ethernet, 5 = Token Ring, 11 = Wi-Fi, 15 = Bluetooth, 16 = WiMAX, 1Q = VLAN.",
    ],
  },
  "cn-app": {
    notes: [
      "Ports: FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, TFTP 69, HTTP 80, POP3 110, NTP 123, IMAP 143, SNMP 161, LDAP 389, HTTPS 443, SMTPS 465, RDP 3389.",
      "DNS hierarchy (root → TLD → authoritative servers) se names ko IP addresses mein badalta hai; aam taur par UDP, zone transfers ke liye TCP. Records: A (IPv4), AAAA (IPv6), MX (mail), CNAME (alias), NS, PTR (reverse lookup).",
      "Email: SMTP mail bhejta/push karta hai; POP3 download karta hai (aam taur par server se delete); IMAP mail server par rakhta hai aur folders sync karta hai. MIME attachments aur non-ASCII content allow karta hai.",
      "HTTP stateless hai (cookies/sessions state jodte hain). Methods: GET, POST, PUT, DELETE, HEAD, OPTIONS, PATCH. Status codes: 1xx info, 2xx success (200 OK), 3xx redirect (301, 302), 4xx client error (404 Not Found, 403 Forbidden), 5xx server error (500).",
      "FTP do connections use karta hai: control (21, out-of-band) aur data (20). TFTP bina authentication ke UDP use karta hai.",
    ],
    simple: [
      "DNS Internet ki phone book hai: aap www.sbi.co.in type karte ho, DNS uska IP address dhoondhta hai.\n\nYe ek tree hai: root servers → top-level domains (.com, .in, .org) → domain (sbi.co.in) → host (www).\n\nRecursive query: aapka resolver saara kaam karke final answer deta hai. Iterative query: har server kehta hai 'ab us wale se poochho'.\n\nRecords: A (name → IPv4), AAAA (→ IPv6), CNAME (alias), MX (mail server), NS (name server), PTR (IP → name).",
      "HTTP se browser web server se baat karta hai: browser request bhejta hai (method + URL), server response bhejta hai (status code + page). HTTP stateless hai — har request ke baad aapko bhool jaata hai, isliye websites aapko yaad rakhne ke liye cookies aur sessions use karti hain. HTTPS = HTTP + TLS encryption (port 443).\n\nMethods: GET (padhna), POST (bhejna/banana), PUT (replace), PATCH (thoda update), DELETE, HEAD (sirf headers).",
      "Email bhejne aur paane ke liye alag protocols use karta hai:\n• SMTP (port 25 / 587): mail BHEJTA hai — aapke app se server tak aur servers ke beech ('push').\n• POP3 (port 110): mail ek device par DOWNLOAD karta hai aur aam taur par server se delete kar deta hai.\n• IMAP (port 143): mail server PAR rakhta hai aur phone aur laptop par sync karta hai.\n• MIME: email mein attachments, images aur non-English text bhejne deta hai.",
      "Aur application protocols:\n• FTP: files transfer karta hai; DO connections — commands ke liye port 21, data ke liye port 20.\n• TFTP: UDP par bahut simple FTP (port 69), koi login nahi.\n• Telnet (23): remote login, par sab kuch — passwords bhi — plain text mein bhejta hai. Unsafe.\n• SSH (22): Telnet ka secure, encrypted replacement.\n• SNMP (161/162): routers aur printers jaise network devices ko monitor aur manage karta hai.",
      "Agar IP address building ka address hai, to port number uske andar flat number hai: ye computer ko batata hai data KAUNSE program ko milna chahiye — web server, mail server, DNS waghaira. Well-known services hamesha same port numbers use karti hain (0–1023).\n\nPort wale questions free marks hain — neeche ki table yaad karo. Flash cards banao aur ek hafte roz khud ko test karo; jaise dikhaya hai waise groups banao (20s, 50s/60s, 80, 100s, 443).",
    ],
    remember: [
      "DNS UDP port 53 use karta hai (zone transfers ke liye TCP 53). 13 root server names hain (A–M).",
      "1xx info, 2xx success, 3xx redirect, 4xx client error, 5xx server error. HTTP 80, HTTPS 443.",
      "SMTP = Send Mail To People (push). POP = Pull aur delete. IMAP = server par rakho.",
      "FTP 'out-of-band' hai (alag control connection). TFTP, DNS, DHCP, SNMP UDP use karte hain.",
      "20-21-22-23-25 (FTP, FTP, SSH, Telnet, SMTP), 53 DNS, 67/68 DHCP, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS.",
    ],
  },
  "cn-mobile": {
    notes: [
      "Cellular concept: N cells ke clusters mein frequency reuse, N = i² + ij + j² (1, 3, 4, 7, 9, 12 …); co-channel reuse ratio Q = D/R = √(3N).",
      "Handoff: hard (break-before-make, GSM) vs soft (make-before-break, CDMA).",
      "GSM architecture: Mobile Station (ME + SIM), Base Station Subsystem (BTS + BSC), Network Switching Subsystem (MSC, HLR, VLR, AuC, EIR). GSM TDMA + FDMA use karta hai: 200 kHz carriers, har ek mein 8 time slots.",
      "Generations: 1G analog (AMPS); 2G digital (GSM, CDMA) SMS ke saath; 2.5G GPRS (packet data), 2.75G EDGE; 3G UMTS / WCDMA, HSPA; 4G LTE (all-IP, OFDMA); 5G NR (eMBB, URLLC, mMTC, mmWave, massive MIMO).",
      "WLAN / WPAN: Wi-Fi IEEE 802.11 (CSMA/CA); Bluetooth 802.15.1 (piconet = 1 master + 7 tak active slaves; scatternet piconets ko jodta hai); Zigbee 802.15.4; WiMAX 802.16.",
      "MANET: bina infrastructure ka, khud configure hone wala mobile nodes ka network. Routing: proactive/table-driven (DSDV, OLSR), reactive/on-demand (AODV, DSR), hybrid (ZRP). Mobile IP: home agent, foreign agent, care-of address, tunnelling.",
    ],
    simple: [
      "Mobile networks shehar ko chhote honeycomb jaise cells mein baant'te hain. Door-door ke cells same frequencies dobara use kar sakte hain, isliye thoda sa spectrum bahut saare users ko serve karta hai. Jab aap chalte ho, aapki call agle cell ke tower ko hand over ho jaati hai.",
      "GSM ke teen hisse hain: SIM ke saath aapka phone, tower system (BTS jise BSC control karta hai), aur core switching system (databases ke saath MSC: HLR = aapka permanent home record, VLR = abhi jahan ho wahan ka temporary record, AuC = security keys, EIR = phone IMEI list).",
      "Har generation ne kuch joda: 1G voice (analog), 2G digital voice + SMS, 3G mobile internet, 4G fast all-IP internet, 5G super-fast, bahut kam delay aur massive IoT.",
      "Wi-Fi laptops ko router se jodta hai; Bluetooth paas ke gadgets jodta hai (ek master, 7 tak active slaves). MANET aisa network hai jisme koi tower hi nahi — phones ek dusre ke messages aage pahunchate hain.",
    ],
    remember: [
      "N = i² + ij + j² (1, 3, 4, 7, 9, 12, 13 …). Q = √(3N). Hard handoff (GSM) vs soft handoff (CDMA).",
      "MS = ME + SIM; BSS = BTS + BSC; NSS = MSC, HLR, VLR, AuC, EIR. GSM = FDMA + TDMA, 200 kHz, 8 slots.",
      "2.5G GPRS, 2.75G EDGE, 3G UMTS/WCDMA, 4G LTE (OFDMA, all-IP), 5G NR: eMBB, URLLC, mMTC.",
      "802.11 Wi-Fi, 802.15.1 Bluetooth, 802.15.4 Zigbee, 802.16 WiMAX. Piconet: 1 master + 7 active slaves.",
    ],
  },
};
