import type { HinglishTopic } from "./types";

/** हिंदी + English (technical terms English में). */
export const HL_SEC_WEB: Record<string, HinglishTopic> = {
  "sec-crypto": {
    "notes": [
      "Security goals (CIA): Confidentiality (encryption), Integrity (hashing/MAC), Availability; साथ में authentication और non-repudiation (digital signatures).",
      "Symmetric (एक shared key): DES (56-bit key, 64-bit block), 3DES, AES (128-bit block; 128/192/256-bit keys), Blowfish, RC4 (stream). Asymmetric (public/private pair): RSA, Diffie-Hellman (सिर्फ़ key exchange), ECC, DSA.",
      "n users को symmetric cryptography में n(n−1)/2 keys चाहिए, पर public-key cryptography में सिर्फ़ 2n keys.",
      "RSA: n = p × q, φ(n) = (p−1)(q−1), ऐसा e चुनो की gcd(e, φ) = 1, d = e⁻¹ mod φ(n); encrypt C = M^e mod n, decrypt M = C^d mod n.",
      "Hash functions (one-way, fixed length): MD5 (128-bit, टूट चुका), SHA-1 (160-bit, deprecated), SHA-256. Digital signature = message का hash sender की private key से encrypt; sender की public key से verify.",
      "PKI: Certificate Authority X.509 digital certificates जारी करती है। SSL/TLS HTTPS को secure करता है; IPsec (AH = authentication, ESP = encryption) network layer secure करता है; Kerberos KDC के tickets use करता है।"
    ],
    "simple": [
      "Security के तीन goals हैं — CIA triad:\n• Confidentiality: सिर्फ़ सही log पढ़ सकें (आपका account balance).\n• Integrity: कोई चुपके से बदल न सके (transfer की amount).\n• Availability: ज़रूरत पर काम करे (आधी रात को net banking).\nसाथ में: authentication (साबित करना आप कौन हो), non-repudiation (आप मना नहीं कर सकते की आपने भेजा).\n\nAttacks इनमें से एक तोड़ते हैं: eavesdropping confidentiality पर, tampering integrity पर, DoS availability पर।",
      "Symmetric encryption lock और unlock के लिए एक shared secret key use करता है — जैसे घर की एक चाबी जो दोनों के पास है। Fast, बड़े data के लिए। Problem: key safely share कैसे करें।\n• DES: 56-bit key, 64-bit block, 16 rounds — अब टूट चुका।\n• 3DES: DES तीन बार (112/168-bit key).\n• AES: 128-bit block, 128/192/256-bit keys (10/12/14 rounds) — आज का standard.\nBlock cipher = fixed-size blocks encrypt करता है (AES). Stream cipher = bit by bit / byte by byte encrypt करता है (RC4).",
      "Asymmetric encryption keys का PAIR use करता है: public key (सबसे share करो — letterbox का खुला slot) और private key (सिर्फ़ आपके पास — letterbox की चाबी). Public key से बंद किया गया कुछ भी सिर्फ़ private key से खुलता है।\n\nRSA steps: primes p, q चुनो → n = p·q → φ = (p−1)(q−1) → φ का coprime e चुनो → d ढूँढो जिससे e·d ≡ 1 (mod φ). Public key (e, n), private key (d, n). Encrypt C = Mᵉ mod n; decrypt M = Cᵈ mod n.\n\nDiffie-Hellman दो लोगों को खुले channel पर shared secret पर agree करने देता है (key exchange, encryption नहीं).",
      "Hash function किसी भी data को छोटे fixed-size 'fingerprint' में बदलता है। एक letter बदलो और fingerprint पूरा बदल जाता है; hash से वापस data तक नहीं जा सकते। Integrity check और passwords store करने में use. MD5 (128-bit) और SHA-1 (160-bit) टूट चुके; SHA-256 use करो।\n\nMAC = hash + secret key → integrity और ये साबित करता है कि key वाले ने भेजा (HMAC).\n\nDigital signature: message का hash बनाओ, फिर hash को अपनी PRIVATE key से encrypt करो। कोई भी आपकी public key से verify कर सकता है → authentication, integrity और non-repudiation देता है।",
      "PKI (Public Key Infrastructure) जवाब देता है: 'क्या ये public key सच में bank की है?' भरोसेमंद Certificate Authority (CA) एक digital certificate (X.509) sign करती है जो नाम को public key से जोड़ता है — जैसे सरकार का जारी किया passport.\n\nSSL/TLS (HTTPS का ताला): browser server का certificate check करता है, asymmetric crypto से session key पर agree करते हैं, फिर data fast symmetric crypto से encrypt करते हैं।\n\nIPsec network layer पर traffic secure करता है (VPNs): AH integrity/authentication देता है, ESP encryption जोड़ता है। Kerberos ticket-based login system है जो भरोसेमंद third party (KDC) और symmetric keys use करता है।"
    ],
    "remember": [
      "Interception → confidentiality, modification/fabrication → integrity/authenticity, interruption → availability.",
      "DES 56-bit key / 64-bit block / 16 rounds. AES block 128, keys 128/192/256, rounds 10/12/14.",
      "Receiver की PUBLIC key से encrypt करो; अपनी PRIVATE key से sign करो। RSA की security = n को factor करने की मुश्किल।",
      "Hash = integrity. MAC = integrity + authentication (shared key). Signature = integrity + authentication + non-repudiation.",
      "TLS → transport layer (HTTPS 443). IPsec → network layer (AH, ESP; transport और tunnel modes). Kerberos → tickets, KDC = AS + TGS."
    ]
  },
  "sec-threats": {
    "notes": [
      "Malware: virus (files से जुड़ता है, host चाहिए), worm (network पर ख़ुद copy होता है), Trojan (useful होने का नाटक), ransomware (data encrypt करके फिरौती माँगता है), spyware, adware, rootkit, keylogger, logic bomb.",
      "Attacks: phishing (नक़ली emails/sites), spear phishing (targeted), vishing (voice), smishing (SMS), DoS/DDoS (botnets), man-in-the-middle, SQL injection, cross-site scripting (XSS), CSRF, brute force, IP spoofing, session hijacking, zero-day.",
      "Passive attacks (eavesdropping, traffic analysis) confidentiality को ख़तरा; active attacks (modification, masquerade, replay, DoS) integrity और availability को ख़तरा।",
      "Firewalls: packet filtering (network layer), stateful inspection, application-level gateway/proxy. IDS intrusions पकड़ता है; IPS उन्हें block भी करता है। DMZ में public-facing servers होते हैं।",
      "बचाव: multi-factor authentication, patching, least privilege, encryption, backups, input validation / prepared statements (SQL injection के ख़िलाफ़), CAPTCHA (bots के ख़िलाफ़).",
      "India: IT Act 2000 (2008 में amend; जैसे Section 66 computer offences, 66C identity theft, 66D personation से cheating), CERT-In national incident response agency है।"
    ],
    "simple": [
      "Malware = malicious software:\n• Virus: file से जुड़ता है और file चलने पर फैलता है (host और इंसान का action चाहिए).\n• Worm: network पर ख़ुद फैलता है (host file नहीं चाहिए).\n• Trojan: useful दिखता है पर चुपके से नुक़सान करता है — ख़ुद copy नहीं होता।\n• Ransomware: आपकी files encrypt करके पैसा माँगता है।\n• Spyware / keylogger: चुपके से record करता है आप क्या करते / type करते हो।\n• Rootkit: control रखने के लिए system में गहरा छिपता है। Backdoor: अंदर आने का गुप्त रास्ता।\n• Logic bomb: किसी condition या date पर चलता है।",
      "आम attacks:\n• Phishing: details चुराने के लिए नक़ली emails/sites. Spear phishing एक इंसान को target करता है; whaling बड़े bosses को; vishing = voice calls; smishing = SMS.\n• DoS / DDoS: server को इतना भर देना की असली users अंदर न aa सकें (DDoS बहुत machines use करता है — botnet).\n• MITM: attacker चुपके से दो लोगों के बीच बैठकर messages पढ़ता/बदलता है।\n• SQL injection: input box में SQL code type करके database को बेवक़ूफ़ बनाना। Fix: parameterised queries.\n• XSS: web page में malicious script डालना जो दूसरे users के browser में चले। Fix: output encode करो, input validate करो।",
      "Passive attacks सिर्फ़ देखते हैं — eavesdropping, traffic analysis. Data बदलता नहीं, इसलिए पकड़ना मुश्किल; बचाव prevention है (encryption).\n\nActive attacks चीज़ें बदलते या बिगाड़ते हैं — masquerade (किसी और होने का नाटक), replay (पकड़े गए messages दोबारा भेजना), modification, denial of service. पकड़ना आसान; बचाव detection और recovery है।",
      "Network के बचाव:\n• Firewall: gate पर security guard, rules के हिसाब से traffic allow या block करता है। Types: packet filter (headers check करता है), stateful inspection (connections याद रखता है), application-level gateway / proxy (application समझता है).\n• IDS: alarm — पकड़ता और alert करता है। IPS: attack BLOCK भी करता है।\n• DMZ: public servers (web, mail) के लिए internet और internal network के बीच अलग zone.\n• VPN: public internet पर encrypted tunnel ताकि remote staff office network तक safely पहुँचे।",
      "India का main cyber law IT Act 2000 है (2008 में amend). ये electronic records और digital signatures को legal मान्यता देता है और cyber crime की सज़ा देता है। CERT-In national agency है जो cyber-security incidents पर response करती है (2022 directions के तहत organisations को incidents 6 घंटे में report करने होते हैं).\n\nअक्सर पूछे जाने वाले sections: 43 (computer को नुक़सान — compensation), 43A (sensitive data न बचाना), 65 (source code से छेड़छाड़), 66 (hacking/computer offences), 66C (identity theft), 66D (personation से cheating), 66E (privacy violation), 66F (cyber terrorism — उम्र क़ैद तक), 67 (obscene content), 69 (सरकार की intercept power), 72 (confidentiality का उल्लंघन)."
    ],
    "remember": [
      "Virus को host + user action चाहिए। Worm ख़ुद फैलता है। Trojan भेस बदलता है, copy नहीं होता।",
      "SQLi database पर attack करता है; XSS दूसरे users के browsers पर; CSRF logged-in user के browser से request भिजवाता है।",
      "Passive = release of contents + traffic analysis. Active = masquerade, replay, modification, DoS.",
      "IDS = detect (passive), IPS = prevent (inline). Signature-based जाने-पहचाने attacks पकड़ता है; anomaly-based नए ढूँढता है (ज़्यादा false alarms).",
      "IT Act 2000 → 2008 में amend. 66 = hacking, 66C = identity theft, 66D = personation, 66F = cyber terrorism. Section 66A Supreme Court ने 2015 में रद्द किया।"
    ]
  },
  "web-basics": {
    "notes": [
      "WWW Tim Berners-Lee ने बनाया (1989, CERN); Internet ARPANET (1969) से निकला। URL = protocol://domain:port/path?query#fragment.",
      "HTML markup language है: <a> hyperlink (href), <img> (src, alt), <table>/<tr>/<td>, <form> GET (data URL में) या POST (data body में) के साथ। HTML5 ने <video>, <audio>, <canvas>, semantic tags (<header>, <nav>, <article>), local storage जोड़े।",
      "CSS pages को style करता है: priority में inline > internal (<style>) > external (.css); selectors: element, .class, #id. JavaScript client side पर behaviour जोड़ता है; DOM page को tree की तरह दिखाता है।",
      "XML user-defined tags से data store और transport करता है (well-formed होना ज़रूरी); DTD/XSD validity define करते हैं। JSON हल्का alternative है जो ज़्यादातर web APIs use करती हैं।",
      "Client-side: HTML, CSS, JavaScript. Server-side: PHP, ASP.NET, JSP/Java Servlets, Python, Node.js. Web services: SOAP (XML, WSDL) और REST (HTTP verbs, अक्सर JSON).",
      "Cookies browser में छोटा data रखती हैं; sessions server पर store होते हैं। Web browser pages render करता है; search engine उन्हें crawl, index और rank करता है।"
    ],
    "simple": [
      "Internet networks का global network है (1969 में ARPANET की तरह शुरू हुआ). World Wide Web Internet पर एक service है — जुड़े हुए web pages — जो Tim Berners-Lee ने 1989 में CERN पर बनाई।\n\nURL web address है जिसके parts हैं: https://www.sbi.co.in:443/personal/loans?type=home#rates\n• Protocol (scheme): https\n• Domain (host): www.sbi.co.in\n• Port: 443 (आम तौर पर छिपा)\n• Path: /personal/loans\n• Query string: ?type=home\n• Fragment: #rates",
      "HTML (HyperText Markup Language) tags से web page का STRUCTURE बताता है: <h1> से <h6> headings, <p> paragraph, <a href> link, <img src> image, <table>, <form>, <ul>/<ol> lists.\n\nHTML5 ने जोड़ा: semantic tags (<header>, <nav>, <section>, <article>, <footer>), बिना plugins के <audio> और <video>, drawing के लिए <canvas>, नए input types (email, date, range), local storage, geolocation. Doctype बस <!DOCTYPE html> है।",
      "CSS page को style करता है (colours, fonts, layout). जोड़ने के तीन तरीक़े: inline (style attribute), internal (head में <style>), external (.css file).\n\nRules टकराएँ तो priority (specificity) decide करती है: !important > inline > ID (#) > class (.) / attribute / pseudo-class > element (p). बराबर हो तो बाद वाला rule जीतता है।\n\nJavaScript pages को interactive बनाता है। DOM (Document Object Model) page को objects के tree की तरह दिखाता है जिसे JS पढ़ और बदल सकता है — जैसे document.getElementById('total').innerText = '₹500'.",
      "• HTML: fixed, पहले से तय tags से data दिखाता है; errors माफ़ कर देता है।\n• XML: ख़ुद बनाए tags से data STORE और TRANSPORT करता है; strict — case-sensitive, हर tag बंद होना चाहिए। इसका structure DTD या XSD से define हो सकता है।\n• JSON: key–value pairs में data ले जाने का हल्का तरीक़ा, { \"name\": \"Ravi\", \"age\": 25 } — XML से छोटा और fast, REST APIs का आम format.",
      "Client-side scripts आपके browser में चलती हैं (JavaScript) — तुरंत feedback जैसे form check करना। Server-side scripts web server पर चलती हैं (PHP, Java/JSP, Python, ASP.NET, Node.js) — database से बात करके page बनाती हैं।\n\nWeb services programs को web पर आपस में बात करने देती हैं:\n• SOAP: XML messages वाला strict protocol, WSDL service describe करता है; भारी पर formal (banking में use).\n• REST: architectural style जो resources/URLs पर normal HTTP methods (GET, POST, PUT, DELETE) use करता है, आम तौर पर JSON के साथ; हल्का और stateless."
    ],
    "remember": [
      "Internet ≠ WWW. WWW = Tim Berners-Lee, 1989. पहला graphical browser = Mosaic (1993).",
      "HTML = structure, CSS = style, JS = behaviour. <br>, <img>, <hr>, <input> empty (void) tags हैं।",
      "Specificity: inline > ID > class > element. CSS = Cascading Style Sheets.",
      "XML = user-defined tags, well-formed (सही nested, बंद, एक root). XML DTD/XSD से validate होता है।",
      "SOAP = protocol + XML + WSDL. REST = style + HTTP verbs + आम तौर पर JSON + stateless."
    ]
  },
  "prog-c": {
    "notes": [
      "Data type sizes compiler पर depend करते हैं; typical 32/64-bit: char 1, short 2, int 4, float 4, double 8 bytes; 64-bit systems पर pointer 8 bytes.",
      "Storage classes: auto (default local), register, static (calls के बीच value रखता है; global हो तो file scope), extern (दूसरी file में defined).",
      "Operator notes: ++i use से पहले बढ़ाता है, i++ use के बाद; integer division fraction काट देता है (7/2 = 3); % सिर्फ़ integers पर; precedence: unary > multiplicative > additive > relational > equality > && > || > ?: > assignment.",
      "Pointers: & address देता है, * dereference करता है; array का नाम पहले element के pointer में बदल जाता है; a[i] ≡ *(a + i). Dynamic memory: malloc (uninitialised), calloc (zero-initialised), realloc, free.",
      "Strings '\\0' पर ख़त्म होती हैं; strlen use नहीं गिनता, char array का sizeof गिनता है। Parameters by value pass होते हैं; caller का variable बदलना हो तो pointer pass करो।",
      "Structures सारे members के लिए memory देते हैं (padding के साथ); union का size = सबसे बड़ा member (members memory share करते हैं)."
    ],
    "simple": [
      "C data types: char (1 byte), int (आम तौर पर 4 bytes), float (4), double (8). Operators precedence (कौन पहले) और associativity (बराबर हो तो left-to-right या right-to-left) से चलते हैं।\n\nयाद रखने का order (high → low): () [] → unary (++ -- ! ~ sizeof) → * / % → + - → << >> → < <= > >= → == != → & → ^ → | → && → || → ?: → = += … → comma.\n\nInteger division fraction हटा देता है (7/2 = 3); % remainder देता है।",
      "Control statements decide करते हैं क्या चलेगा: if / else, switch (break याद रखो, वरना cases 'fall through' करते हैं), और loops: for, while (पहले check करता है) और do-while (कम से कम एक बार चलता है). break loop से बाहर निकलता है; continue अगले round पर जाता है।\n\nOutput questions के लिए variables की छोटी table बनाओ और हर round ध्यान से trace करो — guess मत करो।",
      "Function code का दोबारा use होने वाला block है। C arguments BY VALUE pass करता है — function को copy मिलती है, इसलिए changes caller पर असर नहीं करते (original बदलने के लिए pointers use करो).\n\nRecursion = function का ख़ुद को call करना, रुकने के लिए base case के साथ।\n\nStorage classes decide करती हैं variable कहाँ रहता है और कितनी देर:\n• auto: local, default, initialise न करो तो garbage value.\n• register: CPU register में रखने का hint (& allowed नहीं).\n• static: calls के बीच value रखता है; एक बार 0 से initialise.\n• extern: यहाँ declare, कहीं और define (global).",
      "Pointer एक variable है जो ADDRESS store करता है — जैसे इंसान की जगह उसके घर का पता लिख लेना। &x x का address देता है; *p उस address पर जाकर value लाता है जो p में है।\n\nArray का नाम पहले element के pointer जैसा काम करता है: a[i] वही है जो *(a + i). Pointer में 1 जोड़ने से वो एक ELEMENT आगे जाता है (जैसे int के लिए 4 bytes), एक byte नहीं।\n\nC में string '\\0' पर ख़त्म होने वाला char array है; strlen '\\0' नहीं गिनता, sizeof गिनता है।",
      "Dynamic memory run time पर heap से li जाती है:\n• malloc(n): n bytes, initialise नहीं (garbage).\n• calloc(k, size): k × size bytes, 0 set.\n• realloc: block का size बदलो।\n• free: वापस दो (भूलना = memory leak; free के बाद use = dangling pointer).\n\nStructure अलग-अलग types को group करता है; हर member की अपनी जगह (size ≥ members का sum, plus padding). Union सारे members में एक जगह share करता है — size = सबसे बड़ा member; एक वक़्त में एक ही member valid."
    ],
    "remember": [
      "Unary, assignment और ?: right-to-left; बाक़ी ज़्यादातर left-to-right. 7/2 = 3, 7%2 = 1, −7/2 = −3 (zero की तरफ़ काटता है).",
      "do-while कम से कम एक बार चलता है। बिना break का switch अगले case में गिर जाता है। for(...) के तुरंत बाद ; ख़ाली loop बनाता है।",
      "static और global variables default 0; auto variables में garbage. Recursion को base case चाहिए, वरना stack overflow.",
      "a[i] = *(a + i) = i[a]. char s[] = \"hello\": sizeof = 6, strlen = 5.",
      "malloc → garbage; calloc → zeros. Union size = सबसे बड़ा member (plus padding)."
    ]
  },
  "prog-oop": {
    "notes": [
      "चार pillars: encapsulation (data + methods साथ, data hiding), abstraction (सिर्फ़ ज़रूरी दिखाना — abstract classes, interfaces), inheritance (reuse — single, multiple, multilevel, hierarchical, hybrid), polymorphism.",
      "Compile-time polymorphism: function/operator overloading. Run-time polymorphism: virtual functions के साथ overriding (C++) — Java का हर non-static, non-final method default से virtual है।",
      "Constructors का नाम class जैसा और कोई return type नहीं; destructors (~Class) construction के उल्टे order में चलते हैं। Copy constructor तब call होता है जब object दूसरे object से initialise हो।",
      "Access specifiers: private (सिर्फ़ class), protected (class + subclasses), public (सब). C++ class members default private; struct members public.",
      "Java: classes की multiple inheritance नहीं (interfaces use करो), pointers नहीं, automatic garbage collection; JVM platform-independent bytecode चलाता है। 'final' overriding/inheritance रोकता है; 'static' class का होता है।",
      "C++ multiple inheritance से diamond problem हो सकती है — virtual base classes से हल। Pure virtual function (= 0) class को abstract बनाता है।"
    ],
    "simple": [
      "Class blueprint है (car का design); object उससे बनी असली चीज़ है (आपकी car). Class में data members और member functions होते हैं।\n\nConstructor object बनने पर अपने आप चलता है (नाम class जैसा, कोई return type नहीं) — शुरुआती values set करने के लिए। Types: default, parameterised, copy. Destructor (C++ में ~ClassName) object ख़त्म होने पर चलता है, resources free करने के लिए। Constructors overload हो सकते हैं; destructors नहीं।",
      "Encapsulation = data और use करने वाले functions को साथ लपेटना, और data छिपाना (private बनाओ, public get/set methods दो) — capsule जैसा।\n\nAbstraction = सिर्फ़ क्या करता है दिखाना और कैसे छिपाना — आप steering से car चलाते हो engine जाने बिना। Abstract classes और interfaces से मिलता है।\n\nAccess specifiers: private (सिर्फ़ class), protected (class + subclasses), public (सब). C++ class default = private; struct default = public.",
      "Inheritance नई class को पुरानी class reuse करने देता है — 'SavingsAccount IS-A Account'.\nTypes: single, multiple (दो parents), multilevel (दादा → parent → child), hierarchical (एक parent, बहुत children), hybrid.\n\nDiamond problem: B और C दोनों A inherit करते हैं, और D B और C दोनों को inherit करता है → D को A की DO copies मिलती हैं और calls ambiguous हो जाती हैं। C++ virtual inheritance से fix करता है; Java classes की multiple inheritance allow ही नहीं करता (interfaces use करता है).",
      "Polymorphism = 'एक नाम, बहुत रूप'.\n• Compile-time (static): function overloading (same class में same नाम, अलग parameters) और operator overloading.\n• Run-time (dynamic): function overriding — child class parent का method same signature के साथ दोबारा define करती है; कौन-सा version चलेगा ये असली object पर depend करता है। C++ में parent function virtual होना चाहिए; Java methods default से virtual हैं।\n\nPure virtual function (= 0) class को abstract बनाता है — उसके objects नहीं बन सकते।",
      "Java vs C++:\n• Java bytecode में compile होता है जो JVM पर चलता है → 'write once, run anywhere'. C++ एक platform के machine code में compile होता है।\n• Java में automatic garbage collection; C++ manual delete / destructors use करता है।\n• Java में pointers नहीं (सिर्फ़ references), classes की multiple inheritance नहीं (interfaces use करता है), operator overloading नहीं।\n• Java में सब कुछ class के अंदर होता है।"
    ],
    "remember": [
      "Order में construct, उल्टे order में destroy. Constructor का कोई return type नहीं, void भी नहीं।",
      "Encapsulation = data hiding (कैसे pack है). Abstraction = complexity छिपाना (क्या दिखाया जाता है).",
      "Java: classes की multiple inheritance नहीं (interfaces use करो). C++: diamond 'virtual' base classes से fix.",
      "Overloading = same class, अलग parameters, compile time. Overriding = parent/child, same signature, run time.",
      "JDK ⊃ JRE ⊃ JVM. javac .class bytecode बनाता है; JIT compiler run time पर use तेज़ करता है।"
    ]
  },
  "prog-python": {
    "notes": [
      "Python interpreted, dynamically typed है और blocks के लिए indentation use करता है। सब कुछ object है।",
      "Mutable: list, dict, set, bytearray. Immutable: int, float, str, tuple, frozenset, bytes.",
      "Integer division: 7 // 2 = 3, 7 / 2 = 3.5, -7 // 2 = -4 (floor करता है), 2 ** 3 = 8, 7 % 3 = 1.",
      "Slicing s[start:stop:step] — stop शामिल नहीं; s[::-1] उल्टा करता है। range(1, 5) → 1, 2, 3, 4.",
      "Default mutable argument का जाल: def f(x, l=[]) सारे calls में वही list share करता है।",
      "Exceptions — Python: try / except / else / finally, raise. Java: try / catch / finally, throw (एक object) vs throws (declare करता है). Checked exceptions (IOException) handle या declare करनी पड़ती हैं; unchecked (RuntimeException, जैसे NullPointerException, ArithmeticException) नहीं।"
    ],
    "simple": [
      "Python लगभग सादी English में instructions लिखने जैसा है। Types declare नहीं करते — Python ख़ुद समझ लेता है। कुछ चीज़ें बनने के बाद edit हो सकती हैं (list whiteboard जैसी — मिटाओ और दोबारा लिखो), कुछ नहीं (string या tuple छपा हुआ page — 'बदलने' के लिए नया page छापो).\n\nSlicing sequence से एक टुकड़ा काटना है: s[1:4] positions 1, 2, 3 लेता है (4 से पहले रुक जाता है).",
      "Python { } की जगह indentation (spaces) से दिखाता है कौन-सी lines if या loop की हैं। Function की default value सिर्फ़ एक बार बनती है — इसलिए default list calls के साथ बढ़ती रहती है, जैसे एक shared shopping bag जिसमें सब डालते जाते हैं।\n\nList comprehension एक line का loop है जो list बनाता है: [x*x for x in range(4)] → [0, 1, 4, 9].",
      "Class एक form का template है; हर object एक भरा हुआ form. __init__ object बनने पर form भरता है, और self मतलब 'यही वाला form'. Child class parent के methods reuse करके अपने जोड़ सकती है।",
      "Exception run-time का हादसा है (zero से divide, file ग़ायब). try मतलब 'ये कोशिश करो', except मतलब 'ग़लत हो तो ये करो', else मतलब 'ठीक रहा तो ये करो', और finally मतलब 'कुछ भी हो ये करो' — जैसे हर शाम दुकान बंद करना, दिन अच्छा गया हो या नहीं।"
    ],
    "remember": [
      "Mutable: list, dict, set. Immutable: int, float, str, tuple. // floor करता है (−7//2 = −4). Slice का stop शामिल नहीं।",
      "range(a, b) में b शामिल नहीं। Loop-else सिर्फ़ तब चलता है जब break न हो। Default args एक बार evaluate होते हैं।",
      "__init__ = constructor, self = current object, super() = parent, Python multiple inheritance allow करता है (MRO order decide करता है).",
      "finally हमेशा चलता है। Java: checked exceptions (IOException) catch/declare करनी पड़ती हैं; unchecked = RuntimeException family. throw = object फेंको; throws = signature में declare."
    ]
  }
};
