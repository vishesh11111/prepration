import type { HinglishTopic } from "./types";

/** हिंदी + English (technical terms English में). */
export const HL_CN2: Record<string, HinglishTopic> = {
  "cn-datalink": {
    "notes": [
      "काम: framing, error control, flow control, MAC addressing (48-bit, hex में लिखा).",
      "Error detection: parity, checksum, CRC (polynomial division — length ≤ r वाले सारे burst errors पकड़ता है). Error correction: Hamming code में 2^r ≥ m + r + 1 parity bits चाहिए; minimum distance d ⌊(d−1)/2⌋ errors correct और d−1 detect करता है।",
      "Multiple access: ALOHA (pure max throughput 18.4% = 1/(2e); slotted 36.8% = 1/e), CSMA/CD (Ethernet; minimum frame size ऐसा की transmission time ≥ 2 × propagation time), CSMA/CA (Wi-Fi 802.11).",
      "Ethernet (IEEE 802.3): minimum frame 64 bytes, maximum 1518 bytes, MTU 1500 bytes. Token ring 802.5 है, Wi-Fi 802.11, Bluetooth 802.15.1.",
      "Switches MAC addresses को table में सीखते हैं; हर switch port अपना collision domain है, जबकि router port broadcast domains अलग करता है। VLANs एक switch को कई broadcast domains में बाँटते हैं।"
    ],
    "simple": [
      "Data link layer data को same link पर अगले device तक पहुँचाता है (hop to hop). इसके काम:\n• Framing: packet को header और trailer में लपेटना ताकि receiver को पता चले कहाँ शुरू और कहाँ ख़त्म (character stuffing / bit stuffing).\n• Error control: ख़राब frames पकड़ना।\n• Flow control: अगले device को data से डुबाना नहीं।\n• Access control (MAC): decide करना की shared channel कौन use करेगा।",
      "Error detection cheque पर checksum जैसा है। Sender data से calculate किए कुछ extra bits जोड़ता है; receiver दोबारा calculate करके compare करता है।\n• Parity: एक extra bit जिससे 1s की गिनती even (या odd) हो जाए। किसी भी single-bit error को पकड़ता है।\n• Checksum: data words जोड़ो, उसका complement भेजो।\n• CRC: data को एक fixed generator polynomial से divide करो (XOR division); remainder भेजो। बहुत strong.\n• Hamming code: single-bit error को CORRECT भी कर सकता है।",
      "जब कई devices एक channel share करते हैं, rules decide करते हैं कौन बोलेगा:\n• Pure ALOHA: जब मन हो बोलो; collision हो तो random wait करके फिर try करो। Max efficiency 18.4%.\n• Slotted ALOHA: सिर्फ़ time slots की शुरुआत में बोलो → max 36.8%.\n• CSMA/CD (wired Ethernet): पहले सुनो; बोलते वक़्त collision दिखे तो रुको और फिर try करो।\n• CSMA/CA (Wi-Fi): collisions को पहले से बचाओ (wait + RTS/CTS), क्योंकि radio पर collisions ठीक से detect नहीं होते।",
      "Ethernet (IEEE 802.3) wired LANs का standard है। हर network card का 48-bit MAC address hex में लिखा होता है (जैसे 3C:52:82:1A:9F:00) — पहले 24 bits company बताते हैं।\n\nEthernet frame का data size 46–1500 bytes; पूरा frame 64–1518 bytes. Switch सीखता है कौन-सा MAC किस port पर है और frames सिर्फ़ वहीं भेजता है। VLAN एक physical switch को कई अलग logical LANs में बाँटता है (जैसे Finance और HR के अलग networks).",
      "IEEE (Institute of Electrical and Electronics Engineers) वो rulebooks लिखता है जिनसे अलग-अलग companies के devices साथ काम करते हैं — जैसे India में हर plug हर socket में fit होता है। 802 family local networks cover करती है: wired Ethernet, Wi-Fi, Bluetooth वग़ैरह।\n\nबस number को technology से match करना है — pure याद करने वाला topic, और नीचे की table कुछ बार revise करो तो आसान marks."
    ],
    "remember": [
      "Bit stuffing: पाँच 1s के बाद एक 0 जोड़ो — ताकि flag 01111110 data के अंदर कभी न आए। Sub-layers: LLC (ऊपर) + MAC (नीचे).",
      "(Generator length − 1) zeros जोड़ो। Hamming: r parity bits के लिए 2ʳ ≥ m + r + 1. Hamming distance d: d−1 detect, ⌊(d−1)/2⌋ errors correct.",
      "Pure ALOHA 18.4% (1/2e), slotted 36.8% (1/e). CSMA/CD: min frame = 2 × Tp × bandwidth. CD = wired, CA = wireless.",
      "MAC = 48 bits (6 bytes). IPv4 = 32 bits. Ethernet payload 46–1500 bytes (MTU 1500).",
      "3 = Ethernet, 5 = Token Ring, 11 = Wi-Fi, 15 = Bluetooth, 16 = WiMAX, 1Q = VLAN."
    ]
  },
  "cn-app": {
    "notes": [
      "Ports: FTP 20/21, SSH 22, Telnet 23, SMTP 25, DNS 53, DHCP 67/68, TFTP 69, HTTP 80, POP3 110, NTP 123, IMAP 143, SNMP 161, LDAP 389, HTTPS 443, SMTPS 465, RDP 3389.",
      "DNS hierarchy (root → TLD → authoritative servers) से names को IP addresses में बदलता है; आम तौर पर UDP, zone transfers के लिए TCP. Records: A (IPv4), AAAA (IPv6), MX (mail), CNAME (alias), NS, PTR (reverse lookup).",
      "Email: SMTP mail भेजता/push करता है; POP3 download करता है (आम तौर पर server से delete); IMAP mail server पर रखता है और folders sync करता है। MIME attachments और non-ASCII content allow करता है।",
      "HTTP stateless है (cookies/sessions state जोड़ते हैं). Methods: GET, POST, PUT, DELETE, HEAD, OPTIONS, PATCH. Status codes: 1xx info, 2xx success (200 OK), 3xx redirect (301, 302), 4xx client error (404 Not Found, 403 Forbidden), 5xx server error (500).",
      "FTP दो connections use करता है: control (21, out-of-band) और data (20). TFTP बिना authentication के UDP use करता है।"
    ],
    "simple": [
      "DNS Internet की phone book है: आप www.sbi.co.in type करते हो, DNS उसका IP address ढूँढता है।\n\nये एक tree है: root servers → top-level domains (.com, .in, .org) → domain (sbi.co.in) → host (www).\n\nRecursive query: आपका resolver सारा काम करके final answer देता है। Iterative query: हर server कहता है 'अब उस वाले से पूछो'.\n\nRecords: A (name → IPv4), AAAA (→ IPv6), CNAME (alias), MX (mail server), NS (name server), PTR (IP → name).",
      "HTTP से browser web server से बात करता है: browser request भेजता है (method + URL), server response भेजता है (status code + page). HTTP stateless है — हर request के बाद आपको भूल जाता है, इसलिए websites आपको याद रखने के लिए cookies और sessions use करती हैं। HTTPS = HTTP + TLS encryption (port 443).\n\nMethods: GET (पढ़ना), POST (भेजना/बनाना), PUT (replace), PATCH (थोड़ा update), DELETE, HEAD (सिर्फ़ headers).",
      "Email भेजने और पाने के लिए अलग protocols use करता है:\n• SMTP (port 25 / 587): mail भेजता है — आपके app से server तक और servers के बीच ('push').\n• POP3 (port 110): mail एक device पर DOWNLOAD करता है और आम तौर पर server से delete कर देता है।\n• IMAP (port 143): mail server पर रखता है और phone और laptop पर sync करता है।\n• MIME: email में attachments, images और non-English text भेजने देता है।",
      "और application protocols:\n• FTP: files transfer करता है; DO connections — commands के लिए port 21, data के लिए port 20.\n• TFTP: UDP पर बहुत simple FTP (port 69), कोई login नहीं।\n• Telnet (23): remote login, पर सब कुछ — passwords भी — plain text में भेजता है। Unsafe.\n• SSH (22): Telnet का secure, encrypted replacement.\n• SNMP (161/162): routers और printers जैसे network devices को monitor और manage करता है।",
      "अगर IP address building का address है, तो port number उसके अंदर flat number है: ये computer को बताता है data कौन-से program को मिलना चाहिए — web server, mail server, DNS वग़ैरह। Well-known services हमेशा same port numbers use करती हैं (0–1023).\n\nPort वाले questions free marks हैं — नीचे की table याद करो। Flash cards बनाओ और एक हफ़्ते रोज़ ख़ुद को test करो; जैसे दिखाया है वैसे groups बनाओ (20s, 50s/60s, 80, 100s, 443)."
    ],
    "remember": [
      "DNS UDP port 53 use करता है (zone transfers के लिए TCP 53). 13 root server names हैं (A–M).",
      "1xx info, 2xx success, 3xx redirect, 4xx client error, 5xx server error. HTTP 80, HTTPS 443.",
      "SMTP = Send Mail To People (push). POP = Pull और delete. IMAP = server पर रखो।",
      "FTP 'out-of-band' है (अलग control connection). TFTP, DNS, DHCP, SNMP UDP use करते हैं।",
      "20-21-22-23-25 (FTP, FTP, SSH, Telnet, SMTP), 53 DNS, 67/68 DHCP, 80 HTTP, 110 POP3, 143 IMAP, 443 HTTPS."
    ]
  },
  "cn-mobile": {
    "notes": [
      "Cellular concept: N cells के clusters में frequency reuse, N = i² + ij + j² (1, 3, 4, 7, 9, 12 …); co-channel reuse ratio Q = D/R = √(3N).",
      "Handoff: hard (break-before-make, GSM) vs soft (make-before-break, CDMA).",
      "GSM architecture: Mobile Station (ME + SIM), Base Station Subsystem (BTS + BSC), Network Switching Subsystem (MSC, HLR, VLR, AuC, EIR). GSM TDMA + FDMA use करता है: 200 kHz carriers, हर एक में 8 time slots.",
      "Generations: 1G analog (AMPS); 2G digital (GSM, CDMA) SMS के साथ; 2.5G GPRS (packet data), 2.75G EDGE; 3G UMTS / WCDMA, HSPA; 4G LTE (all-IP, OFDMA); 5G NR (eMBB, URLLC, mMTC, mmWave, massive MIMO).",
      "WLAN / WPAN: Wi-Fi IEEE 802.11 (CSMA/CA); Bluetooth 802.15.1 (piconet = 1 master + 7 तक active slaves; scatternet piconets को जोड़ता है); Zigbee 802.15.4; WiMAX 802.16.",
      "MANET: बिना infrastructure का, ख़ुद configure होने वाला mobile nodes का network. Routing: proactive/table-driven (DSDV, OLSR), reactive/on-demand (AODV, DSR), hybrid (ZRP). Mobile IP: home agent, foreign agent, care-of address, tunnelling."
    ],
    "simple": [
      "Mobile networks शहर को छोटे honeycomb जैसे cells में बाँटते हैं। दूर-दूर के cells same frequencies दोबारा use कर सकते हैं, इसलिए थोड़ा सा spectrum बहुत सारे users को serve करता है। जब आप चलते हो, आपकी call अगले cell के tower को hand over हो जाती है।",
      "GSM के तीन हिस्से हैं: SIM के साथ आपका phone, tower system (BTS जिसे BSC control करता है), और core switching system (databases के साथ MSC: HLR = आपका permanent home record, VLR = अभी जहाँ हो वहाँ का temporary record, AuC = security keys, EIR = phone IMEI list).",
      "हर generation ने कुछ जोड़ा: 1G voice (analog), 2G digital voice + SMS, 3G mobile internet, 4G fast all-IP internet, 5G super-fast, बहुत कम delay और massive IoT.",
      "Wi-Fi laptops को router से जोड़ता है; Bluetooth पास के gadgets जोड़ता है (एक master, 7 तक active slaves). MANET ऐसा network है जिसमें कोई tower ही नहीं — phones एक दूसरे के messages आगे पहुँचाते हैं।"
    ],
    "remember": [
      "N = i² + ij + j² (1, 3, 4, 7, 9, 12, 13 …). Q = √(3N). Hard handoff (GSM) vs soft handoff (CDMA).",
      "MS = ME + SIM; BSS = BTS + BSC; NSS = MSC, HLR, VLR, AuC, EIR. GSM = FDMA + TDMA, 200 kHz, 8 slots.",
      "2.5G GPRS, 2.75G EDGE, 3G UMTS/WCDMA, 4G LTE (OFDMA, all-IP), 5G NR: eMBB, URLLC, mMTC.",
      "802.11 Wi-Fi, 802.15.1 Bluetooth, 802.15.4 Zigbee, 802.16 WiMAX. Piconet: 1 master + 7 active slaves."
    ]
  }
};
