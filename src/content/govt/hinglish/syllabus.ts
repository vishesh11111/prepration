import type { HinglishTopic } from "./types";

/** हिंदी + English for the full-syllabus chapters (technical terms English में). */
export const HL_SYLLABUS: Record<string, HinglishTopic> = {
  "coa-arith": {
    "notes": [
      "Codes: BCD (8421) हर decimal digit को 4 bits में रखता है; Excess-3 = BCD + 3 (self-complementing); Gray code में लगातार values के बीच सिर्फ़ एक bit बदलता है (binary → Gray: g = b ⊕ (b >> 1)).",
      "Error detection/correction: parity odd number of bit errors पकड़ता है; Hamming distance d से d − 1 errors detect और ⌊(d − 1)/2⌋ errors correct होते हैं; Hamming code को r check bits चाहिए जहाँ 2^r ≥ m + r + 1.",
      "n-bit 2's complement range −2^(n−1) … 2^(n−1) − 1. Signed addition में overflow तब होता है जब same sign के दो numbers का result उल्टे sign का आए (carry into MSB ≠ carry out of MSB).",
      "IEEE 754 single precision: 1 sign + 8 exponent (bias 127) + 23 fraction bits; double: 1 + 11 (bias 1023) + 52. Value = (−1)^s × 1.f × 2^(E − bias). E = 0 → zero/denormal; E = सारे 1s → ∞ (f = 0) या NaN.",
      "Booth's algorithm signed 2's complement numbers multiply करता है: (Q0, Q−1) देखो: 10 → M subtract, 01 → M add, 00/11 → सिर्फ़ arithmetic shift right. 1s की लंबी runs में additions कम हो जाते हैं।",
      "Ripple-carry adder का delay n के साथ linear बढ़ता है; carry look-ahead adder generate Gi = AiBi और propagate Pi = Ai ⊕ Bi से सारे carries parallel में निकलता है (Ci+1 = Gi + PiCi)."
    ],
    "simple": [
      "Computer सब कुछ 0 और 1 में रखता है, पर एक ही number की अलग-अलग 'भाषाएँ' होती हैं। BCD हर decimal digit को अलग 4 bits में लिखता है (जैसे phone number digit by digit लिखना). Gray code एक ऐसा counting order है जिसमें हर step पर सिर्फ़ एक bit बदलता है — जैसे एक सावधान घड़ी जो कभी दो सुई एक साथ नहीं कुदाती।\n\nErrors पकड़ने के लिए extra bits जोड़ते हैं। Parity bit bus में log गिनने जैसा है: गिनती ग़लत हो तो कोई ग़ायब है। Hamming code कुछ check bits जोड़ता है ताकि receiver एक ग़लत bit को सिर्फ़ पकड़े ही नहीं, ठीक भी कर दे।",
      "Negative numbers के लिए एक trick चाहिए। 2's complement car के odometer जैसा है: 0000 से एक step पीछे जाओ तो 9999 दिखता है — binary में 0000 से एक step पीछे 1111 है, जिसका मतलब −1 है। Is trick से वही adder circuit addition और subtraction दोनों करता है।\n\nOverflow 7-litre की bottle में 9 litre डालने जैसा है — answer fit नहीं होता। ये सिर्फ़ तब होता है जब same sign के दो numbers जोड़ने पर result का sign 'पलट' जाए।",
      "Floating point binary में scientific notation है: 6.5 = 1.101 × 2². Computer तीन हिस्से रखता है — sign, power (exponent) और point के बाद के digits (fraction). Negative exponents से बचने के लिए exponent में एक fixed 'bias' जोड़ता है (single precision में 127).",
      "Booth's algorithm multiply करने का एक smart shortcut है: multiplier के हर 1 के लिए number जोड़ने की जगह, 1s की run के end पर एक बार जोड़ता है और start पर एक बार घटाता है — जैसे ₹999 सिक्के गिन-गिन कर देने की जगह ₹1000 − ₹1 देना।",
      "Hardware में division long division जैसा है: shift करो, subtract करके देखो, और result negative हो जाए तो वापस लो (restore) और quotient में 0 लिखो। Non-restoring division time बचाने के लिए ये वापस-लेना छोड़ देता है।\n\nRipple-carry adder में हर bit पिछले bit के carry का wait करती है — जैसे लोगों की line bucket आगे बढ़ाती है। Carry look-ahead adder extra logic से सारे carries एक साथ निकल लेता है, इसलिए बहुत तेज़ है।"
    ],
    "remember": [
      "Gray = b ⊕ (b >> 1). Detect d − 1, correct ⌊(d − 1)/2⌋. Hamming: 2^r ≥ m + r + 1.",
      "2's comp = invert + 1. Range −2^(n−1) … 2^(n−1) − 1. Overflow = carry-in(MSB) ⊕ carry-out(MSB).",
      "Single: 1 + 8 + 23, bias 127. Double: 1 + 11 + 52, bias 1023. E सारे 1s → ∞/NaN; E = 0 → 0/denormal.",
      "Booth pair (Q0, Q−1): 10 → A − M, 01 → A + M, 00/11 → shift. फिर arithmetic shift right.",
      "CLA: G = A·B, P = A ⊕ B, Ci+1 = Gi + Pi·Ci. Ripple delay ∝ n; CLA delay ≈ हर block में constant."
    ]
  },
  "coa-micro": {
    "notes": [
      "Register transfer language (RTL): R2 ← R1 मतलब R1 को R2 में copy करो; P: R2 ← R1 transfer सिर्फ़ तब जब control condition P = 1 हो। n bits के k registers वाले common bus को n multiplexers of k × 1 चाहिए (log2 k select lines).",
      "Micro-operations: arithmetic (add, subtract, increment), logic (AND, OR, XOR, complement — selective set/clear/mask के लिए), shift (logical, circular, arithmetic — arithmetic right shift sign bit रखता है).",
      "Mano का basic computer: 16-bit instructions (1 I-bit + 3-bit opcode + 12-bit address), 4096 words memory; registers AC, DR, AR, PC, IR, TR, INPR, OUTR; memory-reference (AND, ADD, LDA, STA, BUN, BSA, ISZ), register-reference और I/O instructions; I = 1 मतलब indirect address.",
      "Microprogrammed control microinstructions को control memory (ROM) में रखता है; CAR address रखता है, CDR microinstruction. Horizontal microcode: लंबे words, कम decoding, ज़्यादा parallelism; vertical: छोटे encoded fields, decoders चाहिए। Hardwired control तेज़ है; microprogrammed बदलना आसान है।",
      "Stack organisation: zero-address instructions (PUSH, POP, ADD) stack के top पर काम करती हैं; expressions postfix में evaluate होते हैं। Instruction formats: three-, two-, one- (accumulator) और zero-address.",
      "8085: 8-bit CPU, 16-bit address bus (64 KB), multiplexed AD0–AD7, registers A, B, C, D, E, H, L, SP, PC, flags S, Z, AC, P, CY; interrupts TRAP (non-maskable, सबसे ऊपर), RST 7.5, 6.5, 5.5, INTR. 8086: 16-bit CPU, 20-bit address (1 MB), BIU + EU 6-byte prefetch queue के साथ, segment registers CS, DS, SS, ES; physical address = segment × 16 + offset."
    ],
    "simple": [
      "CPU के अंदर data registers के बीच ऐसे चलता है जैसे post office में parcels एक counter से दूसरे counter जाते हैं। Register transfer language designers का shorthand है: R2 ← R1 मतलब 'R1 counter का parcel R2 counter पर copy करो'. Common bus वो एक conveyor belt है जो सब share करते हैं; multiplexers decide करते हैं किसका parcel belt पर जाएगा।",
      "Micro-operations वो सबसे छोटे काम हैं जो CPU एक tick में करता है: add, AND, shift वग़ैरह। Logic operations stencil जैसे हैं: 0 के साथ AND bits मिटाता है (clear), 1 के साथ OR bits रँगता है (set), 1 के साथ XOR उन्हें पलट देता है। Left shift number को double करता है, right shift आधा।",
      "Mano का basic computer असली CPU का एक खिलौना model है: 16-bit instruction बताती है क्या करना है (opcode), data कहाँ है (address), और वो address असली है या उसका pointer (I bit). CPU बार-बार करता है: instruction लाओ, decode करो, operand लाओ, execute करो।",
      "Control unit orchestra का conductor है। Hardwired control unit ऐसा conductor है जिसे हर move याद है — बहुत तेज़ पर नया गाना नहीं सीख सकता। Microprogrammed control unit एक छोटी songbook (control memory) से moves पढ़ता है — धीमा, पर book बदल सकते हो।",
      "Instructions तीन, दो, एक या zero addresses ले सकती हैं। Zero-address machine plates के ढेर जैसा stack use करती है: PUSH ऊपर value रखता है, ADD ऊपर की दो निकाल कर जोड़ता है और answer वापस रखता है। ये बिल्कुल postfix evaluation है।",
      "8085 एक छोटा 8-bit दिमाग़ है जो 64 KB address कर सकता है; 8086 उसका 16-bit बड़ा भाई है जो segments से 1 MB address करता है — जैसे 'building 2000, flat 50' कहना। 8086 execute करते वक़्त आने वाली instructions को 6-byte queue में पहले से ले आता है, pipelining का शुरुआती रूप।"
    ],
    "remember": [
      "k registers × n bits bus पर → n MUXes of k × 1 (log2 k select lines).",
      "Mask = AND (clear), set = OR, flip = XOR. Arithmetic right shift sign bit रखता है।",
      "16-bit instr = I(1) + opcode(3) + address(12). Memory 4096 × 16. I = 1 → indirect.",
      "Hardwired: तेज़, rigid, RISC. Microprogrammed: flexible, धीमा, CISC. Horizontal = wide; vertical = encoded.",
      "Zero-address = stack = postfix. One-address = accumulator. कम addresses → ज़्यादा instructions, हर एक छोटी।",
      "8085: 16-bit address (64 KB), TRAP सबसे ऊपर & non-maskable. 8086: 20-bit address (1 MB), PA = seg × 16 + offset, 6-byte queue."
    ]
  },
  "coa-parallel": {
    "notes": [
      "Memory interfacing: 2^k words वाले chip को k address lines चाहिए; m-word chips से M-word memory बनाने के लिए M/m chips (× width factor) और high-order address bits पर decoder चाहिए। ROM types: PROM, EPROM (UV erase), EEPROM, flash.",
      "Associative (content-addressable) memory word को content से parallel में ढूँढती है — तेज़ पर महँगी; TLBs और fully associative caches में use. Memory interleaving लगातार addresses को modules में बाँटता है ताकि accesses overlap हों।",
      "Asynchronous data transfer: strobe (एक control line — कोई confirmation नहीं) vs handshaking (दो lines: data valid + data accepted). Priority interrupt: polling (software), daisy chaining (serial hardware, CPU के सबसे पास वाला device सबसे ऊपर), priority encoder के साथ parallel priority.",
      "Flynn's taxonomy: SISD (uniprocessor), SIMD (vector/array processors, GPUs), MISD (rare), MIMD (multiprocessors, multicore). Amdahl's law: speed-up = 1 / ((1 − f) + f/p), जहाँ f parallel fraction है।",
      "Multiprocessor interconnection: time-shared common bus, multiport memory, crossbar switch (n² cross-points), multistage networks (omega), hypercube (n = 2^d nodes, हर एक के d links). Tightly coupled = shared memory; loosely coupled = distributed memory.",
      "Cache coherence: write-invalidate vs write-update protocols; snooping (bus-based) vs directory-based; MESI states — Modified, Exclusive, Shared, Invalid."
    ],
    "simple": [
      "Memory chips छोटी notebooks जैसी हैं; बड़ा register बनाने के लिए कई notebooks अगल-बगल जोड़ते हो (चौड़ी pages के लिए) और ऊपर-नीचे रखते हो (ज़्यादा pages के लिए), और decoder चुनता है कौन-सी notebook खोलनी है। Associative memory ऐसी notebook है जिसे page number की जगह content से ढूँढते हो ('Ravi ढूँढो') — हर page एक साथ check होता है।",
      "Devices CPU से धीमे होते हैं, इसलिए interface के through बात करते हैं। Strobe में sender बस चिल्लाता है 'data ready!' और उम्मीद करता है; handshaking में receiver जवाब देता है 'मिल गया!'. जब कई devices एक साथ हाथ उठाते हैं, daisy chaining CPU के सबसे पास बैठे वाले को पहले serve करती है — जैसे line जिसमें token आगे-आगे जाता है।",
      "Parallel processing मतलब बहुत हाथ मिलकर काम हल्का करना। SIMD एक drill sergeant है जो पूरी line के सैनिकों को एक ही command देता है (GPUs, vector processors); MIMD ऐसी team है जिसमें हर member अलग काम करता है (multicore CPUs). Amdahl's law याद दिलाता है कि काम का जो हिस्सा सिर्फ़ एक इंसान कर सकता है वही पूरी team की speed limit करता है।",
      "जब कई processors memory share करते हैं, हर एक popular data की अपनी copy (cache) रखता है। अगर एक processor अपनी copy बदले तो बाक़ी को बताना पड़ता है, वरना वो पुरानी value पढ़ेंगे — जैसे group chat जिसमें एक इंसान meeting का time update करे और सबको refresh करना पड़े। MESI जैसे cache-coherence protocols ये अपने आप करते हैं।"
    ],
    "remember": [
      "Chips = (words needed / words per chip) × (width needed / chip width). CAM = content से search (TLB).",
      "Strobe = 1 line (कोई acknowledgement नहीं); handshake = 2 lines. Daisy chain: सबसे पास वाला device = सबसे ऊपर priority.",
      "Amdahl: S = 1 / ((1 − f) + f/p); max S = 1/(1 − f). SIMD = vector/GPU, MIMD = multiprocessor.",
      "Crossbar = n × m switches. Hypercube 2^d nodes, हर एक के d links. MESI = Modified, Exclusive, Shared, Invalid."
    ]
  },
  "cn-physical": {
    "notes": [
      "Nyquist (noiseless channel): max bit rate = 2 × B × log2 L (B = bandwidth Hz में, L = signal levels). Shannon (noisy channel): capacity C = B × log2(1 + S/N), S/N ratio की तरह (SNR dB में = 10 log10 S/N).",
      "Bit rate = baud rate × bits per signal element. Transmission delay = L/R (packet length / bandwidth); propagation delay = d/v (distance / signal speed, cable में ≈ 2 × 10^8 m/s). Bandwidth–delay product = R × propagation delay.",
      "Stop-and-wait efficiency η = 1/(1 + 2a) जहाँ a = Tp/Tt; throughput = η × bandwidth. Total delay = transmission + propagation + queuing + processing.",
      "Line coding: NRZ-L, NRZ-I, Manchester (हर bit के बीच में transition — self-clocking, 10 Mbps Ethernet में), differential Manchester (Token Ring), AMI/bipolar. Block coding 4B/5B; PCM analog voice को digitise करता है (सबसे ऊँची frequency के ≥ 2 गुना पर sampling).",
      "Modulation: ASK, FSK, PSK, QAM (amplitude + phase). Multiplexing: FDM (frequency slots, analog), TDM (time slots, synchronous/statistical), WDM (fibre में light की wavelengths). Spread spectrum: FHSS (frequencies बदलना, Bluetooth) और DSSS (chipping code, Wi-Fi 802.11b).",
      "Switching: circuit switching (पहले dedicated path set होता है — telephone), packet switching (datagram — हर packet अलग route होता है, IP; virtual circuit — path set होता है, packets उसी पर चलते हैं, ATM/MPLS), message switching (पूरे messages store-and-forward)."
    ],
    "simple": [
      "Channel एक सड़क जैसा है: bandwidth उसकी चौड़ाई है। Nyquist बताता है एक बिल्कुल smooth सड़क कितनी cars (bits) ले जा सकती है अगर हर car L रंगों में से एक हो। Shannon असली ज़िंदगी के गड्ढे (noise) जोड़ता है: noise के साथ असली maximum B × log2(1 + S/N) है, चाहे कितने भी smart हो।",
      "दो delays सबसे ज़रूरी हैं। Transmission delay सारे bits दरवाज़े से बाहर धकेलने का time है (packet size ÷ link की speed). Propagation delay सड़क पर सफ़र का time है (distance ÷ signal speed). Stop-and-wait जवाब के इंतज़ार में time बर्बाद करता है, इसलिए जब सड़क packet के मुक़ाबले लंबी हो तो efficiency गिर जाती है।",
      "Line coding बताती है bits wire पर voltage की तरह कैसे 'draw' होते हैं। Manchester हर bit के बीच में एक change डालता है, दिल की धड़कन जैसा, ताकि receiver कभी rhythm न खोए। Modulation बताता है bits radio wave पर कैसे सवार होते हैं: उसकी loudness (ASK), pitch (FSK), timing (PSK), या loudness + timing दोनों (QAM) बदलो।",
      "Multiplexing एक सड़क को बहुत drivers में बाँटना है: FDM हर driver को अलग lane (frequency) देता है, TDM हर driver को time में बारी देता है, WDM fibre में हर driver को light का अलग रंग देता है। Spread spectrum message को बहुत frequencies पर फैलाकर फुसफुसाना जैसा है ताकि जम या overhear करना मुश्किल हो।",
      "Circuit switching private train book करने जैसा है — काम ख़त्म होने तक पूरा track आपका (telephone calls). Packet switching courier से parcels भेजने जैसा है — हर parcel अपना रास्ता ढूँढता है (datagram, Internet) या सारे parcels पहले तय किए रास्ते पर चलते हैं (virtual circuit). Message switching हर stop पर पूरे message का इंतज़ार करके आगे बढ़ती है।"
    ],
    "remember": [
      "Nyquist = 2B log2 L (no noise). Shannon = B log2(1 + S/N) (noise). dB → ratio: 10^(dB/10).",
      "Tt = L/R, Tp = d/v, a = Tp/Tt, η(stop-and-wait) = 1/(1 + 2a), BDP = R × Tp.",
      "Manchester = mid-bit transition, self-clocking, 2× bandwidth. PCM voice = 8000 × 8 = 64 kbps. QAM-N हर symbol में log2 N bits.",
      "FDM = frequency, TDM = time, WDM = light के रंग। FHSS = hopping (Bluetooth), DSSS = chipping code (Wi-Fi b).",
      "Circuit = reserved path, reorder नहीं। Datagram = independent routes, reorder हो सकता है (IP). Virtual circuit = setup + same path (ATM, MPLS)."
    ]
  },
  "cn-advanced": {
    "notes": [
      "HDLC: bit-oriented protocol, flag 01111110 और bit stuffing (लगातार पाँच 1s के बाद 0 डालो); frame types I (information), S (supervisory), U (unnumbered); modes NRM और ABM. PPP: byte-oriented, escape 0x7D के साथ byte stuffing, link setup के लिए LCP और network-layer setup के लिए NCP (IPCP), PAP/CHAP authentication.",
      "Controlled access: reservation (stations पहले slots reserve करते हैं), polling (primary हर secondary से पूछता है — poll/select), token passing (सिर्फ़ token वाला transmit करता है — Token Ring 802.5, FDDI). Random access = ALOHA, CSMA/CD, CSMA/CA.",
      "Channelisation: FDMA (अलग frequency bands), TDMA (अलग time slots — GSM), CDMA (सब पूरा band share करते हैं; हर station का orthogonal code जैसे Walsh sequence; अलग codes का inner product = 0).",
      "IPv4 header: 20–60 bytes; total length field 16 bits (max 65,535 bytes); TTL; fragmentation fields — identification, flags (DF, MF), fragment offset 8 bytes की units में। Fragment data size (आख़िरी को छोड़कर) 8 का multiple होना चाहिए।",
      "Multicast: class D addresses 224.0.0.0/4; IGMP group membership manage करता है; multicast routing protocols — DVMRP (distance-vector, source-based trees), MOSPF, PIM-DM / PIM-SM (rendezvous point के साथ shared trees).",
      "QoS traffic shaping: leaky bucket constant rate से भेजता है (bursts smooth, overflow drop); token bucket bucket size तक bursts allow करता है (max burst time S = C/(M − ρ)). Socket API (server): socket → bind → listen → accept → recv/send → close; client: socket → connect → send/recv. SCTP message-oriented और multi-homed है।"
    ],
    "simple": [
      "HDLC frame की शुरुआत और end को एक special pattern 01111110 से mark करता है। अगर data में ख़ुद लगातार पाँच 1s aa जाएँ, तो sender एक 0 घुसा देता है ताकि receiver ग़लती से frame ख़त्म न समझे — जैसे word में space डालना ताकि वो password जैसा न लगे।",
      "Controlled access एक classroom है जहाँ students बारी-बारी बोलते हैं: reservation (पहले turn book करो), polling (teacher हर student से पूछता है) या token passing (सिर्फ़ talking-stick वाला बोलता है). Channelisation कमरा ही बाँटता है: अलग कोने (FDMA), अलग time slots (TDMA), या सब एक साथ अलग भाषाओं में बोलना जो सिर्फ़ सही सुनने वाला समझे (CDMA).",
      "जब बड़ा packet कम height limit (छोटा MTU) वाली सड़क पार करे, router use टुकड़ों में काटता है। हर टुकड़ा note करता है वो कहाँ का है (offset, 8-byte blocks में गिना) और और टुकड़े aa रहे हैं या नहीं (MF flag). Multicast WhatsApp group जैसा है — एक message un सबको पहुँचता है जो group में जुड़े (IGMP joins).",
      "Leaky bucket छोटे छेद वाली बाल्टी है: कितना भी तेज़ डालो, पानी एक जैसी बूँद-बूँद निकलता है — traffic smooth करने के लिए perfect. Token bucket time के साथ permission tokens जमा करता है; tokens बचे हों तो एक quick burst भेज सकते हो। TCP round-trip times नापता है ताकि तय करे दोबारा भेजने से पहले कितना wait करे।",
      "Socket programs का phone socket है: IP address (building) plus port (flat number). Server अपना phone लगाता है (socket), number लेता है (bind), calls का wait करता है (listen) और उठाता है (accept). Client बस dial करता है (connect)."
    ],
    "remember": [
      "HDLC flag 01111110, पाँच 1s के बाद bit stuffing. PPP = byte stuffing (0x7D), LCP + NCP, PAP (clear) vs CHAP (challenge).",
      "Token Ring = 802.5. CDMA codes orthogonal: A·B = 0, A·A = N. GSM = FDMA + TDMA.",
      "Offset unit = 8 bytes; fragment data 8 का multiple; MF = 0 सिर्फ़ आख़िरी पर। Class D 224–239 = multicast.",
      "Leaky = constant output. Token = bursts allowed, S = C/(M − ρ). RTO = SRTT + 4·RTTVAR; Karn retransmitted samples ignore करता है।",
      "Server: socket → bind → listen → accept → recv/send → close. Client: socket → connect → send/recv. UDP: sendto/recvfrom."
    ]
  },
  "os-advanced": {
    "notes": [
      "OS structures: monolithic (सारी services एक kernel में — तेज़, जैसे traditional UNIX, Linux), layered, microkernel (minimal kernel + user-space servers जो messages से बात करते हैं — reliable, जैसे Mach, QNX), modular (loadable kernel modules) और hybrid (Windows, macOS).",
      "System call user program से kernel तक का interface है (kernel mode में trap). Types: process control (fork, exec, exit, wait), file management (open, read, write, close), device management (ioctl), information (getpid, time), communication (pipe, shmget, socket). Booting: firmware (BIOS/UEFI) → bootloader (GRUB) → kernel → init/systemd.",
      "IPC models: shared memory (तेज़, processes को ख़ुद synchronise करना पड़ता है) और message passing (send/receive; direct या mailboxes से indirect; blocking या non-blocking). Pipes: ordinary/anonymous (एक-तरफ़, parent–child), named pipes/FIFOs (unrelated processes). साथ में sockets और RPC.",
      "Real-time scheduling: rate-monotonic (static priority = छोटे period को ऊँची priority; schedulable अगर U ≤ n(2^(1/n) − 1), बड़े n के लिए ≈ 0.69) और earliest-deadline-first (dynamic; schedulable अगर U = Σ Ci/Ti ≤ 1). Multiprocessor scheduling: asymmetric vs symmetric (SMP), processor affinity, load balancing (push/pull migration).",
      "Frame allocation: equal या proportional (ai = si/S × m); global vs local replacement. Window Δ के साथ working-set model: अगर Σ WSS > available frames to thrashing — एक process suspend करो। Memory-mapped files file को address space में map करती हैं। Kernel I/O subsystem: buffering, caching, spooling, device reservation, error handling.",
      "Protection: access matrix (rows = domains, columns = objects); access-control lists (हर object के साथ) या capability lists (हर domain के साथ) की तरह store; rights का revocation. Security threats: Trojan horse, trapdoor, logic bomb, buffer overflow, viruses, worms, DoS. Virtual machines: type 1 (bare-metal) और type 2 (hosted) hypervisors, paravirtualisation, containers."
    ],
    "simple": [
      "OS एक बड़ा all-in-one office की तरह बन सकता है (monolithic: तेज़, पर एक आग सब जला देती है) या एक छोटा head office जिसके अलग branch offices एक दूसरे को चिट्ठियाँ भेजते हैं (microkernel: ज़्यादा safe, थोड़ा धीमा). System call program का kernel के counter पर घंटी बजाना है: 'please मेरी ये file खोलो'. Program ख़ुद hardware नहीं छू सकता — kernel करता है।",
      "Processes दो तरीक़ों से बात कर सकते हैं: एक notice board share करके (shared memory — तेज़, पर लिखने के लिए बारी लेनी पड़ती है) या post office से चिट्ठियाँ भेजकर (message passing — kernel हर चिट्ठी पहुँचाता है). Pipe एक-तरफ़ की tube है: एक process एक सिरे में जो लिखता है, दूसरा दूसरे सिरे से पढ़ता है।",
      "Real-time tasks की deadlines होती हैं, जैसे trains जिन्हें time पर छूटना है। Rate-monotonic उस task को fixed ऊँची priority देता है जो ज़्यादा बार repeat होता है। EDF हमेशा उस task को चलाता है जिसकी deadline सबसे पास है — ये CPU को पूरा (100% तक) use कर सकता है, जबकि rate-monotonic सिर्फ़ लगभग 69% तक guaranteed है।",
      "Frames hall की seats की तरह बाँटे जाते हैं: बराबर, या हर group के size के हिसाब से। Working set वो pages हैं जो process अभी use कर रहा है; अगर सबके working sets का total available seats से ज़्यादा हो, system thrash करने लगता है, इसलिए एक process को जाने को कहना चाहिए।",
      "Protection building के चाबी system जैसा है। Access-control list हर कमरे के दरवाज़े पर guard की list है (कौन अंदर जा सकता है); capability list हर इंसान के पास चाबियों का गुच्छा है (वो कौन-से कमरे खोल सकता है). Least privilege मतलब लोगों को सिर्फ़ वही चाबियाँ दो जो सच में चाहिए।",
      "Virtual machine computer के अंदर computer है। Type-1 hypervisor सीधा hardware पर बैठता है जैसे building का मालिक flats किराए पर दे; type-2 hypervisor एक किरायेदार है जो कमरे आगे किराए पर देता है (Windows या Linux के अंदर चलता है). Containers हल्के हैं: ऐसे कमरे जो एक ही kitchen (host kernel) share करते हैं।"
    ],
    "remember": [
      "Monolithic = तेज़ (Linux); microkernel = reliable, message passing (Mach, QNX); hybrid = Windows/macOS. Syscall = kernel mode में trap.",
      "Shared memory = तेज़, sync चाहिए। Message passing = हर message पर kernel, distributed के लिए आसान। Ordinary pipe = parent–child, एक-तरफ़; FIFO = named, unrelated processes.",
      "RM: छोटा period = ऊँची priority, safe अगर U ≤ n(2^(1/n) − 1). EDF: सबसे पास deadline पहले, safe अगर U ≤ 1.",
      "Proportional: ai = si/S × m. Σ WSS > frames → thrashing → एक process suspend. Spooling = printer के लिए queue.",
      "Access matrix: rows = domains, columns = objects. ACL = हर object (column). Capability = हर domain (row). Trojan = भेस बदला, logic bomb = condition से trigger.",
      "Type 1 = bare-metal (ESXi, Hyper-V, Xen, KVM). Type 2 = hosted (VirtualBox). Container = host kernel share करता है (Docker)."
    ]
  },
  "os-linux": {
    "notes": [
      "Linux: loadable modules वाला monolithic kernel; processes fork()/clone() से बनते हैं (threads ऐसे tasks हैं जो resources share करते हैं); Completely Fair Scheduler (CFS) virtual runtime के order वाला red-black tree use करता है; real-time classes SCHED_FIFO और SCHED_RR.",
      "Linux memory: physical pages के लिए buddy allocator और kernel objects के लिए slab allocator के साथ paging; page cache. File systems: ext2/ext3/ext4 (ext3/ext4 journaling), virtual file system (VFS) layer, inodes; सब कुछ file है (/dev, /proc).",
      "Linux permissions: owner/group/others × read (4), write (2), execute (1); chmod 754 = rwxr-xr--. आम commands: ls, cd, pwd, cp, mv, rm, grep, ps, top, kill, chmod, chown. IPC: pipes, signals, message queues, shared memory, semaphores, sockets.",
      "Windows (NT family): hybrid kernel; layers — हल, kernel, executive (object manager, process manager, virtual memory manager, I/O manager, security reference monitor); user-mode subsystems; NTFS (journaling, ACLs, compression, encryption, MFT); registry; terminal services और fast user switching.",
      "Network OS (users को remote machines का पता होता है — explicit login/file transfer) vs distributed OS (एक system image — data, computation और process migration transparently होते हैं). Design issues: transparency (access, location, migration, replication, failure), robustness, scalability, consistency.",
      "Distributed file systems: NFS (v2/v3 में stateless server, client-side caching, remote directories mount करता है), AFS (whole-file caching, callbacks), naming और transparency (location transparency vs location independence). Clock synchronisation: Lamport logical clocks, Cristian's और Berkeley algorithms."
    ],
    "simple": [
      "Linux एक बड़े efficient factory जैसा है (monolithic kernel) जिसमें चलते-चलते नई machines जोड़ सकते हो (loadable modules). इसका scheduler (CFS) एक fair teacher है: हमेशा उस student को चुनता है जिसे अब तक सबसे कम time मिला, ताकि सबको बराबर हिस्सा मिले।",
      "Linux में हर file के तीन sets of locks होते हैं — owner, group और बाक़ी सबके लिए — और हर एक पढ़ना (4), लिखना (2) या चलाना (1) allow कर सकता है। Numbers जोड़ो तो permission code मिलता है: 7 = सब कुछ, 5 = पढ़ना + चलाना, 4 = सिर्फ़ पढ़ना।",
      "Windows layers में बना है: हल hardware के अंतर छिपाता है, kernel threads schedule करता है, और executive objects, memory, I/O और security के managers देता है। इसका NTFS file system diary जैसा journal रखता है, ताकि crash के बाद जल्दी recover हो सके।",
      "Network OS कई अलग दुकानों जैसा है — हर दुकान पर ख़ुद जाना पड़ता है। Distributed OS एक mall जैसा है जिसका एक entrance और एक manager है — आपको फ़र्क़ नहीं पड़ता सामान किस दुकान से आया। Distributed file systems बहुत computers को files ऐसे share करने देते हैं जैसे एक ही disk पर हों।"
    ],
    "remember": [
      "CFS: सबसे छोटा vruntime पहले चलता है, red-black tree, nice −20 (high) … +19 (low). Real-time: SCHED_FIFO, SCHED_RR.",
      "r = 4, w = 2, x = 1. chmod 755 = rwxr-xr-x. SIGKILL = 9 (catch नहीं होता), SIGTERM = 15.",
      "Windows = hybrid kernel: हल → kernel → executive. NTFS = MFT + journaling + ACLs + EFS. Registry = config database.",
      "Network OS = explicit remote access. Distributed OS = single system image + transparency. NFS stateless; AFS whole-file caching. Lamport: receive पर C = max(local, msg) + 1."
    ]
  },
  "dbms-theory": {
    "notes": [
      "Architectures: centralised, client–server (2-tier: client DB server से बात करता है; 3-tier: presentation → application server → database), parallel और distributed. Database languages: DDL, DML (procedural vs declarative), DCL; interfaces — menu, forms, GUI, natural language.",
      "Data models: hierarchical (tree, IMS), network (graph, CODASYL), relational, object-oriented, object-relational, semi-structured (XML/JSON). Schema = structure (कम बदलता है); instance = किसी pal का data.",
      "Enhanced ER: specialisation (top-down, superclass → subclasses), generalisation (bottom-up), attribute inheritance; constraints — disjoint (d) vs overlapping (o), total (double line) vs partial participation; aggregation relationship को entity की तरह treat करता है; categories (union types).",
      "Tuple relational calculus (TRC): {t | P(t)} — जैसे {t | t ∈ Emp ∧ t.salary > 50000}; domain relational calculus (DRC): {⟨a, b⟩ | P(a, b)}. Safe expressions finite answers देते हैं। Relational algebra, safe TRC और safe DRC की expressive power बराबर है (Codd's theorem). QBE (Query By Example) graphical DRC-based language है।",
      "Query processing: parsing & translation → optimisation → evaluation. Heuristic optimisation: selections (σ) और projections (π) जल्दी नीचे ले जाओ, × को σ के साथ joins में बदलो, सबसे restrictive joins पहले करो। Cost-based optimisation statistics use करता है (tuples की गिनती, distinct values, block counts).",
      "Join algorithms: nested-loop (block nested-loop cost ≈ bR + bR × bS), indexed nested-loop, sort-merge join, hash join. Database security: authentication, authorisation (GRANT/REVOKE, roles), discretionary vs mandatory (Bell–LaPadula: no read up, no write down) access control, SQL injection से बचाव, encryption, auditing."
    ],
    "simple": [
      "3-tier application एक restaurant है: table पर customer (presentation), orders process करने वाले waiter और kitchen (application server), और store room (database). Customer कभी store room में नहीं जाता — ज़्यादा safe और बढ़ाना आसान। Data models store room को जमाने के अलग तरीक़े हैं: tree, graph, tables, objects या documents.",
      "EER आपको 'एक प्रकार का' कहने देता है। Savings account एक तरह का account है (IS-A); account की हर चीज़ (number, balance) use मिलती है और अपनी extras (interest rate) जोड़ता है। Disjoint मतलब account एक साथ दो प्रकार का नहीं हो सकता; total मतलब हर account किसी एक प्रकार का होना ज़रूरी है।",
      "Relational algebra recipe है (कैसे पकाना है); relational calculus उस dish का description है जो चाहिए (क्या पकाना है). Tuple calculus पूरी rows की बात करता है: 'Employee की हर row t दो जहाँ t.salary > 50000'. Query safe होनी चाहिए — सिर्फ़ वही लौटाए जो सच में database में है।",
      "Query optimiser एक travel planner है: एक ही मंज़िल तक बहुत रास्ते पहुँचते हैं, तो वो सबसे सस्ता चुनता है। इसका golden rule है जल्दी filter करो — join से पहले rows (selection) और columns (projection) हटा दो, ताकि बाद के steps कम data सँभालें। Joins में छोटी table को loop के बाहर रखो।",
      "Database security एक bank vault जैसी है जिसके rules हैं: पहले साबित करो आप कौन हो (authentication), फिर सिर्फ़ वही lockers खोल सकते हो जिनकी इजाज़त है (authorisation). Mandatory control में 'Secret' clearance वाला clerk 'Top Secret' files नहीं पढ़ सकता (no read up) और secrets को नीचे की files में copy नहीं कर सकता (no write down). SQL injection एक trick है जिसमें hacker नाम की जगह code type करता है — prepared statements इसे रोकते हैं।"
    ],
    "remember": [
      "2-tier = client ↔ DB. 3-tier = presentation → application → DB. Hierarchical = tree (IMS), network = graph (CODASYL), relational = tables.",
      "Specialisation = top-down, generalisation = bottom-up. d = disjoint, o = overlapping; double line = total. Aggregation = relationship को entity की तरह treat करना।",
      "TRC {t | P(t)}, DRC {⟨x, y⟩ | P}. Algebra = safe TRC = safe DRC (Codd). QBE = graphical DRC. SQL ≈ TRC.",
      "σ और π नीचे ले जाओ; × + σ → join; सबसे छोटे results पहले। Block NLJ = bR × bS + bR (R = outer, छोटी वाली).",
      "DAC = owners का GRANT/REVOKE. MAC (Bell–LaPadula) = no read up, no write down. RBAC = roles. Prepared statements SQL injection रोकते हैं।"
    ]
  },
  "ds-advanced": {
    "notes": [
      "Sparse matrix (ज़्यादातर zeros) triplets ⟨row, col, value⟩ की तरह store होती है (3 × non-zero entries + एक header row) या linked lists; जब non-zeros लगभग एक-तिहाई elements से कम हों तब जगह बचाती है। Lower-triangular n × n matrix में n(n + 1)/2 non-zero positions; element A[i][j] (i ≥ j, 0-based, row-major) index i(i + 1)/2 + j पर।",
      "Threaded binary tree: NULL left/right pointers in-order predecessor/successor को point करते हैं (threads), जिससे बिना stack या recursion के in-order traversal होता है। n nodes वाले binary tree में n + 1 NULL links होते हैं।",
      "General tree / forest → binary tree: left-child, right-sibling representation. n nodes के अलग binary trees (shapes) की गिनती = Catalan number C(2n, n)/(n + 1).",
      "Red-black tree: हर node red/black, root black, दो red लगातार नहीं, सारे paths पर बराबर black-height → height ≤ 2 log2(n + 1). 2-3 trees और B-trees सारे leaves एक level पर रखते हैं; B* tree split करने से पहले siblings को keys देकर nodes को कम से कम 2/3 भरा रखता है।",
      "Disjoint-set (union-find): Find(x) set का representative देता है; Union(x, y) sets जोड़ता है। Union by rank + path compression के साथ m operations O(m α(n)) लेते हैं — लगभग constant (α = inverse Ackermann). Kruskal's algorithm और cycle detection में use.",
      "Trie (prefix tree): हर edge एक character; search/insert O(key की length) में, keys की गिनती से independent; dictionaries, autocomplete और IP routing (longest-prefix match) में use. Skip list: layered linked lists जो expected O(log n) search देते हैं।"
    ],
    "simple": [
      "Sparse matrix एक बड़ा chessboard है जिसमें सिर्फ़ कुछ pieces हैं। पूरे board की photo लेने की जगह हर piece के लिए बस 'row, column, piece' लिख लो — बहुत कम लिखना। Triangular matrices के एक आधे हिस्से में zeros होते हैं, तो सिर्फ़ दूसरा आधा store करते हैं।",
      "Binary tree में लगभग आधे pointer boxes ख़ाली होते हैं। Threaded tree un ख़ाली boxes में एक काम का note लिखता है: 'order में अगला node वहाँ है'. फिर आप बिना याद रखे की कहाँ से आए, tree में order से चल सकते हो।",
      "Red-black tree colour rules से ख़ुद को लगभग balanced रखता है — जैसे एक referee जो थोड़ा असंतुलन allow करता है पर किसी branch को दूसरी से दो गुना से ज़्यादा लंबा नहीं होने देता। B* trees नया node लेने से पहले हर node को कम से कम do-tihaai भरते हैं, जैसे नया suitcase लेने से पहले एक suitcase को कसकर भरना।",
      "Union-find दोस्तों के groups का हिसाब रखता है: Find किसी इंसान के group leader का नाम बताता है; Union दो groups को जोड़ता है। Path compression ऐसा है जैसे सब leader का number सीधा save कर लें, ताकि अगली बार दोस्तों की chain से न पूछना पड़े। Trie letter-by-letter बना dictionary index है।"
    ],
    "remember": [
      "Triplet space = 3(t + 1). Lower-triangular count = n(n + 1)/2, index (0-based) = i(i + 1)/2 + j. Tridiagonal = 3n − 2.",
      "n nodes → n + 1 NULL links. Threads → in-order successor/predecessor. Binary tree shapes = Catalan(n) = C(2n, n)/(n + 1).",
      "RB: root black, red-red नहीं, बराबर black-height → height ≤ 2 log2(n + 1). B* = ≥ 2/3 भरा, split से पहले sibling के साथ share.",
      "Union by rank + path compression → O(α(n)) ≈ constant. Trie search = O(key length). Skip list = expected O(log n)."
    ]
  },
  "algo-advanced": {
    "notes": [
      "Lower bounds: कोई भी comparison-based sorting Ω(n log n) comparisons लेता है (n! leaves वाले decision tree की height ≥ log2 n! ≈ n log2 n); sorted list में search Ω(log n); max ढूँढने में n − 1 comparisons; max और min साथ ⌈3n/2⌉ − 2.",
      "Max-flow: Ford–Fulkerson residual graph में paths पर बार-बार augment करता है; Edmonds–Karp BFS (shortest augmenting path) use करता है → O(VE²). Max-flow min-cut theorem: maximum flow = minimum s–t cut की capacity. Bipartite matching max-flow में reduce होती है।",
      "String matching (text n, pattern m): naive O((n − m + 1)m); Rabin–Karp rolling hashes use करता है — average O(n + m), worst O(nm) (spurious hits); KMP prefix (failure) function O(m) में बनाता है और O(n) में match करता है — text में कभी पीछे नहीं जाता; finite-automaton matcher O(m|Σ|) preprocessing के बाद O(n).",
      "Number theory: Euclid का gcd(a, b) = gcd(b, a mod b) — O(log min(a, b)) steps; extended Euclid ax + by = gcd वाले x, y ढूँढता है और modular inverses देता है; repeated squaring से modular exponentiation O(log e) multiplications लेता है; RSA इन्हीं पर टिका है।",
      "FFT degree-n के दो polynomials को O(n²) की जगह O(n log n) में multiply करता है: complex roots of unity पर evaluate करो, point-wise multiply करो, और interpolate करो (inverse FFT). Strassen: 7 multiplications → O(n^2.81).",
      "Approximation algorithms NP-hard problems के लिए guaranteed ratio के साथ lagbhag-best answers देते हैं: vertex cover (maximal matching के दोनों ends लेकर 2-approx), metric TSP (MST doubling से 2-approx; Christofides 1.5). Randomized: Las Vegas (हमेशा सही, random time — randomized quicksort, expected O(n log n)) vs Monte Carlo (fixed time, ग़लत हो सकता है — Miller–Rabin primality). Parallel (PRAM: EREW, CREW, CRCW): parallel prefix/reduction O(log n) में, odd-even/bitonic merge sorting."
    ],
    "simple": [
      "Lower bound पूरी दुनिया के लिए एक वादा है: 'कोई भी, कभी भी, लगभग n log n से कम comparisons में compare करके sort नहीं कर सकता'. वजह: n! possible orders हैं, और हर हाँ/ना comparison ज़्यादा से ज़्यादा possibilities को आधा कर सकता है।",
      "Max-flow tank (source) से शहर (sink) तक पानी के pipes जैसा है: हर pipe की size limit है। Ford–Fulkerson बार-बार कोई भी रास्ता ढूँढता है जिसमें अभी जगह है और उसमें और पानी भेजता है। कुल कितना पानी भेज सकते हो वो उस सबसे पतले 'cut' के बराबर है जिसे बंद करने से सारा पानी रुक जाए।",
      "लंबे text में word ढूँढना: naive तरीक़ा word को एक-एक letter खिसकाता है और सब दोबारा check करता है। KMP याद रखता है कि पहले क्या match हो चुका, इसलिए mismatch के बाद smartly आगे कूदता है और text में कभी पीछे नहीं जाता। Rabin–Karp पहले हर window का quick 'fingerprint' (hash) compare करता है।",
      "Gcd के लिए Euclid की trick: बड़े number को remainder से बदलते रहो जब तक एक 0 न हो जाए। Fast power: 3^13 निकलने के लिए बार-बार square करो (3, 3², 3⁴, 3⁸) और जो टुकड़े चाहिए उन्हें multiply करो — 13 कि जगह लगभग 4 steps. FFT बड़े polynomials को पहले point values में बदलकर जल्दी multiply करता है।",
      "जब problem perfectly solve करना बहुत मुश्किल हो, approximation algorithm ऐसा answer देता है जो पास होने की guarantee के साथ हो — 'best का ज़्यादा से ज़्यादा दो गुना'. Randomized algorithms सिक्का उछालते हैं: Las Vegas वाले हमेशा सही पर कभी धीमे; Monte Carlo वाले हमेशा तेज़ पर कभी-कभी ग़लत। Parallel algorithms काम को बहुत processors में बाँटते हैं।"
    ],
    "remember": [
      "Sorting ≥ log2(n!) ≈ n log n. Search ≥ log n. Max = n − 1. Max + min = ⌈3n/2⌉ − 2.",
      "Residual paths पर augment; Edmonds–Karp = BFS, O(VE²). Max flow = min cut capacity.",
      "Naive O(nm). Rabin–Karp avg O(n + m), worst O(nm). KMP O(n + m) prefix function π के साथ। FA matcher DFA बनाने के बाद O(n).",
      "gcd(a, b) = gcd(b, a mod b). Squaring से power = O(log e). FFT polynomial multiply = O(n log n).",
      "Vertex cover 2-approx; metric TSP 2 (MST) / 1.5 (Christofides). Las Vegas = हमेशा सही; Monte Carlo = ग़लत हो सकता है। PRAM: EREW, CREW, CRCW."
    ]
  },
  "toc-advanced": {
    "notes": [
      "Arden's theorem: अगर P में ε नहीं है, तो equation R = Q + RP का एक ही solution है R = QP*. Finite automaton को regular expression में बदलने के लिए use होता है (state equations); दूसरा तरीक़ा state elimination है।",
      "Moore machine: output सिर्फ़ state पर depend करता है (output length = input length + 1); Mealy machine: output state और input पर depend करता है (output length = input length). दोनों equivalent हैं; Moore → Mealy states की गिनती same रखता है, Mealy → Moore को (states × outputs) तक states लग सकती हैं।",
      "Chomsky normal form (CNF): हर rule A → BC या A → a (ज़रूरत हो तो S → ε); length n की string का derivation exactly 2n − 1 steps लेता है; CYK membership algorithm O(n³) इसी से चलता है। Greibach normal form (GNF): A → aα (terminal के बाद variables); length n का derivation n steps.",
      "Context-sensitive grammars (हर α → β के लिए |α| ≤ |β|) ⇔ linear bounded automata (input जितनी जगह तक सीमित TM). CSLs union, intersection, complement (Immerman–Szelepcsényi), concatenation और Kleene star के under closed हैं; membership decidable है।",
      "Turing machine variants (multi-tape, multi-track, two-way infinite, non-deterministic) सब बिल्कुल recursively enumerable languages accept करते हैं; universal TM किसी भी TM को उसके encoding से simulate करती है। Church–Turing thesis: जो भी algorithm से compute हो सकता है वो TM से compute हो सकता है।",
      "Undecidable: halting problem, Post Correspondence Problem (PCP), CFG ambiguous है या नहीं, दो CFGs equivalent हैं या नहीं, L(CFG) = Σ* है या नहीं, Rice's theorem (TM की language की हर non-trivial property undecidable है). CFGs के लिए decidable: membership, emptiness, finiteness."
    ],
    "simple": [
      "Arden's theorem 'loop equations' solve करने का shortcut है। अगर किसी state तक Q से पहुँचो और फिर P पर कितनी भी बार loop करो, तो answer Q के बाद P* है — जैसे 'roundabout तक पहुँचो, फिर जितनी बार चाहे घूमो'.",
      "Moore और Mealy machines ऐसे automata हैं जो जवाब देते हैं। Moore machine का जवाब सिर्फ़ इस पर depend करता है कि वो किस कमरे (state) में है; Mealy machine का जवाब कमरे और अभी use किए दरवाज़े (input) पर depend करता है। Moore हमेशा बिल्कुल शुरू में एक extra word बोलता है।",
      "Normal forms grammar के 'साफ़-सुथरे' versions हैं। CNF में हर rule या तो ठीक दो variables में बँटता है या एक letter बनाता है, इसलिए हर parse tree binary होता है। GNF में हर rule letter बनाने से शुरू होता है, इसलिए हर step string का एक letter बनाता है।",
      "Linear bounded automaton ऐसी Turing machine है जिसे सिर्फ़ उसी काग़ज़ पर काम करना है जो use दिया गया (input) — कोई extra page नहीं। वही limit बिल्कुल context-sensitive languages देती है जैसे aⁿbⁿcⁿ. पूरी Turing machine में और tapes या guessing (non-determinism) जोड़ने से वो ज़्यादा powerful नहीं होती — सिर्फ़ तेज़।",
      "Programs के बारे में कुछ सवालों का जवाब कोई भी program कभी नहीं दे सकता — computers धीमे होने की वजह से नहीं, बल्कि ये logically impossible है। Rice's theorem कहता है: program की language के बारे में कोई भी दिलचस्प सवाल ('क्या ये कुछ accept करता है?', 'क्या ये regular है?') undecidable है।"
    ],
    "remember": [
      "R = Q + RP (ε ∉ P) ⇒ R = QP*. Regular languages: membership, emptiness, finiteness, equivalence सब decidable.",
      "Moore: output states पर, length n + 1. Mealy: output transitions पर, length n. Moore → Mealy same states; Mealy → Moore states × outputs तक।",
      "CNF: A → BC | a; length n को 2n − 1 steps; CYK O(n³). GNF: A → aα; length n को n steps.",
      "CSG ⇔ LBA. सारे TM variants = RE languages. Universal TM किसी भी TM को simulate करती है। Church–Turing: computable = TM-computable (एक thesis).",
      "Undecidable: halting, PCP, CFG ambiguity, CFG equivalence, L(G) = Σ*, Rice. CFG के लिए decidable: membership, emptiness, finiteness."
    ]
  },
  "compiler-backend": {
    "notes": [
      "Attribute grammars: synthesised attributes children से आते हैं, inherited parent/siblings से; dependency graph acyclic होना चाहिए और evaluation order देता है (topological sort). S-attributed ⊂ L-attributed; S-attributed definitions bottom-up evaluate होती हैं (LR parsers), L-attributed एक left-to-right depth-first pass में।",
      "Type checking: static (compile time) vs dynamic (run time); type expressions, type equivalence (structural vs name), coercion (implicit conversion, जैसे int → float) vs cast (explicit); overloading resolution.",
      "Activation record (stack frame) में: actual parameters, return value, control link (caller का frame), access link (nested scopes के non-local data के लिए), saved machine status (return address, registers), local data और temporaries. Storage allocation: static (Fortran), stack (recursion — C, Java), heap (dynamic data).",
      "Parameter passing: call by value (copy), call by reference (address), call by value-result / copy-restore (copy in, copy back), call by name (हर use पर argument expression दोबारा evaluate — macro substitution जैसा, Algol). Static (lexical) scoping access links या displays use करती है; dynamic scoping सबसे recent active binding use करती है।",
      "Basic block = एक entry और एक exit वाला सबसे लंबा सीधा code (leaders: पहला statement, कोई भी jump target, jump के बाद का statement); flow graph = blocks + edges. Basic block का DAG common subexpressions और dead code दिखाता है। Data-flow analyses: reaching definitions और available expressions (forward), live variables (backward); constant propagation forward analysis है।",
      "Code generation: instruction selection, register allocation और assignment (interference graph की graph colouring — k colours = k registers; colour न हो सके तो spill), instruction ordering/scheduling. Loop optimisation: loop invariants का code motion, induction-variable elimination, strength reduction; peephole: redundant loads/stores, unreachable code, algebraic simplification. Error recovery: panic mode, phrase level, error productions, global correction."
    ],
    "simple": [
      "Grammar check करती है कि sentence सही बना है; semantic analysis check करता है कि उसका कोई मतलब है — जैसे 'बिल्ली ने car पी li' grammar में सही है पर बेमतलब। Attributes parse-tree nodes पर चिपके notes हैं: synthesised notes children से ऊपर जाते हैं, inherited notes parent से या left से नीचे आते हैं।",
      "हर बार function call होने पर program stack पर एक 'tray' रखता है जिसमें उस call की हर ज़रूरी चीज़ होती है: parameters, local variables और कहाँ वापस जाना है। Call ख़त्म होने पर tray हटा di जाती है। Recursion बस उसी function की बहुत सारी trays का ढेर है।",
      "Parameters pass करना किताब उधार देने जैसा है: by value में photocopy देते हो (changes दोस्त के पास रहते हैं), by reference में original देते हो (changes आपके पास वापस आते हैं), by value-result में copy देते हो और end में बदली हुई copy वापस लेते हो, और by name में दोस्त हर बार instruction दोबारा पढ़ता है।",
      "Basic block सड़क का ऐसा हिस्सा है जिसमें एक entrance और एक exit है — बीच में कोई mod नहीं। Compiler program को ऐसे blocks में काटता है और नक़्शा बनाता है कि वो कैसे जुड़े हैं (flow graph). Block के अंदर, DAG दिखाता है कि कब एक ही calculation दो बार हो रही है ताकि वो एक बार हो।",
      "Data-flow analysis compiler का program के हर point पर सवाल पूछना है: 'x के कौन-से assignments यहाँ तक पहुँच सकते हैं?' (reaching definitions), 'क्या ये value बाद में चाहिए?' (liveness), 'क्या a + b हर रास्ते पर पहले ही calculate हो चुका?' (available expressions). जवाबों से वो बेकार code हटा सकता है और results दोबारा use कर सकता है।",
      "Register allocation एक छोटी table (k registers) पर मेहमान बिठाना है: दो मेहमान जो एक ही वक़्त 'alive' हैं एक कुर्सी share नहीं कर सकते। एक graph बनाओ जिसमें edge मतलब 'share नहीं कर सकते' और use k रंगों से रंगो। न हो सके तो किसी को lobby में इंतज़ार करना पड़ता है (memory में spill)."
    ],
    "remember": [
      "S-attributed = सिर्फ़ synthesised (bottom-up, LR). L-attributed = inherited सिर्फ़ parent/left siblings से। हर S, L भी है। Coercion = implicit, cast = explicit.",
      "Activation record: params, return value, control link, access link, saved status, locals, temps. Static allocation → recursion नहीं।",
      "Value = copy; reference = address; value-result = copy in + copy out; name = हर use पर re-evaluate. Static scope = text; dynamic scope = call chain.",
      "Leaders: पहला statement, jump targets, jump के बाद का statement. DAG → common subexpressions & dead code.",
      "Reaching definitions & available expressions = forward; liveness = backward. Available = intersection (सारे paths); reaching/live = union (कोई भी path).",
      "Interference graph + k-colouring = k registers; colour न हो → spill. Panic mode = synchronising token तक skip."
    ]
  },
  "discrete-adv": {
    "notes": [
      "Mathematical induction: P(base) prove करो, फिर P(k) ⇒ P(k + 1); strong induction P(1)…P(k) मानती है। Well-ordering principle इसके equivalent है।",
      "Linear homogeneous recurrence aₙ = c₁aₙ₋₁ + c₂aₙ₋₂: characteristic equation r² = c₁r + c₂; अलग roots r₁, r₂ → aₙ = αr₁ⁿ + βr₂ⁿ; repeated root r → aₙ = (α + βn)rⁿ. Non-homogeneous: एक particular solution जोड़ो।",
      "⟨a₀, a₁, …⟩ का generating function G(x) = Σ aₙxⁿ है; 1/(1 − x) = 1 + x + x² + …; 1/(1 − ax) ↔ aⁿ; (1 − x)^(−n) में xʳ का coefficient = C(n + r − 1, r) (repetition के साथ combinations).",
      "Algebraic structures: semigroup (closure + associativity), monoid (+ identity), group (+ inverses), abelian (+ commutative). Ring (R, +, ·): + के under abelian group, · के under semigroup, distributive. Integral domain: unity वाला commutative ring जिसमें zero divisors नहीं। Field: हर non-zero element का multiplicative inverse हो (ℚ, ℝ, prime p के लिए ℤp). हर finite integral domain field होता है।",
      "Homomorphism f(a * b) = f(a) ∘ f(b); isomorphism = bijective homomorphism; automorphism = structure का ख़ुद पर isomorphism. Order n के cyclic group के φ(n) generators होते हैं; subgroup के cosets group को partition करते हैं (Lagrange).",
      "Boolean functions: n variables से 2^(2^n) functions; canonical SOP (minterms Σm) और POS (maxterms ΠM). Quine–McCluskey (tabular) method: minterms को 1s की गिनती से group करो, एक bit के अंतर वाले terms जोड़ो, prime implicants ढूँढो, फिर cover chart से essential prime implicants. {NAND} और {NOR} functionally complete हैं।"
    ],
    "simple": [
      "Induction domino trick है: दिखाओ कि पहला domino गिरता है (base case) और कोई भी गिरता domino अगले को गिरा देता है (inductive step) — तो सारे dominoes गिर जाते हैं।",
      "Recurrence हर term को पिछले terms से बताती है, जैसे Fibonacci. सीधा formula पाने के लिए aₙ = rⁿ guess करो; इससे recurrence r के लिए एक normal equation (characteristic equation) बन जाती है। उसके roots answer के टुकड़े देते हैं।",
      "Generating function पूरे sequence को एक expression में pack कर देता है, जैसे लंबी list को एक डिब्बे में fold करना: 1/(1 − x) का मतलब 1, 1, 1, 1 …. n types में से repetition के साथ r items चुनना मशहूर 'stars and bars' गिनती C(n + r − 1, r) है।",
      "Algebraic structures game के levels जैसे हैं: semigroup को सिर्फ़ closure और associativity चाहिए; identity जोड़ो तो monoid; inverses जोड़ो तो group. Ring में दो operations (+ और ×) आपस में अच्छे से काम करते हैं; field ऐसा ring है जिसमें 0 के अलावा किसी से भी divide कर सकते हो, normal fractions जैसा।",
      "Tabular (Quine–McCluskey) method K-map simplification ही है, बस pictures की जगह table से, इसलिए कितने भी variables पर काम करता है: एक bit के अंतर वाले terms जोड़ते रहो जब तक जोड़ न सको, फिर सबसे कम terms चुनो जो सारे 1s cover करें।"
    ],
    "remember": [
      "Basis + (P(k) ⇒ P(k + 1)). Strong induction सारे पिछले cases मानती है।",
      "अलग roots: α r₁ⁿ + β r₂ⁿ. Repeated root r: (α + βn) rⁿ.",
      "1/(1 − x) ↔ 1s; 1/(1 − ax) ↔ aⁿ; repetition: C(n + r − 1, r).",
      "Field ⊂ integral domain ⊂ commutative ring. ℤn field है ⇔ n prime. Finite integral domain = field. Order n के cyclic group के φ(n) generators.",
      "n variables के Boolean functions = 2^(2^n). QM: 1s से group → जोड़ो (ek-bit अंतर) → prime implicants → essential PIs. {NAND}, {NOR} complete; {AND, OR} नहीं।"
    ]
  },
  "engmath-adv": {
    "notes": [
      "LU decomposition: A = LU जहाँ L lower-triangular (Doolittle में unit diagonal) और U upper-triangular; Ax = b को पहले forward substitution Ly = b फिर back substitution Ux = y से solve करो। Gaussian elimination U बनाता है; multipliers L बनाते हैं। Cholesky: symmetric positive-definite A के लिए A = LLᵀ.",
      "Cayley–Hamilton theorem: हर square matrix अपनी characteristic equation satisfy करती है — A⁻¹ और A की powers निकलने में use. 2 × 2 matrix के लिए: A² − (trace)A + (det)I = 0.",
      "a पर continuity: lim(x→a) f(x) = f(a). Differentiable ⇒ continuous (उल्टा नहीं; |x| 0 पर continuous है पर differentiable नहीं). Rolle's theorem: f [a, b] पर continuous, (a, b) पर differentiable, f(a) = f(b) ⇒ कोई c जिसमें f′(c) = 0. Lagrange mean value theorem: f′(c) = (f(b) − f(a))/(b − a).",
      "Definite integrals: ∫ₐᵇ f = F(b) − F(a); ∫₀ᵃ f(x)dx = ∫₀ᵃ f(a − x)dx; [−a, a] पर odd function का integral 0, even function का 2∫₀ᵃ. Taylor series f(x) = Σ f⁽ⁿ⁾(a)(x − a)ⁿ/n!.",
      "Descriptive statistics: mean = Σx/n; median = sorted data की बीच वाली value; mode = सबसे ज़्यादा बार आने वाली; empirical relation mode ≈ 3 median − 2 mean. Variance σ² = Σ(x − x̄)²/n = E[X²] − (E[X])²; standard deviation = √variance. Constant जोड़ने से mean बदलता है, variance नहीं; k से multiply करने पर SD |k| गुना।",
      "Correlation coefficient r = cov(X, Y)/(σx σy), −1 ≤ r ≤ 1. Normal distribution: z = (x − μ)/σ; 68–95–99.7 rule; mean = median = mode."
    ],
    "simple": [
      "LU decomposition matrix को दो आसान triangular matrices में तोड़ता है, जैसे मुश्किल सफ़र को दो आसान हिस्सों में बाँटना: पहले नीचे की तरफ़ solve करो (L के साथ forward substitution), फिर ऊपर की तरफ़ (U के साथ back substitution). Cayley–Hamilton कहता है कि matrix अपनी ही characteristic equation मानती है — inverses जल्दी निकलने के लिए काम का।",
      "Function continuous है अगर pen उठाए बिना बना सको, और differentiable अगर उसमें कोई नुकीला कोना भी न हो। Mean value theorem कहता है: अगर आपने 2 घंटे में 100 km चलाए, तो किसी pal आपका speedometer बिल्कुल 50 km/h दिखा रहा था।",
      "Definite integrals curves के नीचे का area देते हैं। दो tricks बहुत time बचाती हैं: symmetric interval पर odd function के areas cancel होकर 0 हो जाते हैं, और King's property से x को (a − x) से बदलकर दोनों versions जोड़ सकते हो।",
      "Statistics data को कुछ numbers में बताती है: mean बराबर हिस्सा है, median queue के बीच वाला इंसान, mode सबसे popular value. Standard deviation बताता है data कितना फैला है — छोटा SD मतलब सब average के पास हैं।"
    ],
    "remember": [
      "A = LU (Doolittle: L का unit diagonal). Ly = b फिर Ux = y. 2 × 2: A² − tr(A)A + det(A)I = 0.",
      "Differentiable ⇒ continuous (उल्टे के लिए |x| counter-example). Lagrange: f′(c) = (f(b) − f(a))/(b − a). Rolle: f(a) = f(b) ⇒ f′(c) = 0.",
      "[−a, a] पर odd = 0; even = 2∫₀ᵃ. ∫₀ᵃ f(x) = ∫₀ᵃ f(a − x). ∫₁^∞ x⁻ᵖ converge करता है ⇔ p > 1.",
      "σ² = E[X²] − (E[X])². y = ax + b → σy = |a|σx. Mode ≈ 3 median − 2 mean. 68–95–99.7."
    ]
  },
  "se-advanced": {
    "notes": [
      "Requirements engineering: inception → elicitation (interviews, questionnaires, JAD, prototyping, use cases) → elaboration/analysis → negotiation → specification (SRS, IEEE 830) → validation (reviews, prototypes) → requirements management (traceability matrix). Functional vs non-functional (performance, security, usability).",
      "Analysis models: DFD (context diagram = level 0; processes, data stores, external entities, data flows; levels के बीच balancing), data dictionary, ER diagram, state diagrams; structured analysis vs object-oriented analysis (use cases, class diagrams).",
      "Design principles: abstraction, modularity, information hiding (Parnas), functional independence (high cohesion, low coupling), separation of concerns, refinement. Architectural styles: layered, client–server, pipe-and-filter, MVC, repository, event-driven, microservices. Design patterns (GoF): creational (Singleton, Factory, Builder), structural (Adapter, Facade, Decorator, Proxy), behavioural (Observer, Strategy, Iterator, Command).",
      "Quality models: McCall (product operation — correctness, reliability, efficiency, integrity, usability; product revision — maintainability, flexibility, testability; product transition — portability, reusability, interoperability), ISO 9126 (functionality, reliability, usability, efficiency, maintainability, portability), ab ISO/IEC 25010. SQA = process-oriented (defects रोकना); quality control = product-oriented (defects ढूँढना); formal technical reviews, walkthroughs, inspections.",
      "Risk management: risk = probability × impact (risk exposure RE = P × C); reactive vs proactive; risk identification, projection (risk table), refinement, RMMM (mitigation, monitoring, management) plan. Project scheduling: work breakdown structure, Gantt charts, PERT/CPM, timeline charts, earned value analysis.",
      "Reliability: error (इंसान की ग़लती) → fault/defect/bug (code में) → failure (run time पर ग़लत behaviour). MTTF = mean time to failure, MTTR = mean time to repair, MTBF = MTTF + MTTR; availability = MTTF/(MTTF + MTTR). Reliability models: Jelinski–Moranda, Musa basic execution time. Reuse, re-engineering (बेहतर maintainability के लिए restructure) और reverse engineering (code से design वापस निकालना); forward engineering. Static testing (reviews, execution नहीं) vs dynamic testing (execution)."
    ],
    "simple": [
      "Requirements engineering बनाने से पहले ध्यान से सुनना है — जैसे दर्ज़ी नाप लेता है। आप पूछते हो (elicitation), विरोधाभास check करते हो (analysis), priorities पर agree करते हो (negotiation), साफ़ लिखते हो (SRS), और customer से confirm करते हो (validation). DFD system में data कैसे बहता है उसका नक़्शा है।",
      "अच्छा design एक सुंदर kitchen जैसा है: हर drawer का एक काम (high cohesion), drawers एक दूसरे पर depend नहीं करते (low coupling), और fridge use करने के लिए उसके अंदर का काम जानना ज़रूरी नहीं (information hiding). Design patterns आम problems के आज़माए हुए नुस्ख़े हैं — Singleton पक्का करता है कि सिर्फ़ एक chef incharge हो; Observer खाना ready होने पर सबके लिए घंटी बजाता है।",
      "McCall model में quality तीन तरफ़ से देखी जाती है: software आज कैसे चलता है (operation), use कितनी आसानी से बदल सकते हैं (revision), और नए environment में कितनी आसानी से ले जा सकते हैं (transition). QA process में quality बनाता है; QC product में defects ढूँढता है।",
      "Risk management बारिश से पहले छाता रख लेना है। अंदाज़ा लगाओ problem कितनी संभव है और कितना नुक़सान करेगी (risk exposure = probability × cost), बड़ी वाली कम करो (mitigation), चेतावनी के संकेत देखो (monitoring), और plan B रखो (management).",
      "Programmer की ग़लती (error) code में bug (fault) छोड़ देती है; वो code चलने पर दिखने वाला failure हो सकता है। Reliability numbers: MTTF बताता है fail होने से पहले कितना चलता है, MTTR repair में कितना time; availability वो हिस्सा है जितने time वो चल रहा है।"
    ],
    "remember": [
      "RE: inception → elicitation → elaboration → negotiation → specification → validation → management. DFD level 0 = context diagram. Traceability matrix = requirement ↔ test.",
      "Creational: Singleton, Factory, Builder. Structural: Adapter, Facade, Decorator, Proxy. Behavioural: Observer, Strategy, Iterator, Command. MVC data, view और control को अलग करता है।",
      "McCall: operation (correctness, reliability, efficiency, integrity, usability), revision (maintainability, flexibility, testability), transition (portability, reusability, interoperability). QA = process/रोकना; QC = product/ढूँढना।",
      "RE = P × C. RMMM = Mitigation, Monitoring, Management. SV = EV − PV, CV = EV − AC, SPI = EV/PV, CPI = EV/AC.",
      "Error → fault → failure. MTBF = MTTF + MTTR. Availability = MTTF / (MTTF + MTTR). Reverse engineering design निकलता है; re-engineering दोबारा बनाता है।"
    ]
  },
  "prog-lang": {
    "notes": [
      "Paradigms: imperative/procedural (C, Fortran), object-oriented (Java, C++), functional (Haskell, Lisp — side effects नहीं, recursion, higher-order functions), logic (Prolog — facts, rules, queries), scripting (Python, JavaScript), event-driven, concurrent.",
      "Binding = attribute का entity से जुड़ना; binding times: language design (+ का मतलब), language implementation (int का size), compile time (C में variable → type), link time, load time (static variable का address), run time (local variable का address, dynamic types). Early binding = efficient; late binding = flexible.",
      "Syntax BNF/EBNF और syntax diagrams से describe होता है; semantics operational, denotational या axiomatic methods से। Translation stages: lexical → syntax → semantic analysis → optimisation → code generation; translators: compiler, interpreter, hybrid (Java bytecode + JVM/JIT).",
      "Elementary data types: scalar (integer, floating point, boolean, character, enumeration, subrange) और composite/structured (arrays, records/structs, unions, strings, sets, pointers/references). Type checking: static vs dynamic; strongly typed (हर type error पकड़ा जाता है — Java, Ada) vs weakly typed (C implicit unsafe conversions allow करता है). Type equivalence: name vs structural.",
      "Storage और lifetime: static, stack-dynamic, explicit heap-dynamic (new/delete), implicit heap-dynamic. Garbage collection: reference counting (cycles पर fail), mark-and-sweep, copying, generational. Dangling pointer = free हो चुकी memory को point करता है; memory leak = unreachable memory जो free नहीं हुई।",
      "Web programming: DHTML = HTML + CSS + JavaScript + DOM dynamic pages के लिए। Java servlet life cycle: init() एक बार → हर request पर service() (doGet/doPost) → destroy(); servlet container (Tomcat) के अंदर चलता है। JSP servlet में compile होता है (scriptlet <% %>, expression <%= %>, declaration <%! %>, directive <%@ %>); applets (अब पुराने) browser में init, start, paint, stop, destroy के साथ चलते थे। PHP HTML में embedded server-side script है ($variables, echo, $_GET/$_POST)."
    ],
    "simple": [
      "Programming paradigms instructions देने के अलग तरीक़े हैं: imperative steps की recipe है, object-oriented आपस में बात करते objects की team है, functional maths functions की chain है जिसमें shared data नहीं बदलता, और logic programming facts बताना और computer को reasoning करने देना है। Binding time वो pal है जब कोई decision पक्का होता है — design, compile, load या run time पर।",
      "Syntax language की grammar है (commas कहाँ आते हैं); semantics मतलब है। BNF grammar rules लिखने का पक्का तरीक़ा है। Compiler पूरी किताब पढ़ने से पहले translate कर देता है; interpreter सुनते-सुनते sentence by sentence translate करता है; Java दोनों करता है — bytecode में compile करता है, फिर JVM चलाता है।",
      "Data type एक वादा है कि value क्या है और उससे क्या कर सकते हो। Scalar types एक value रखते हैं (int, char); composite types बहुत (arrays, records). Strongly typed language एक सख़्त teacher है जो हर type की ग़लती पकड़ता है; weakly typed कुछ ग़लतियाँ चुपचाप जाने देती है।",
      "Scope वो जगह है जहाँ नाम दिखता है; lifetime बताता है उसका storage कितनी देर रहता है। Dangling pointer ऐसे घर का address card है जो गिरा दिया गया; memory leak ऐसा घर है जिसे कोई ढूँढ नहीं सकता पर उसका किराया भरते रहते हो। Garbage collection एक सफ़ाई वाला है जो un घरों को हटाता है जहाँ कोई नहीं पहुँच सकता।",
      "DHTML web page को ज़िंदा बनाता है HTML (structure), CSS (style), JavaScript (behaviour) और DOM (page objects की तरह) को मिलाकर। Server पर Java servlet bank teller की खिड़की जैसा है: एक बार खुलता है (init), बहुत customers serve करता है (service), और दिन के end में बंद होता है (destroy). JSP Java छिड़का हुआ HTML है, जो अपने आप servlet बन जाता है।"
    ],
    "remember": [
      "Imperative (C), OO (Java), functional (Haskell, Lisp), logic (Prolog), scripting (Python). C variable का type → compile time; local address → run time; static address → load time.",
      "BNF/EBNF ({ } repeat, [ ] optional). Semantics: operational, denotational, axiomatic (Hoare {P} S {Q}). Hybrid = bytecode + VM/JIT.",
      "Scalar: int, float, bool, char, enum, subrange. Composite: array, record, union, string, set. Strong typing = सारे type errors पकड़े जाते हैं। Name vs structural equivalence.",
      "Static, stack-dynamic, explicit heap, implicit heap. Reference counting cycles free नहीं कर सकता; mark-and-sweep कर सकता है। Dangling = free हुई memory अभी भी referenced; leak = unreachable free नहीं हुई।",
      "Servlet: init() एक बार → हर request पर service() (doGet/doPost) → destroy(). JSP → servlet. <% scriptlet %>, <%= expression %>, <%! declaration %>, <%@ directive %>."
    ]
  },
  "cg-advanced": {
    "notes": [
      "Display devices: CRT (electron gun, deflection, phosphor persistence, refresh), LCD (liquid crystal + backlight, polarisers), LED/OLED, plasma; aspect ratio, resolution, refresh rate, interlaced vs non-interlaced. Input devices: keyboard, mouse, trackball, joystick, light pen, digitiser/tablet, touch panel, scanner.",
      "Midpoint ellipse algorithm पहले quadrant को दो regions में बाँटता है (slope magnitude < 1 फिर > 1) decision parameters के साथ; 4-way symmetry use करता है (circle 8-way). Region 1 initial p1₀ = r_y² − r_x² r_y + r_x²/4.",
      "Polygon filling: scan-line fill (हर scan line को edges से intersect करो, x-intersections sort करो, pairs के बीच भरो; edge table और active edge list use), boundary fill (seed से boundary colour तक बढ़ो), flood fill (अंदर का colour बदलो); 4-connected vs 8-connected (8-connected diagonal gaps से leak हो सकता है). Inside test: even–odd rule और non-zero winding rule.",
      "3D transformations 4 × 4 homogeneous matrices use करते हैं: translation, scaling, x, y या z axis के around rotation (z के around: x′ = x cos θ − y sin θ, y′ = x sin θ + y cos θ, z′ = z), reflection, shear. Arbitrary axis के around rotation: origin पर translate → axis को z के साथ align → rotate → उल्टा करो। 3D viewing pipeline: modelling → world → viewing coordinates → projection → normalised device → device coordinates.",
      "3D object representation: polygon surfaces (vertex/edge/polygon tables, plane equation Ax + By + Cz + D = 0), quadric surfaces (sphere, ellipsoid, torus), spline surfaces; degree n के Bézier curve में n + 1 control points (blending functions Bernstein polynomials हैं, convex-hull property); B-splines local control देते हैं और degree points की गिनती से independent है; Hermite curves endpoints + tangents use करते हैं।",
      "Illumination: ambient (I = का Ia), diffuse/Lambertian (I = kd Il cos θ = kd Il (N · L)), specular/Phong (I = ks Il cosⁿ φ = ks Il (R · V)ⁿ); distance के साथ attenuation. Shading: flat/constant (हर polygon की एक intensity), Gouraud (vertex intensities interpolate — specular highlights miss हो सकते हैं, Mach bands), Phong (normals interpolate — बेहतर highlights, महँगा). Ray tracing और radiosity global illumination देते हैं। Animation: key frames + in-betweening (tweening), morphing."
    ],
    "simple": [
      "CRT screen electrons की beam से paint करता है जिसे चमक fade होने से पहले picture refresh करते रहना पड़ता है; LCD backlight की रोशनी को shutter करता है। Ellipse algorithm ellipse का एक चौथाई हिस्सा बनाता है और use बाक़ी तीन चौथाई में mirror कर देता है, वहाँ strategy बदलते हुए जहाँ curve का slope 1 पार करता है।",
      "Shape भरना lines के अंदर रंग भरने जैसा है। Scan-line fill row by row edge crossings के pairs के बीच रंग भरता है। Flood fill paint डालने जैसा है — same colour के हर जुड़े pixel तक fail जाता है; boundary fill boundary colour से टकराने तक फैलता है। Diagonally फैलना (8-connected) एक छोटे diagonal gap से बाहर leak हो सकता है।",
      "3D transformations एक और axis के साथ 2D वाले ही हैं: खिसकाओ (translate), size बदलो (scale) और घुमाओ (rotate) — पर अब x, y या z axis के around घुमा सकते हो। 4 × 4 matrices use करने से बहुत moves एक matrix में जुड़ जाते हैं। Viewing pipeline photo लेने जैसी है: दुनिया में objects रखो, camera रखो, film पर project करो, फिर screen पर print करो।",
      "Curved shapes control points से बनती हैं जो curve को magnets की तरह खींचते हैं। Bézier curve पहले point से शुरू होता है और आख़िरी पर ख़त्म, और बीच वालों की तरफ़ खिंचता है; कोई भी point हिलाओ तो पूरा curve बदल जाता है। B-spline सिर्फ़ हिलाए point के पास बदलता है — लंबे curves के लिए काम का।",
      "Lighting 3D को असली दिखाती है: ambient light नरम background चमक है, diffuse light surface को तब चमकाता है जब वो lamp की तरफ़ हो, और specular light चमकदार spot है। Flat shading हर polygon को एक colour देती है; Gouraud कोनों से colours मिलाता है; Phong surface की directions मिलाता है और सबसे अच्छे shiny highlights देता है।"
    ],
    "remember": [
      "Ellipse = 4-way symmetry, 2 regions (|slope| < 1 फिर > 1). Circle = 8-way symmetry. Frame buffer = W × H × bpp / 8 bytes.",
      "Scan-line: x-intersections sort, pairs भरो। Boundary fill boundary colour पर रुकता है; flood fill अंदर का colour बदलता है। Odd–even vs non-zero winding.",
      "Rz: x′ = x cos θ − y sin θ, y′ = x sin θ + y cos θ, z′ = z. Composite: सबसे right वाली पहले। Pipeline: modelling → world → viewing → projection → NDC → device.",
      "Bézier: degree n ↔ n + 1 points, ends से गुज़रता है, convex hull, global control. B-spline: local control, degree point count से independent. Hermite: end points + tangents.",
      "I = का Ia + Il[kd (N·L) + ks (R·V)ⁿ]. Quality और cost में Flat < Gouraud (intensity interpolate) < Phong (normals interpolate)."
    ]
  },
  "ai-knowledge": {
    "notes": [
      "Knowledge representation: semantic networks (nodes + labelled links, IS-A/inheritance), frames (slots और fillers, defaults, procedural attachments — Minsky), scripts (तय event sequences: entry conditions, roles, props, scenes, results — Schank का restaurant script), conceptual dependency (language-independent primitives जैसे ATRANS, PTRANS, MTRANS, INGEST), ontologies (formal shared vocabularies — OWL, RDF), production rules.",
      "Fuzzy sets: membership μA(x) ∈ [0, 1]; membership functions — triangular, trapezoidal, Gaussian. Operations: union = max, intersection = min, complement = 1 − μ; α-cut = {x | μ(x) ≥ α}. Fuzzy relations max–min composition से जुड़ते हैं। Linguistic variables (temperature = {cold, warm, hot}) और hedges (very = μ², somewhat = √μ).",
      "Fuzzy inference: crisp inputs का fuzzification → rule evaluation (IF–THEN, AND के लिए min, OR के लिए max) → rule outputs का aggregation → defuzzification (centroid / centre of gravity, mean of maximum, max-membership). Mamdani inference के consequents fuzzy होते हैं; Sugeno (TSK) के crisp function consequents. Applications: washing machines, ACs, metro braking.",
      "Multi-agent systems: agents autonomous, reactive, pro-active और social होते हैं; architectures — reactive, deliberative (BDI: beliefs, desires, intentions), hybrid. Agent communication languages (KQML, FIPA-ACL) के performatives (inform, request, query) से communication; coordination, cooperation, negotiation (contract net protocol). Semantic web: RDF triples (subject–predicate–object), knowledge sharing के लिए OWL ontologies.",
      "Planning extras: hierarchical planning (HTN — high-level tasks को तोड़ना), non-linear (partial-order) planning, conditional planning. Scripts और frames expectation-driven reasoning में मदद करते हैं; expert systems knowledge को certainty factors वाले rules की तरह रखते हैं।",
      "Learning: supervised (labelled data — classification, regression), unsupervised (clustering, dimensionality reduction), reinforcement (agent, states, actions, rewards; Q-learning update Q(s, a) ← Q(s, a) + α[r + γ max Q(s′, a′) − Q(s, a)]). Perceptron rule: w ← w + η(t − y)x. Back-propagation = chain rule के साथ gradient descent. SOM (Kohonen): unsupervised, grid पर competitive learning. Hopfield: recurrent, symmetric weights, energy minimisation, associative memory. SVM: maximum-margin hyperplane; k-NN: k सबसे पास के neighbours की majority class."
    ],
    "simple": [
      "Frames ख़ाली जगहों (slots) वाले forms जैसे हैं — 'Car' frame में wheels: default 4. Scripts routines के frames हैं, जैसे restaurant में खाने के steps, ताकि system बिना बताए भी अंदाज़ा लगा सके की क्या हुआ। Conceptual dependency मतलब को कुछ basic actions से लिखता है, इसलिए 'दिया' और 'सौंप दिया' दोनों ATRANS बन जाते हैं।",
      "Normal sets हाँ या ना कहते हैं: आप लंबे हो या नहीं। Fuzzy sets 'थोड़ा लंबा' allow करते हैं — 0 और 1 के बीच एक degree. Fuzzy sets जोड़ने के simple rules हैं: OR बड़ी degree लेता है, AND छोटी, NOT 1 minus degree है।",
      "Fuzzy controller एक तजुर्बेकार operator की तरह काम करता है: exact readings को शब्दों में बदलता है ('काफ़ी गरम'), अनुभव के rules लगाता है ('अगर गरम तो fan high'), सलाह जोड़ता है, और use वापस exact setting में बदलता है (defuzzification, आम तौर पर 'centre of gravity').",
      "Agents software helpers हैं जो ख़ुद काम करते हैं। Multi-agent system में वो एक common भाषा (जैसे KQML) में बात करते हैं और negotiate करते हैं — एक agent काम announce करता है और बाक़ी उसके लिए bid करते हैं (contract net). Semantic web web data को simple sentences (subject–predicate–object) की तरह लिखता है ताकि agents use समझ सकें।",
      "Machines तीन तरीक़ों से सीखती हैं: answers देने वाले teacher के साथ (supervised), अकेले patterns ढूँढकर (unsupervised), या rewards के साथ trial and error से जैसे pet को train करना (reinforcement). Perceptron हर ग़लती पर अपने weights थोड़ा adjust करता है; गहरे networks error को पीछे भेजकर सीखते हैं (back-propagation)."
    ],
    "remember": [
      "Frames = slots + defaults (Minsky). Scripts = event sequences (Schank). CD primitives: ATRANS (possession), PTRANS (जगह), MTRANS (information), INGEST. Ontologies = OWL/RDF.",
      "∪ = max, ∩ = min, complement = 1 − μ. α-cut = {μ ≥ α}. very = μ², somewhat = √μ. Relations के लिए max–min composition.",
      "Fuzzify → rules (AND = min, OR = max) → aggregate → defuzzify (centroid). Mamdani = fuzzy outputs; Sugeno = crisp function outputs.",
      "BDI = Beliefs, Desires, Intentions. ACL: KQML, FIPA-ACL. Contract net = announce → bid → award. RDF triple = subject–predicate–object; OWL = ontology.",
      "Supervised = labelled; unsupervised = clustering; reinforcement = rewards (Q-learning). Perceptron: w ← w + η(t − y)x (सिर्फ़ linearly separable). SOM = unsupervised; Hopfield = recurrent associative memory."
    ]
  },
  "apt-spatial": {
    "notes": [
      "Shape transformations: rotation (90°/180°/270°, clockwise vs anticlockwise), mirror image (vertical mirror में left–right बदलते हैं, top–bottom same), water image (top–bottom बदलते हैं). 90° clockwise rotation फिर mirror उल्टे order के बराबर नहीं है — steps order में लगाओ।",
      "Paper folding और cutting: उल्टे order में step by step खोलो; हर fold holes को double करता है; fold line पर का hole एक hole बनता है जो दोनों हिस्सों में symmetric खुलता है।",
      "Counting figures: अगर triangle के apex से lines उसके base को k segments में काटें, तो triangles = k(k + 1)/2; n × n grid में squares = n(n + 1)(2n + 1)/6; m × n grid में rectangles = C(m + 1, 2) × C(n + 1, 2).",
      "Cubes और dice: standard die में opposite faces का जोड़ 7; दो views से, दोनों positions में common face opposites ढूँढने में मदद करता है; adjacent faces कभी opposite नहीं हो सकते। सारे faces पर painted cube n³ छोटे cubes में कटा: 3 faces painted = 8 (corners), 2 faces = 12(n − 2), 1 face = 6(n − 2)², कोई नहीं = (n − 2)³.",
      "Analytical reasoning: analogy (पहले pair का relation ढूँढो, दूसरे पर लगाओ), classification/odd one out, numerical relations (series, ratios), deduction (conclusion ज़रूर follow करे) और induction (cases से संभव generalisation).",
      "2D/3D patterns: faces/edges/vertices गिनो (Euler: convex polyhedra के लिए V − E + F = 2); दिए गए cube में fold होने वाला net पहचानो (cube के 11 अलग nets होते हैं)."
    ],
    "simple": [
      "सोचो एक card mirror के सामने पकड़ा है: left और right बदल जाते हैं, पर ऊपर ऊपर ही रहता है। पानी में (नीचे झील), ऊपर और नीचे बदल जाते हैं, पर left left ही रहता है। Rotation के लिए एक ख़ास निशान पर नज़र रखो और use step by step घुमाओ।",
      "जब paper fold करके punch करते हैं, हर layer में hole बनता है। Paper को उल्टे order में step by step खोलो, हर hole को fold line के पार reflection की तरह copy करते हुए। Shapes गिनने के लिए पहले छोटे गिनो, फिर कई टुकड़ों से बने बड़े।",
      "Normal die पर opposite faces का जोड़ 7 होता है। जब die के दो views में एक face common हो, उसके आस-पास के faces compare करके opposite faces पता करो; जो faces साथ-साथ दिखते हैं वो कभी opposite नहीं हो सकते। Painted cube को छोटे cubes में काटने पर painted corners, painted edges और painted face centres होते हैं — formulas use करो।",
      "Analogy: समझो पहला pair कैसे जुड़ा है, फिर वही relation दोहराओ। Odd one out: ढूँढो एक को छोड़कर सब में क्या common है। Deduction facts से पक्का answer देता है; induction examples से general rule का अंदाज़ा लगाता है — वो ग़लत भी हो सकता है।"
    ],
    "remember": [
      "Mirror (vertical): left ↔ right. Water: top ↔ bottom. Clock mirror = 11:60 − time.",
      "हर fold holes double करता है। n × n grid में squares = Σk² = n(n + 1)(2n + 1)/6. m × n grid में rectangles = C(m + 1, 2) × C(n + 1, 2).",
      "Painted n³: 3 faces 8, 2 faces 12(n − 2), 1 face 6(n − 2)², कोई नहीं (n − 2)³. Cube के 11 nets. V − E + F = 2.",
      "Deduction = पक्का (general → particular). Induction = संभव (examples → rule). सिर्फ़ वही conclusions चुनो जो ज़रूर follow करें।"
    ]
  },
  "quant-misc": {
    "notes": [
      "2D: triangle ½ × base × height (Heron √(s(s − a)(s − b)(s − c))), equilateral (√3/4)a², circle πr² और circumference 2πr, sector (θ/360) × πr², rectangle l × b, trapezium ½(a + b)h, rhombus ½ d₁d₂.",
      "3D: cube 6a² surface, a³ volume; cuboid 2(lb + bh + hl), lbh; cylinder curved 2πrh, total 2πr(r + h), volume πr²h; cone curved πrl (l = √(r² + h²)), volume ⅓πr²h; sphere 4πr², ⁴⁄₃πr³; hemisphere total 3πr², ⅔πr³.",
      "Permutations nPr = n!/(n − r)!; combinations nCr = n!/(r!(n − r)!); circular arrangements (n − 1)!; repeated letters वाले word के arrangements = n!/(p!q!…); n में से कम से कम एक चुनना = 2ⁿ − 1.",
      "Probability = favourable/total. Coins (2ⁿ outcomes), दो dice (36 outcomes; sum 7 सबसे ज़्यादा संभव, 6/36), 52 cards का pack (4 suits × 13; 12 face cards; 4 aces). P(not A) = 1 − P(A); P(A or B) = P(A) + P(B) − P(A and B).",
      "Problems on ages: present age को x मानकर equations बनाओ; 'n साल पहले' मतलब हर इंसान से n घटाओ; दो लोगों की age का अंतर कभी नहीं बदलता।",
      "DI/GATE के लिए statistics: mean, median, mode, range; लगातार numbers का average = (first + last)/2; weighted average = Σ wᵢxᵢ / Σ wᵢ. Data sufficiency: decide करो statement I अकेला, II अकेला, दोनों साथ, कोई भी एक, या कोई नहीं काफ़ी है — पूरा solve मत करो।"
    ],
    "simple": [
      "Mensuration shapes नापने के बारे में है: area बताता है shape कितना फ़र्श घेरती है, volume बताता है container कितना पानी रखता है। Formulas की एक छोटी table सीख लो और ज़्यादातर questions एक line का calculation बन जाते हैं।",
      "Permutation arrange करना है (order matter करता है — password); combination चुनना है (order matter नहीं करता — team). अगर कुछ repeat हो, तो un repeats को आपस में जितने तरीक़ों से shuffle कर सकते हो उससे divide करो।",
      "Probability बस 'अच्छे cases ÷ सारे cases' है। 'कम से कम एक' के लिए 'कोई नहीं' का chance 1 से घटाना आसान है। दो dice के साथ 36 बराबर संभव outcomes हैं; cards के pack के साथ 52.",
      "Age problems आसान equations बन जाती हैं: आज की age को x कहो, 'साल पहले' के लिए घटाओ, 'साल बाद' के लिए जोड़ो। याद रखो दो लोगों की age का अंतर कभी नहीं बदलता। Data sufficiency में solve मत करो — सिर्फ़ decide करो कि कर सकते हो या नहीं।"
    ],
    "remember": [
      "Cylinder πr²h, cone ⅓πr²h, sphere ⁴⁄₃πr³. Curved: cylinder 2πrh, cone πrl, sphere 4πr². Square की side +x% → area +(2x + x²/100)%.",
      "nPr = n!/(n − r)!, nCr = n!/(r!(n − r)!). Circular = (n − 1)!. Repeated letters ÷ p!q!. कम से कम एक = 2ⁿ − 1.",
      "P(कम से कम एक) = 1 − P(कोई नहीं). दो dice: sum 7 का 6/36. Cards: हर suit में 13, 12 face cards, 4 aces.",
      "Age gap constant है। लगातार numbers का average = (first + last)/2. DS: I अकेला, II अकेला, फिर साथ check करो।"
    ]
  },
  "reason-misc": {
    "notes": [
      "Order & ranking: total = ऊपर से rank + नीचे से rank − 1; A और B के बीच log = उनकी positions का अंतर − 1 (same end से). Positions बदलना: एक इंसान की नई rank से total निकालो।",
      "Machine input–output: input को step I और step II से compare करके rule ढूँढो — आम patterns: हर step में left से एक word alphabetically, numbers ascending/descending order में, बारी-बारी word और number, या fixed arithmetic change. Steps की गिनती = move हुए elements की गिनती (आख़िरी step दो भी रख सकता है).",
      "Data sufficiency (reasoning): पहले statement I अकेला, फिर II अकेला, फिर दोनों check करो; answer options — I अकेला काफ़ी, II अकेला काफ़ी, कोई भी एक अकेला, दोनों साथ ज़रूरी, कोई भी काफ़ी नहीं।",
      "Statement & assumption: assumption एक अनकहा premise है जो statement के मतलब के लिए सच होना ज़रूरी है; use उल्टा करो — statement टूट जाए तो वो assumption है। 'only', 'best', 'always' जैसे words आम तौर पर assumption को invalid बना देते हैं।",
      "Statement & conclusion: conclusion दिए गए facts से सीधा follow करना चाहिए (बाहर की knowledge नहीं). Course of action: practical, problem solve/कम करे, extreme नहीं। Cause & effect: पहचानो कौन-सा event दूसरे को जन्म देता है, या दोनों किसी common cause के effects हैं।",
      "Coded inequalities: @, #, $ जैसे symbols >, <, =, ≥, ≤ के लिए होते हैं; पहले decode करो, फिर inequality rules लगाओ (उल्टी directions → कोई relation नहीं; 'either–or' जब दोनों conclusions मिलकर सारे cases cover करें)."
    ],
    "simple": [
      "Ranking queue में खड़े होने जैसा है: अगर आप आगे से 5th और पीछे से 8th हो, तो queue में 5 + 8 − 1 = 12 log हैं (आप दो बार गिने गए).",
      "Input–output एक machine है जो एक line को secret rule से step by step shuffle करती है। Rule पता करने के लिए पहले दो steps ध्यान से देखो (पहले सबसे छोटा number? alphabetical word पहले?), फिर बाक़ी steps एक साफ़ table में ख़ुद करो।",
      "Data sufficiency में आप judge हो, solver नहीं: बस decide करो कि clues काफ़ी हैं या नहीं। Coded inequalities में पहले symbols को वापस >, <, = में बदलो, फिर chain follow करो — उल्टी तरफ़ point करते arrows मतलब 'कोई relation नहीं'.",
      "Critical reasoning पूछता है statement के पीछे क्या छिपा है। Assumption वो है जो बोलने वाला चुपचाप मानता है; conclusion वो है जो पक्का follow करता है; course of action एक समझदार अगला क़दम है। 'only' या 'always' जैसे extreme words से सावधान रहो।"
    ],
    "remember": [
      "Total = left + right − 1. दूसरे end से position = total − position + 1. बीच में = |p1 − p2| − 1.",
      "Rule Input → Step I → Step II से ढूँढो। जो elements पहले से जगह पर हैं उन्हें step नहीं चाहिए; आख़िरी step दो रख सकता है।",
      "DS: I अकेला / II अकेला / कोई भी एक / दोनों / कोई नहीं। Chain में उल्टे signs → कोई relation नहीं। Complementary conclusions → either–or.",
      "Assumption को उल्टा करो — statement टूटे तो वो implicit है। Conclusions: बाहर की knowledge नहीं। Course of action: practical, extreme नहीं।"
    ]
  },
  "ga-banking": {
    "notes": [
      "RBI: 1 April 1935 को RBI Act 1934 के under बना, 1 January 1949 को nationalise हुआ, HQ Mumbai. काम: monetary authority, currency issue करना (₹1 notes/coins छोड़कर — वो Government of India के), government और banks का banker, regulator, foreign-exchange manager (FEMA 1999), payment-system regulator.",
      "Monetary policy tools: repo rate (RBI banks को उधार देता है), standing deposit facility (SDF — 2022 से corridor का floor), marginal standing facility (MSF — ceiling), bank rate, CRR (RBI के पास रखा cash), SLR (bank के पास रखे liquid assets), open market operations. Monetary Policy Committee के 6 members हैं (Governor समेत 3 RBI के, 3 external) और target CPI inflation 4% ± 2% है। Exam से पहले latest repo rate ज़रूर check करो।",
      "Banks के types: scheduled commercial banks (public sector, private, foreign, regional rural banks), small finance banks, payments banks (हर customer के ₹2 lakh तक deposits, loan नहीं दे सकते), cooperative banks; NBFCs loan देते हैं पर demand deposits नहीं ले सकते और cheques नहीं दे सकते।",
      "Asset quality: loan NPA तब बनता है जब interest/principal 90 दिन से ज़्यादा overdue हो; SMA-0 (1–30 दिन), SMA-1 (31–60), SMA-2 (61–90). NPA classes: sub-standard, doubtful, loss. Recovery laws: SARFAESI Act 2002, Insolvency and Bankruptcy Code 2016, DRTs, Lok Adalats.",
      "Capital और safety: Basel III norms — India में minimum CRAR 9% + capital conservation buffer 2.5%; DICGC हर depositor के हर bank में ₹5 lakh तक deposits insure करता है; complaints RBI Integrated Ombudsman Scheme (2021) में जाती हैं।",
      "Payments: NEFT (Dec 2019 से 24×7, आधे-आधे घंटे के batches), RTGS (minimum ₹2 lakh, real time, Dec 2020 से 24×7), IMPS (NPCI, 24×7), UPI (NPCI, 2016), NACH, AePS, BBPS, RuPay, CTS cheque clearing, FASTag, e₹ (2022 से RBI का CBDC pilot). Financial inclusion: PMJDY (2014), Mudra loans (Shishu, Kishor, Tarun), Stand-Up India, priority-sector lending target ANBC का 40%."
    ],
    "simple": [
      "RBI 'banks का bank' है — सब banks का head teacher जैसा। ये पैसा छापता है, क़ीमतों को control में रखता है, banks की निगरानी करता है और payment systems चलाता है। छह members की committee (MPC) interest rates तय करती है ताकि inflation 4% के आस-पास रहे।",
      "RBI पैसे को पानी के नल की तरह control करता है। क़ीमतें ठंडी करनी हों तो repo rate या CRR बढ़ाता है (नल tight — loans महँगे, कम पैसा बहता है). Growth बढ़ानी हो तो घटाता है (नल ढीला). CRR RBI के पास रखा cash है; SLR bank के पास ख़ुद रखे safe assets हैं।",
      "हर bank सब कुछ नहीं करता। Payments banks bank licence वाले digital wallet जैसे हैं — आपका पैसा (₹2 lakh तक) रखते हैं पर loan नहीं दे सकते। Small finance banks छोटे businesses को loan देते हैं। NBFCs loan देते हैं पर savings-account deposits नहीं ले सकते।",
      "जब borrower 90 दिन से ज़्यादा payment नहीं करता, loan 'bad loan' (NPA) बन जाता है। उससे पहले use SMA-0, 1, 2 की चेतावनी labels मिलती हैं। Banks को safety cushion की तरह काफ़ी capital (Basel III) रखना पड़ता है, और आपके deposits DICGC द्वारा हर bank में ₹5 lakh तक insure होते हैं।",
      "India में पैसा RBI और NPCI की बनाई पटरियों पर चलता है: NEFT (batches), RTGS (बड़े amounts तुरंत, ₹2 lakh+), IMPS और UPI (तुरंत, कभी भी). Jan Dhan जैसी inclusion schemes सबको banking में लाती हैं।"
    ],
    "remember": [
      "RBI: 1 Apr 1935, nationalised 1949, Mumbai. MPC 6 members, Governor chair, CPI target 4% ± 2%. ₹1 note → Govt of India.",
      "Repo = RBI banks को उधार देता है। SDF = floor, MSF = ceiling. CRR RBI के पास (interest नहीं), SLR bank के पास। OMO buy = पैसा अंदर।",
      "Payments bank: ₹2 lakh limit, loans नहीं। SFB: 75% priority lending. NBFC: demand deposits नहीं, cheques नहीं। Nationalisation 1969 (14) और 1980 (6).",
      "NPA > 90 दिन। SMA-0 1–30, SMA-1 31–60, SMA-2 61–90. CRAR 9% + 2.5% CCB. DICGC ₹5 lakh. SARFAESI 2002, IBC 2016.",
      "NEFT 24×7 Dec 2019; RTGS min ₹2 lakh, 24×7 Dec 2020; UPI 2016 (NPCI). Mudra: Shishu ≤ ₹50k, Kishor ≤ ₹5 lakh, Tarun ≤ ₹10 lakh. PSL 40% ANBC."
    ]
  },
  "ga-economy": {
    "notes": [
      "National income: GDP (देश के अंदर), GNP = GDP + net factor income from abroad, NNP = GNP − depreciation; nominal vs real (inflation-adjusted). Inflation: CPI (NSO, MoSPI release करता है — RBI target के लिए use) और WPI (Office of the Economic Adviser, DPIIT).",
      "Union Budget = 'Annual Financial Statement' (Article 112). Fiscal deficit = total expenditure − (revenue receipts + non-debt capital receipts); revenue deficit = revenue expenditure − revenue receipts; primary deficit = fiscal deficit − interest payments. FRBM Act 2003 deficit targets तय करता है।",
      "GST: 1 July 2017 को launch (101st Constitutional Amendment); Article 279A के under GST Council, जिसके chairman Union Finance Minister हैं; intra-state supply पर CGST + SGST और inter-state पर IGST. Direct taxes (income tax, corporate tax) vs indirect taxes (GST, customs).",
      "Financial markets और regulators: money market (91/182/364 दिन के T-bills, call money, CPs, CDs) vs capital market (shares, bonds). SEBI (1988, statutory 1992, Mumbai), BSE (1875, Sensex 30), NSE (1992, Nifty 50), IRDAI (insurance, Hyderabad), PFRDA (pensions, NPS).",
      "Development institutions: NABARD (1982, Mumbai — agriculture और rural credit), SIDBI (1990, Lucknow — MSMEs), EXIM Bank (1982), NHB (1988 — housing). International: IMF और World Bank (Bretton Woods 1944, Washington DC), WTO (1995, Geneva), ADB (1966, Manila), AIIB (2016, Beijing), BRICS का New Development Bank (Shanghai), BIS (1930, Basel).",
      "Schemes: Make in India (2014), Digital India (2015), Startup India (2016), PM-KISAN (farmers को साल में 3 instalments में ₹6,000, 2019), PLI schemes (2020), Ayushman भारत PM-JAY (हर family को साल का ₹5 lakh health cover, 2018), PMJJBY, PMSBY, Atal Pension Yojana (2015). Current figures (budget size, growth, repo rate) हर साल बदलते हैं — इन्हें latest Economic Survey और Budget से सीखो।"
    ],
    "simple": [
      "GDP साल भर में देश में बनी हर चीज़ की कुल value है। Real GDP बढ़ती क़ीमतों का असर हटा देता है। Inflation मतलब क़ीमतें बढ़ना: CPI देखता है shoppers क्या देते हैं, WPI wholesale क़ीमतें देखता है।",
      "Budget सरकार का साल भर का income और ख़र्च का plan है। जब ख़र्च income से ज़्यादा हो, वो gap fiscal deficit है, जो उधार से भरा जाता है। GST goods और services पर एक tax है जो centre और states में बाँटता है।",
      "Money market short-term उधार के लिए है (दिनों से एक साल तक), जैसे T-bills; capital market long-term पैसे के लिए, जैसे shares और bonds. SEBI share market का referee है; RBI banks का referee है।",
      "ख़ास banks ख़ास sectors की मदद करते हैं: NABARD farmers और गाँव के लिए, SIDBI छोटे industries के लिए, EXIM Bank exporters के लिए। IMF और World Bank जैसी global bodies देशों की मदद करती हैं; Basel में BIS 'central banks का central bank' है।",
      "Schemes के static facts (साल, benefit) एक बार सीख सकते हो। Current affairs रोज़ बदलते हैं, इसलिए आदत बनाओ: 30 minute newspaper, fixed headings वाली GA notebook, और monthly revision capsule."
    ],
    "remember": [
      "GNP = GDP + NFIA. NNP = GNP − depreciation. CPI → NSO (RBI target); WPI → Office of Economic Adviser. Real ≈ nominal − inflation.",
      "Art. 112 = Annual Financial Statement. FD = expenditure − (revenue + non-debt capital receipts). PD = FD − interest. GST 1 July 2017, 101st Amendment, Council Art. 279A.",
      "T-bills 91/182/364 दिन। SEBI 1988 (statutory 1992). BSE 1875 Sensex 30; NSE 1992 Nifty 50. IPO = primary market.",
      "NABARD 1982 Mumbai; SIDBI 1990 Lucknow; EXIM 1982. IMF/WB Washington; WTO Geneva 1995; ADB Manila; AIIB Beijing; NDB Shanghai; BIS Basel.",
      "PM-KISAN ₹6,000/साल (3 × ₹2,000). PM-JAY ₹5 lakh. Digital India 2015, Startup India 2016. Current affairs के पिछले 6 महीने सबसे ज़रूरी।"
    ]
  },
  "ga-insurance": {
    "notes": [
      "Insurance के principles: utmost good faith (uberrimae fidei), insurable interest, indemnity (life insurance के लिए नहीं), contribution, subrogation, proximate cause, loss minimisation.",
      "Life insurance types: term (सिर्फ़ risk cover, सबसे सस्ता), endowment (cover + savings), whole life, money-back, ULIP (market-linked), annuity/pension. General insurance: health, motor (Motor Vehicles Act 1988 के under third-party cover compulsory), fire, marine, crop, travel.",
      "History: LIC 1 September 1956 को LIC Act 1956 के under बना (HQ Mumbai; May 2022 में list हुआ). General insurance GIBNA Act 1972 से nationalise हुआ (GIC Re reinsurer). IRDAI IRDA Act 1999 के under बना (HQ Hyderabad) insurance को regulate और promote करने के लिए।",
      "Key terms: premium, sum assured, policyholder, nominee, maturity, surrender value, claim-settlement ratio, reinsurance (insurers का insurance), bancassurance (banks के through insurance बेचना), free-look period (अब नए policies के लिए 30 दिन), grace period, insurance ombudsman (Insurance Ombudsman Rules 2017).",
      "Social-security schemes: PMJJBY (₹2 lakh life cover, साल का premium ₹436, age 18–50), PMSBY (₹2 lakh accidental death cover, ₹20 साल, age 18–70), PM Fasal Bima Yojana (crop insurance, 2016), Ayushman भारत PM-JAY (₹5 lakh health cover), Atal Pension Yojana.",
      "Insurance exams के लिए financial-market awareness: mutual funds (NAV, SIP, SEBI regulate करता है), bonds और debentures, IPO, primary vs secondary market, stock indices (Sensex, Nifty), NPS (PFRDA). Insurance में FDI limit 74% से 100% की तरफ़ बढ़ी — exam से पहले current limit confirm करो।"
    ],
    "simple": [
      "Insurance बहुत लोगों का risk बाँटना है: हर एक थोड़ा देता है, और जिनके साथ बुरा होता है उन्हें वापस मिलता है। Principles इसे fair बनाते हैं — सच बोलो (utmost good faith), सिर्फ़ वही insure करो जिसका नुक़सान हो सकता है (insurable interest), और सिर्फ़ अपना नुक़सान वापस लो, profit नहीं (indemnity — life के लिए नहीं).",
      "Life insurance 1956 में nationalise हुआ जब LIC बना; general insurance 1972 में। Private companies 1999 के बाद वापस आई, जब sector को Hyderabad से regulate करने के लिए IRDAI बना।",
      "Insurance की अपनी शब्दावली है: premium जो आप देते हो, sum assured जिसका वादा है, nominee जिसे मिलता है, surrender value जो जल्दी छोड़ने पर मिलती है, और free-look period नए policy को लौटाने देता है।",
      "सरकार banks के through सस्ते safety nets देती है: PMJJBY (₹436 साल में ₹2 lakh life cover) और PMSBY (सिर्फ़ ₹20 साल में ₹2 lakh accident cover), साथ में pensions (APY) और crop insurance (PMFBY)."
    ],
    "remember": [
      "Principles: good faith, insurable interest, indemnity (life नहीं), contribution, subrogation, proximate cause. Third-party motor cover compulsory (MV Act 1988).",
      "LIC 1 Sept 1956 (Mumbai), IPO May 2022. GIBNA 1972, GIC Re = reinsurer. IRDA Act 1999, IRDAI Hyderabad. Malhotra Committee 1993.",
      "Free-look 30 दिन। Grace 30 दिन (monthly 15). Reinsurance = insurer का insurance. Bancassurance = banks insurance बेचते हैं। Ombudsman Rules 2017.",
      "PMJJBY ₹2 lakh, ₹436, age 18–50. PMSBY ₹2 lakh, ₹20, age 18–70. APY ₹1,000–5,000 pension (PFRDA). PMFBY 2% kharif, 1.5% rabi."
    ]
  }
};
