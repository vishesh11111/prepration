import type { HinglishTopic } from "./types";

/** हिंदी + English (technical terms English में). */
export const HL_OS: Record<string, HinglishTopic> = {
  "os-process": {
    "notes": [
      "Process states: new → ready → running → waiting → terminated. PCB में PID, state, program counter, registers, memory और I/O info होती है। Context switch PCBs को save और restore करता है।",
      "Threads code, data और files share करते हैं पर उनका अपना stack, registers और program counter होता है। User-level threads fast हैं पर एक blocking call सबको block कर देती है; kernel-level threads को OS schedule करता है।",
      "Scheduling: FCFS (non-preemptive, convoy effect), SJF (सबसे कम average waiting time, लंबे jobs starve हो सकते हैं), SRTF (preemptive SJF), Priority (starvation → ageing से fix), Round Robin (time quantum; बहुत बड़ा → FCFS, बहुत छोटा → overhead), multilevel (feedback) queues.",
      "Turnaround time = completion − arrival; waiting time = turnaround − burst; response time = पहली बार चलना − arrival.",
      "Long-term scheduler degree of multiprogramming control करता है; short-term (CPU) scheduler सबसे ज़्यादा बार चलता है; medium-term swapping सँभालता है।",
      "fork() child process बनाता है: लगातार n fork calls 2^n − 1 नए processes बनाती हैं। Zombie: ख़त्म हो गया पर parent ने अभी collect नहीं किया; orphan: parent पहले ख़त्म हो गया।"
    ],
    "simple": [
      "Operating system computer का manager है: CPU, memory, files और devices को programs में बाँटता है और उन्हें एक दूसरे से बचाता है।\n\nProgram काग़ज़ पर लिखी recipe है (disk पर एक file). Process वही recipe है जो अभी पक रही है — उसकी अपनी memory, अभी का step (program counter) और state होती है।\n\nStates: New → Ready (CPU का wait) → Running → Waiting (I/O का wait, जैसे disk) → वापस Ready → Terminated. Process की सारी details उसके PCB (Process Control Block) में होती हैं — उसका 'ID card'.",
      "Thread process के अंदर एक 'worker' है। एक process (जैसे browser) के कई threads हो सकते हैं: एक download करता है, एक page बनाता है, एक video चलाता है। Threads process का code, data और open files share करते हैं, पर हर एक का अपना stack, registers और program counter होता है।\n\n• User-level threads: library manage करती है; fast, पर एक block हो तो पूरा process block.\n• Kernel-level threads: OS manage करता है; बनाने में slow, पर एक के block होने से बाक़ी नहीं रुकते।\nModels: many-to-one, one-to-one (Linux, Windows), many-to-many.",
      "तीन schedulers एक busy office के managers जैसे हैं:\n• Long-term scheduler: decide करता है कौन-से नए jobs memory में ADMIT होंगे (कितने programs चलेंगे — degree of multiprogramming).\n• Short-term scheduler (CPU scheduler): चुनता है अगला CPU किस ready process को मिले — बहुत बार चलता है, fast होना चाहिए।\n• Medium-term scheduler: processes को कुछ देर के लिए memory से disk पर बाहर भेजता है (swapping) और वापस लाता है।\n\nContext switch: current process की state उसके PCB में save करना और अगले की load करना — सिर्फ़ overhead, कोई काम का काम नहीं।",
      "CPU scheduling decide करता है अगला CPU कौन use करेगा — जैसे doctor decide करता है कौन-से patient को देखे।\n• FCFS: जो पहले आया वो पहले (counter की line). Simple, पर एक लंबा job सबको रुकवा देता है (convoy effect).\n• SJF: shortest job first — सबसे कम average waiting time, पर लंबे jobs starve हो सकते हैं।\n• SRTF: pre-emptive SJF — नया आया छोटा job बीच में रोक सकता है।\n• Priority: सबसे ज़रूरी पहले; starvation को ageing से ठीक करो।\n• Round Robin: सबको बारी-बारी fixed time slice (quantum) — fair, time-sharing के लिए अच्छा।",
      "Gantt-chart questions के लिए तीन formulas:\n• Turnaround time (TAT) = completion time − arrival time.\n• Waiting time (WT) = TAT − burst time.\n• Response time = पहली बार चलने का time − arrival time.\nपहले timeline बनाओ, फिर table भरो। ज़्यादातर ग़लतियाँ drawing छोड़ने से होती हैं।",
      "fork() चलते process की copy बनाता है: call के बाद दो processes same code चला रहे होते हैं। Child में 0 return करता है और parent में child का PID.\n\nहर fork() processes को double करता है। लगातार n fork() calls → कुल 2ⁿ processes, जिनमें 2ⁿ − 1 नए children.\n\nZombie: child ख़त्म हो गया पर parent ने उसका exit status collect नहीं किया (wait() नहीं). Orphan: parent पहले mar गया — init/systemd child को गोद ले लेता है।"
    ],
    "remember": [
      "PCB में: PID, state, program counter, registers, memory info, open files, priority. Waiting → Running सीधा कभी allowed नहीं।",
      "Threads code + data + files share करते हैं; हर एक का अपना stack + registers + PC. Thread switch process switch से सस्ता है।",
      "Long = admission, Short = CPU, Medium = swapping. Dispatcher असली context switch करता है (dispatch latency).",
      "बहुत बड़े quantum वाला RR = FCFS. बहुत छोटे quantum वाला RR = बहुत ज़्यादा context switches.",
      "TAT = CT − AT. WT = TAT − BT. RT = पहला start − AT.",
      "n forks → 2ⁿ processes, 2ⁿ − 1 children. fork() child को 0, parent को child PID, error पर −1 देता है।"
    ]
  },
  "os-sync": {
    "notes": [
      "Critical-section solution को mutual exclusion, progress और bounded waiting देना चाहिए। Peterson's solution दो processes के लिए काम करता है।",
      "Semaphore: wait (P) घटाता है, signal (V) बढ़ाता है। Binary semaphore mutex जैसा काम करता है; counting semaphore n resources control करता है। Classic problems: producer–consumer, readers–writers, dining philosophers.",
      "Deadlock के लिए चारों Coffman conditions ज़रूरी: mutual exclusion, hold-and-wait, no preemption, circular wait.",
      "Handling: prevention (एक condition तोड़ो), avoidance (Banker's algorithm — safe state में रहो), detection & recovery, ignorance (ostrich algorithm — ज़्यादातर OS यही use करते हैं).",
      "n processes हर एक को max k instances चाहिए, तो total resources ≥ n(k − 1) + 1 होने पर deadlock possible ही नहीं।",
      "Monitors अपने आप mutual exclusion देते हैं, wait के लिए condition variables के साथ। Busy waiting = spinlock."
    ],
    "simple": [
      "जब दो processes same shared data को एक साथ बदलते हैं, result इस पर depend करता है कि पहले कौन गया — ये race condition है। Example: दो ATMs same balance ₹1000 पढ़ते हैं, दोनों ₹500 घटाकर ₹500 लिखते हैं — ₹500 ग़ायब।\n\nजो code shared data को छूता है वो critical section है। सही solution में ये तीन होने चाहिए:\n1. Mutual exclusion — अंदर एक वक़्त में सिर्फ़ एक।\n2. Progress — अंदर कोई नहीं तो जो अंदर जाना चाहता है use जल्दी जाने दो।\n3. Bounded waiting — कोई हमेशा के लिए wait न करे।",
      "Peterson's solution दो लोगों का तमीज़ वाला rule है जो दो variables use करता है: flag[i] = 'मुझे अंदर जाना है' और turn = 'किसकी बारी है'. हर process कहता है 'मुझे जाना है, पर पहले आप जाओ' (turn दूसरे को देता है). अंदर सिर्फ़ एक हो सकता है; 2 processes के लिए तीनों requirements पूरी करता है।\n\nHardware की मदद: Test-and-Set एक special instruction है जो lock पढ़ता है और use true set करता है एक ही अटूट (atomic) step में, इसलिए दो processes दोनों lock नहीं ले सकते।",
      "Semaphore entry control करने वाला counter है, parking lot के tokens जैसा।\n• wait(S) / P(S): token लो — S = S − 1; token न बचा हो तो wait करो।\n• signal(S) / V(S): token वापस दो — S = S + 1, wait कर रहे process को जगाओ।\nBinary semaphore (0/1) = lock (mutex). Counting semaphore = N एक जैसे resources के लिए।\n\nClassic problems: Producer–Consumer (bounded buffer: semaphores empty, full, mutex), Readers–Writers, Dining Philosophers.",
      "Monitor programming language का दिया हुआ 'safe room' है: इसमें shared data और use करने वाले functions होते हैं, और language guarantee करती है कि अंदर एक वक़्त में सिर्फ़ एक process हो — इसलिए semaphores की तरह lock भूलने का डर नहीं।\n\nअंदर condition variables से process किसी चीज़ का wait कर सकता है (x.wait()) और दूसरे को जगा सकता है (x.signal()). कोई wait न कर रहा हो तो signal() कुछ नहीं करता (semaphore के V जैसा नहीं जो हमेशा 1 जोड़ता है).",
      "Deadlock: दो या ज़्यादा processes हमेशा के लिए एक दूसरे का wait करते हैं — जैसे एक lane के पुल पर दो गाड़ियाँ, दोनों wait कर रही हैं कि दूसरी पीछे हटे।\n\nये तभी हो सकता है जब चारों conditions सच हों:\n1. Mutual exclusion (resource share नहीं हो सकता)\n2. Hold and wait (एक पकड़ा है, दूसरे का wait)\n3. No pre-emption (resource छीना नहीं जा सकता)\n4. Circular wait (P1 P2 का wait करे, P2 P1 का)\n\nResource-allocation graph: हर resource का एक instance हो तो cycle = deadlock. कई instances हों तो cycle का मतलब सिर्फ़ deadlock POSSIBLE है।",
      "Deadlock सँभालना:\n• Prevention: 4 conditions में से एक तोड़ो (जैसे सारे resources का order fix करो और सिर्फ़ उसी order में माँगो → circular wait नहीं).\n• Avoidance: resource देने से पहले check करो कि system SAFE state में रहे — Banker's algorithm.\n• Detection & recovery: होने दो, ढूँढो, फिर processes kill करो या resources वापस लो।\n• Ignore करो (ostrich approach) — ज़्यादातर desktop OS यही करते हैं।\n\nBanker's: Need = Max − Allocation. ऐसा process ढूँढो जिसका Need ≤ Available हो, use ख़त्म होने दो, उसका Allocation Available में जोड़ो; repeat. सब ख़त्म हो सकें तो state safe है।"
    ],
    "remember": [
      "3 requirements: Mutual exclusion, Progress, Bounded waiting (ME-P-BW).",
      "Peterson = flag + turn, 2 processes के लिए, busy waiting. Test-and-Set: atomic, पर bounded waiting नहीं भी दे सकता।",
      "Final S = initial − (P की गिनती) + (V की गिनती). Negative S = wait कर रहे processes की गिनती।",
      "Monitor = high-level, automatic mutual exclusion (Java का 'synchronized' monitor जैसा काम करता है).",
      "Deadlock के लिए चारों चाहिए: ME, Hold & wait, No pre-emption, Circular wait. Min resources = Σ(nᵢ − 1) + 1.",
      "Need = Max − Allocation. Unsafe ≠ deadlock (unsafe का मतलब सिर्फ़ deadlock possible है)."
    ]
  },
  "os-memory": {
    "notes": [
      "Contiguous allocation: first fit, best fit, worst fit; external fragmentation (compaction या paging से हल); fixed partitions और pages में internal fragmentation.",
      "Paging: logical address = page number + offset; page table pages को frames से map करती है। TLB entries cache करता है: EMAT = h(t + m) + (1 − h)(t + 2m), जहाँ t = TLB time, m = memory time, h = hit ratio.",
      "Page table size = pages की गिनती × entry size; pages की गिनती = virtual address space / page size. Multi-level page tables जगह बचाती हैं।",
      "Segmentation: अलग-अलग size की logical units (code, stack…), external fragmentation होती है; segmented paging दोनों को मिलाता है।",
      "Page replacement: FIFO (Belady's anomaly — ज़्यादा frames से ज़्यादा faults हो सकते हैं), Optimal (जो page सबसे देर बाद use होगा use हटाओ; theoretical best), LRU, LFU, Clock / second chance. LRU और Optimal stack algorithms हैं (Belady's anomaly नहीं).",
      "Thrashing: system execute करने से ज़्यादा time paging में लगाता है; working-set model या page-fault-frequency से control.",
      "Page faults के साथ effective access time = (1 − p) × memory access + p × page-fault service time."
    ],
    "simple": [
      "Program 'नक़ली' addresses (logical / virtual addresses) use करता है जैसे 0 से शुरू सारी memory उसकी हो। Hardware MMU (Memory Management Unit) चुपचाप हर address को RAM की असली जगह (physical address) में बदल देता है।\n\nसबसे simple MMU relocation (base) register use करता है: physical = logical + base, और एक limit register जो program को अपने area से बाहर पढ़ने से रोकता है।",
      "Contiguous allocation हर program को memory का एक लगातार block देता है, जैसे cinema में एक group को साथ बिठाना।\n• First fit: पहला काफ़ी बड़ा hole (fast).\n• Best fit: सबसे छोटा काफ़ी बड़ा hole (छोटे बेकार gaps छोड़ता है).\n• Worst fit: सबसे बड़ा hole.\n\nFragmentation = बर्बाद memory. External: free memory है पर छोटे बिखरे टुकड़ों में (हल: compaction या paging). Internal: दिया गया block ज़रूरत से बड़ा है, अंदर का extra बर्बाद।",
      "Paging program को बराबर टुकड़ों (pages) में और RAM को same size के frames में काटती है। कोई भी page किसी भी free frame में जा सकता है — एक लगातार block की ज़रूरत नहीं। Page table बताती है कौन-सा page किस frame में है।\n\nLogical address = page number + offset. Physical = frame number + वही offset.\n\nRAM में page table देखने में एक extra memory access लगता है, इसलिए एक छोटा fast cache TLB recent translations रखता है।\nEAT = h × (TLB + mem) + (1 − h) × (TLB + 2 × mem).",
      "बड़े address space में page table ख़ुद बहुत बड़ी हो जाती है, इसलिए page table को भी page करते हैं — multi-level (hierarchical) page table, जैसे book का index → chapter index → page.\n\nPage table size = pages की गिनती × एक entry का size.",
      "Segmentation program को अलग-अलग size के logical हिस्सों में बाँटता है — code, data, stack, functions — जैसे programmer देखता है। हर segment का segment table में base और limit होता है। Address = (segment number, offset); valid तभी जब offset < limit.\n\nSegmented paging दोनों को मिलाता है: segments ख़ुद pages में बनते हैं, जिससे external fragmentation ख़त्म।",
      "Virtual memory RAM से बड़े program को भी चलने देती है, सिर्फ़ ज़रूरी pages RAM में और बाक़ी disk पर रखकर। Page तभी load होता है जब use हो (demand paging). ज़रूरी page RAM में न हो → page fault → disk से load; RAM भरी हो तो एक page बाहर फेंकना पड़ता है — page replacement algorithm चुनता है कौन-सा:\n• FIFO: सबसे पुराना बाहर।\n• Optimal: जो future में सबसे देर बाद use होगा वो बाहर (best possible — सिर्फ़ comparison के लिए).\n• LRU: जो सबसे लंबे time से use नहीं हुआ वो बाहर।",
      "Belady's anomaly: FIFO में ज़्यादा frames देने से कभी-कभी ज़्यादा page faults हो सकते हैं — हैरानी वाली बात! LRU और Optimal में ये कभी नहीं होता (ये 'stack algorithms' हैं).\n\nThrashing: जब बहुत programs चलते हैं और हर एक के पास बहुत कम frames होते हैं, system लगभग पूरा time pages अंदर-बाहर करने में लगाता है, काम नहीं करता। CPU use बहुत गिर जाता है। Fix: कम programs चलाओ, working-set model या page-fault-frequency control use करो।"
    ],
    "remember": [
      "CPU logical addresses बनाता है; MMU उन्हें physical में map करता है। Binding compile, load या execution time पर हो सकती है।",
      "Paging → external fragmentation नहीं (थोड़ा internal). Segmentation → external fragmentation.",
      "Pages की गिनती = virtual size / page size. Offset bits = log₂(page size).",
      "Pages = 2^(VA bits − offset bits). PT size = pages × PTE size. Inverted page table: हर FRAME की एक entry.",
      "Paging = fixed size, programmer को नहीं दिखता। Segmentation = variable size, दिखता है (logical units).",
      "Optimal ≤ LRU ≤ FIFO (आम तौर पर). पहले k अलग pages हमेशा faults होते हैं (k = frames).",
      "Belady → सिर्फ़ FIFO (और वैसे non-stack algorithms). Thrashing → बहुत paging, कम CPU utilisation."
    ]
  },
  "os-storage": {
    "notes": [
      "File allocation: contiguous (fast, external fragmentation), linked (random access नहीं, FAT जैसा), indexed (index block — UNIX inodes में use).",
      "UNIX inode में metadata plus direct, single-, double- और triple-indirect block pointers होते हैं; file का नाम directory entry में होता है, inode में नहीं।",
      "Disk access time = seek time + rotational latency (average = आधा rotation) + transfer time.",
      "Disk scheduling: FCFS, SSTF (shortest seek first — starve कर सकता है), SCAN (elevator — end तक जाता है), C-SCAN (एक direction, वापस jump), LOOK / C-LOOK (disk के end की जगह आख़िरी request पर मुड़ते हैं).",
      "RAID 0 striping (redundancy नहीं), RAID 1 mirroring, RAID 5 distributed parity के साथ block striping (एक disk fail झेल लेता है), RAID 6 double parity (दो failures).",
      "Free-space management: bit vector, linked list, grouping, counting."
    ],
    "simple": [
      "File disk पर data का नाम वाला collection है। OS इसके attributes रखता है (नाम, size, owner, permissions, dates).\n\nAccess methods: sequential (order में पढ़ो, cassette जैसे), direct/random (किसी भी block पर jump, CD जैसे), indexed (index देखो, फिर jump).\n\nDirectory structures: single-level (सब कुछ एक folder में), two-level (हर user का एक), tree (folders के अंदर folders — जो हम use करते हैं), acyclic graph (links से shared files).",
      "File के blocks disk पर कैसे रखे जाते हैं:\n• Contiguous: सारे blocks अगल-बगल — fast, पर external fragmentation और बढ़ाना मुश्किल।\n• Linked: हर block अगले को point करता है — fragmentation नहीं, पर सिर्फ़ sequential access (FAT links को table में रखता है).\n• Indexed: एक index block सारे block addresses list करता है — direct access support.\n\nUNIX inode: 12 direct pointers + 1 single indirect + 1 double indirect + 1 triple indirect.",
      "Hard disk घूमती platters का ढेर है; एक arm read head को tracks पर चलाता है। पढ़ने का time = seek time (arm को सही track पर ले जाना) + rotational latency (sector के head के नीचे आने का wait) + transfer time.\n\nAverage rotational latency = आधा rotation.",
      "Disk scheduling disk requests का order decide करता है ताकि arm कम चले — जैसे lift decide करती है कौन-सी floors पर रुके।\n• FCFS: आने के order में।\n• SSTF: सबसे पास वाली request पहले (दूर वाली starve हो सकती हैं).\n• SCAN (elevator): एक तरफ़ END तक जाओ, फिर पलटो।\n• C-SCAN: एक तरफ़ end तक जाओ, start पर jump करो, सिर्फ़ एक direction में serve करो।\n• LOOK / C-LOOK: SCAN / C-SCAN जैसे पर disk के end की जगह आख़िरी request पर मुड़ो।",
      "RAID speed या safety के लिए कई disks को मिलाता है:\n• RAID 0: striping — data disks में बँट जाता है; सबसे fast, कोई protection नहीं।\n• RAID 1: mirroring — दो disks पर exact copy; safe, आधी जगह use.\n• RAID 5: distributed parity के साथ striping — 1 disk fail झेल लेता है; usable = (n − 1) disks.\n• RAID 6: double parity — 2 disk failures झेल लेता है; usable = (n − 2) disks."
    ],
    "remember": [
      "Tree directory → root से absolute path, current folder से relative path.",
      "Pointers per block = block size / pointer size. Indirect level k (pointers per block)ᵏ blocks जोड़ता है।",
      "Rotation time = 60 / RPM seconds. Avg latency = ½ rotation. Capacity = surfaces × tracks × sectors × bytes per sector.",
      "SCAN = elevator (end तक जाता है). LOOK = आख़िरी request पर मुड़ता है। C- वाले versions सिर्फ़ एक direction में serve करते हैं।",
      "0 = speed, 1 = mirror, 5 = 1-disk parity (min 3 disks), 6 = 2-disk parity (min 4 disks)."
    ]
  },
  "syssoft": {
    "notes": [
      "Language processors: assembler (assembly → machine code), compiler (पूरा program), interpreter (statement by statement), cross-compiler (दूसरी machine के लिए code).",
      "Two-pass assembler: pass 1 location counter से addresses देता है और symbol table (SYMTAB) और literal table (LITTAB) बनाता है; pass 2 opcode table (OPTAB) से code बनाता है। One-pass assembler forward references को back-patching से handle करता है।",
      "Assembler directives (pseudo-ops) कोई machine code नहीं बनाते: START, END, ORIGIN, EQU, LTORG, DS/DC (RESW/WORD).",
      "Macro: नाम वाला block जो हर call पर in-line expand होता है (MACRO … MEND); subroutine से fast (call overhead नहीं) पर code size बढ़ाता है। Macro processor tables: MNT (name table), MDT (definition table), ALA (argument list array).",
      "Loader के काम: allocation, linking, relocation, loading. Types: compile-and-go, absolute, relocating, direct-linking, dynamic (run-time) loading; bootstrap loader OS start करता है।",
      "Linking: static (link time पर executable में copy) vs dynamic (shared libraries — DLL / .so — load या run time पर link). Relocation addresses को adjust करता है जब program अलग address पर load हो।"
    ],
    "simple": [
      "Assembler assembly words (ADD, MOV) को machine numbers में बदलने वाला translator है। ये program दो बार पढ़ता है: पहली बार note करता है हर label कहाँ है (index बनाने जैसा), दूसरी बार उसी index से final code लिखता है।",
      "Macro assembler का किया copy-paste जैसा है: जहाँ भी macro का नाम लिखो, उसकी पूरी body वहाँ चिपक जाती है। Subroutine phone call जैसा है: code एक ही बार है और run time पर call करते हो।",
      "Loader delivery वाला है: memory में जगह ढूँढता है (allocation), modules जोड़ता है (linking), नई जगह के हिसाब से addresses ठीक करता है (relocation) और program को अंदर रखता है (loading). Bootstrap loader वो छोटा पहला program है जो switch on करते ही OS load करता है।",
      "Linker program के अलग टुकड़ों और libraries को एक चलने लायक़ file में जोड़ता है। Static linking library को अंदर copy कर देता है; dynamic linking बस एक note छोड़ता है और program चलने पर shared library जोड़ता है।"
    ],
    "remember": [
      "OPTAB = opcodes, SYMTAB = labels, LITTAB = literals. Directives (START, END, EQU, ORIGIN, LTORG) कोई code नहीं बनाते।",
      "Macro: fast, बड़ा code. Subroutine: छोटा code, call overhead. Tables: MNT, MDT, ALA.",
      "Loader के काम: Allocation, Linking, Relocation, Loading. Bootstrap loader ROM में होता है।",
      "Static = बड़ी file, run-time dependency नहीं। Dynamic = DLL/.so, shared, आसान updates. Cross-compiler = दूसरी machine के लिए code."
    ]
  }
};
