<!-- topic: sd-requirements -->
### How it works
प्रत्येक डिज़ाइन साक्षात्कार आवश्यकताओं के साथ शुरू होता है (पहले ~5 मिनट):
- कार्यात्मक - सिस्टम क्या करता है ("users shorten URLs", "users get redirected")।
- गैर-कार्यात्मक - गुण: स्केल (DAU, QPS), latency (पी99 <100 एमएस), उपलब्धता (99.9%), स्थिरता, स्थायित्व, सुरक्षा/गोपनीयता (GDPR), लागत।
- **Scope** - सहमत हैं कि *in* और *out* क्या हैं (उदाहरण के लिए "scope में से विश्लेषण")।
- धारणाएँ - जब साक्षात्कारकर्ता निर्दिष्ट नहीं करता है तो उन्हें लिख लें।
SLO शब्दावली: **SLI** (मापा गया संकेतक, उदाहरण के लिए सफलता दर), **SLO** (लक्ष्य, 99.9%), **SLA** (दंड के साथ अनुबंध)।

### Syntax
~~~text
Template (write this on the whiteboard)
Functional:      1) … 2) … 3) …
Non-functional:  scale · latency · availability · consistency · durability · security
Out of scope:    …
Assumptions:     100M DAU, read:write = 100:1, global users, EU data residency
~~~

### Examples
**1. पूछे जाने वाले प्रश्न**
~~~text
Who are the users and how many (DAU/MAU)?          Read-heavy or write-heavy?
Which features matter most for v1?                 Latency target? Real-time needed?
Can data be slightly stale (eventual consistency)?  Mobile, web, or both? Global or one region?
Retention: how long do we keep data?               Any compliance (GDPR, PCI-DSS)?
~~~

**2. कार्यान्वित उदाहरण - अधिसूचना प्रणाली**
~~~text
Functional: send email/SMS/push; templates; user preferences; scheduled sends; delivery status.
Non-functional: 10M notifications/day, peak 5k/s; p99 enqueue < 50 ms; at-least-once delivery,
no duplicates visible to users; 99.95% availability; respect quiet hours; GDPR opt-out.
Out of scope: marketing campaign builder, A/B testing.
~~~

### When to use
- प्रत्येक डिज़ाइन चर्चा की शुरुआत में - साक्षात्कार, वास्तुकला समीक्षा, RFCs।

### Benefits
- गलत समस्या को हल करने से रोकता है; numbers प्रत्येक बाद के निर्णय को संचालित करता है (DB विकल्प, caching, sharding)।

### Common mistakes
- बक्सों और तीरों पर सीधे कूदना; गैर-कार्यात्मक आवश्यकताओं की अनदेखी करना; कभी भी धारणाएँ नहीं बताते।

### Interview answer
"मैं कार्यात्मक आवश्यकताओं और गैर-कार्यात्मक आवश्यकताओं - स्केल, latency, उपलब्धता, स्थिरता, स्थायित्व और अनुपालन को स्पष्ट करने से शुरू करता हूं - फिर scope पर सहमत होता हूं और अपनी धारणाएं लिखता हूं। वे numbers बाद में विकल्प चुनते हैं जैसे caching, database और partitioning।"

<!-- topic: sd-qualities -->
### How it works
- **Scalability** - अधिक भार संभालें। लंबवत (बड़ी मशीन, सरल, एक छत होती है) बनाम क्षैतिज (अधिक मशीनें; स्टेटलेस सेवाओं, लोड संतुलन, partitioned डेटा की आवश्यकता होती है)।
- उपलब्धता - सिस्टम के काम करने के समय का अंश। डाउनटाइम बजट:
| SLO | डाउनटाइम/माह | डाउनटाइम/वर्ष |
|---|---|---|
| 99% | 7.3 h | 3.65 दिन |
| 99.9% | 43.8 मिनट | 8.76 h |
| 99.99% | 4.4 मि | 52.6 मिनट |
| 99.999% | 26 s | 5.3 मि |
- सीरियल निर्भरताएँ कई गुना बढ़ जाती हैं: दो सेवाएँ 99.9% प्रत्येक → कुल मिलाकर ~99.8%। अतिरेक (समानांतर replicas) उपलब्धता बढ़ाता है।
- विश्वसनीयता - दोषों के बावजूद भी सही व्यवहार। रख-रखाव - समझने, संचालित करने और बदलने में आसान। संगति - पाठक नवीनतम, सहमत डेटा देखते हैं।

### Syntax
~~~text
Availability in series:   A_total = A1 × A2 × A3
Availability in parallel: A_total = 1 − (1 − A)^n      e.g. two 99% replicas → 99.99%
~~~

### Examples
**1. किसी सेवा को क्षैतिज रूप से स्केलेबल बनाना**
~~~text
❌ Session stored in server memory → users must stick to one instance
✅ Session in Redis / signed cookie → any instance can serve any request
❌ Uploaded files written to local disk
✅ Files in object storage (S3)
❌ Cron job runs on every instance → duplicate work
✅ Scheduled job in a queue with a single consumer / leader election
~~~

**2. विफलता के एकल बिंदुओं को हटाना**
~~~text
1 app server → 3 instances in 2+ availability zones behind a load balancer
1 database   → primary + synchronous standby (automatic failover) + read replicas
1 region     → (if required) multi-region with DNS failover
~~~

### When to use
- SLOs को परिभाषित करते समय और विफलता के एकल बिंदुओं के लिए वास्तुकला की समीक्षा करते समय (SPOFs)।

### Benefits
- SRE/ऑप्स टीमों के साथ साझा शब्दावली; मात्रात्मक trade-offs।

### Common mistakes
- एकल database पर निर्भर रहते हुए 99.99% का वादा; यह भूल जाना कि अधिक नाइन की कीमत बहुत अधिक है।

### Interview answer
"Scalability विकास को संभाल रहा है - मैं स्टेटलेस सेवाओं के साथ क्षैतिज स्केलिंग पसंद करता हूं। उपलब्धता को नौ में मापा जाता है: 99.9% एक महीने में लगभग 44 मिनट के डाउनटाइम की अनुमति देता है, और श्रृंखला में निर्भरता उनकी विफलता दर को कई गुना बढ़ा देती है, इसलिए I उपलब्धता क्षेत्रों में अतिरेक के साथ विफलता के एकल बिंदुओं को हटा दें। विश्वसनीयता, रखरखाव और स्थिरता अन्य गुण हैं I स्पष्ट करें trade-offs।"

<!-- topic: sd-latency-throughput -->
### How it works
- **Latency** - एक ऑपरेशन के लिए समय (रिपोर्ट p50/p95/p99, औसत नहीं)। **Throughput** - प्रति सेकंड संचालन।
- **Little's Law**: `concurrency = throughput × latency` (उड़ान में 1,000 req/s × 0.2 s = 200)।
- बॉटलनेक - component जो पहले संतृप्त होता है (CPU, DB कनेक्शन, डिस्क IOPS, नेटवर्क, एक लॉक)। किसी और चीज़ को स्केल करने से मदद नहीं मिलती.
- Latency numbers याद रखने योग्य (परिमाण के क्रम में):
| संचालन | समय |
|---|---|
| एल1 cache / RAM पहुंच | ~1 एनएस / ~100 एनएस |
| RAM से 1 MB पढ़ें | ~10 µs |
| SSD यादृच्छिक रूप से पढ़ा गया | ~100 µs |
| एक ही डेटा सेंटर में राउंड ट्रिप | ~0.5 एमएस |
| SSD से 1 MB पढ़ें | ~1 एमएस |
| डिस्क तलाश (HDD) | ~10 एमएस |
| राउंड ट्रिप Frankfurt ↔ मुंबई | ~110-150 एमएस |

### Syntax
~~~text
Bottleneck analysis loop:
1. Measure end-to-end latency breakdown (tracing)  2. Find the saturated resource
3. Fix it (cache, index, batch, queue, scale)       4. Re-measure → the next bottleneck appears
~~~

### Examples
**1. Connection pool आकार देना Little के नियम के साथ**
~~~text
API receives 500 req/s, each request holds a DB connection for 20 ms
→ concurrent connections ≈ 500 × 0.02 = 10  → a pool of ~15–20 is enough.
If DB time grows to 200 ms → 100 connections needed → fix the slow query, don't just raise the pool.
~~~

**2. कम करना latency बनाम बढ़ाना throughput**
~~~text
Latency: cache hot data, fewer round trips (batch queries), move servers closer (CDN/region), parallelise calls.
Throughput: horizontal scaling, async processing via queues, batching writes, connection pooling.
~~~

### When to use
- Performance चर्चाएं, क्षमता योजना, व्याख्या monitoring डैशबोर्ड।

### Benefits
- सही प्राथमिकता-आप वास्तविक बाधा को ठीक कर देंगे।

### Common mistakes
- औसत पूंछ छिपाएँ latency; स्केलिंग ऐप servers जब DB संतृप्त हो; बातचीत सेवाएँ (कई अनुक्रमिक कॉल)।

### Interview answer
"Latency समय प्रति request है - मैं पी95 और पी99 को देखता हूं - और throughput requests प्रति सेकंड है; Little का कानून उन्हें समवर्ती से जोड़ता है। मैं ट्रेसिंग और मेट्रिक्स के साथ बाधा ढूंढता हूं, उसे ठीक करता हूं component - caching, indexing, बैचिंग या queueing - और फिर से मापता हूं, क्योंकि बाधा तब चलती है अन्यत्र।"

<!-- topic: sd-estimation -->
### How it works
लिफाफे के पीछे का अनुमान परिमाण का आदेश देता है, सटीक नहीं numbers:
- **QPS** = DAU × क्रियाएं प्रति उपयोगकर्ता प्रति दिन ÷ 86,400 (≈ 10⁵ सेकंड)। शिखर ≈ 2-5 × औसत।
- भंडारण = प्रति दिन नए आइटम × आइटम का आकार × प्रतिधारण दिन (× प्रतिकृति कारक)।
- बैंडविड्थ = QPS × response आकार।
- **Memory के लिए cache** ≈ 20% of daily hot data (80/20 rule).
उपयोगी शक्तियाँ: 1 KB = 10³ बी, 1 MB = 10⁶, 1 GB = 10⁹, 1 TB = 10¹²। 1एम requests/दिन ≈ 12 QPS।

### Syntax
~~~text
QPS_avg  = DAU × requests_per_user / 86_400
QPS_peak = QPS_avg × peak_factor (2–5)
Storage  = writes_per_day × bytes_per_write × days × replication
~~~

### Examples
**1. URL shortener**
~~~text
Writes: 100M new URLs / month ≈ 3.3M/day ≈ 40 writes/s (peak ~120/s)
Reads:  100:1 → 4,000 reads/s (peak ~12,000/s)
Storage per URL ≈ 500 B (code, long URL, owner, timestamps)
5 years: 100M × 12 × 5 × 500 B = 3 TB (×3 replicas ≈ 9 TB)
Cache: 20% of daily reads' unique URLs … ~ a few GB in Redis
Key space: base62, 7 chars → 62^7 ≈ 3.5 × 10^12 keys – enough
~~~

**2. Chat app**
~~~text
50M DAU × 40 messages/day = 2B messages/day ≈ 23k writes/s (peak ~70k/s)
Message ≈ 200 B → 400 GB/day → ~146 TB/year (before replication) → needs partitioning
Concurrent WebSocket connections: ~20% of DAU online at peak = 10M → ~100k per server → ~100 servers
~~~

### When to use
- आवश्यकताओं के ठीक बाद, प्रौद्योगिकी चुनने से पहले।

### Benefits
- निर्णयों को उचित ठहराता है ("4k रीड्स/एस एक Postgres के साथ cache में फिट बैठता है; 70k रीड्स/एस को एक partitioned store" की आवश्यकता होती है)।

### Common mistakes
- सटीक अंकगणित पर बहुत अधिक समय खर्च करना; बिट्स और बाइट्स का मिश्रण; शिखर, प्रतिकृति और indexes को भूल जाना।

### Interview answer
"मैं अनुमान लगाता हूं कि QPS के रूप में DAU कार्यों को लगभग 100,000 सेकंड से विभाजित किया जाता है, एक शिखर कारक से गुणा किया जाता है, और दैनिक रूप से भंडारण की गणना की जाती है, समय आकार समय प्रतिधारण और प्रतिकृति लिखी जाती है। गोलाई ठीक है - लक्ष्य परिमाण का क्रम है जो मुझे बताता है कि क्या एक database पर्याप्त है या I को caching और partitioning की आवश्यकता है।''

<!-- topic: sd-dns-tcp-http -->
### How it works
**क्या होता है जब आप type एक URL**:
1. **DNS** - browser/OS cache → पुनरावर्ती रिज़ॉल्वर → रूट → TLD (`.de`) → आधिकारिक server → IP (रिकॉर्ड के लिए कैश्ड **TTL**)।
2. **TCP** तीन-तरफ़ा हैंडशेक (SYN, SYN-ACK, ACK) - विश्वसनीय, क्रमबद्ध बाइट स्ट्रीम (रीट्रांसमिशन, प्रवाह/संकुलन नियंत्रण)। **UDP** - कोई हाथ नहीं मिलाना, कोई गारंटी नहीं, कम latency (DNS, वीडियो, QUIC)।
3. **TLS** हाथ मिलाना - बातचीत करना keys, server एक प्रमाण पत्र के साथ पहचान साबित करता है (विश्वसनीय की श्रृंखला CA); TLS 1.3 को 1 राउंड ट्रिप की आवश्यकता है (0-RTT पुनः आरंभ संभव)।
4. **HTTP** request/response। **HTTP/1.1** - जीवित रखें, प्रति कनेक्शन एक समय में एक request। **HTTP/2** - एक कनेक्शन पर मल्टीप्लेक्स स्ट्रीम, header संपीड़न। **HTTP/3** - **QUIC (UDP)** से ऊपर चलता है, ट्रांसपोर्ट लेयर पर कोई हेड-ऑफ़-लाइन ब्लॉकिंग नहीं, तेज़ कनेक्शन सेटअप।
5. Browser पार्स करता है HTML, लाता है CSS/JS/छवियां, renders।

### Syntax
~~~bash
dig +short example.com A            # DNS lookup
curl -v https://example.com         # shows TCP connect, TLS handshake, HTTP headers
curl -w "dns:%{time_namelookup} connect:%{time_connect} tls:%{time_appconnect} ttfb:%{time_starttransfer}\n" -o /dev/null -s https://example.com
~~~

### Examples
**1. टाइमिंग ब्रेकडाउन पढ़ना**
~~~text
dns:0.012 connect:0.045 tls:0.110 ttfb:0.240
→ DNS 12 ms, TCP 33 ms, TLS 65 ms, server processing + first byte 130 ms
Fixes: keep connections alive (no repeated handshakes), CDN close to users, HTTP/2 or 3, faster backend.
~~~

**2. Important headers**
~~~http
Cache-Control: public, max-age=31536000, immutable     # static assets with hashed names
Strict-Transport-Security: max-age=63072000; includeSubDomains   # force HTTPS
Content-Encoding: br                                    # compressed with Brotli
~~~

### When to use
- Debugging धीमे पन्ने, CDNs और फ़ेलओवर (DNS TTL), सुरक्षा चर्चाएँ समझाते हुए।

### Benefits
- आप उपयोगकर्ता और server के बीच प्रत्येक मिलीसेकंड के बारे में तर्क कर सकते हैं।

### Common mistakes
- लंबा DNS TTLs वह धीमा फेलओवर; जीवित रहने को अक्षम करना; मिश्रित सामग्री (HTTP संसाधन HTTPS पृष्ठों पर)।

### Interview answer
"browser डोमेन को DNS के माध्यम से हल करता है, एक TCP कनेक्शन खोलता है, एक TLS हैंडशेक करता है जहां server एक प्रमाण पत्र के साथ अपनी पहचान साबित करता है, फिर HTTP request भेजता है। HTTP/2 मल्टीप्लेक्स कई requests एक कनेक्शन पर और HTTP/3 QUIC से बचने के लिए UDP पर चलता है हेड-ऑफ़-लाइन ब्लॉकिंग। Latency इनमें से प्रत्येक राउंड ट्रिप से आती है, यही कारण है कि CDNs, जीवित रखें और TLS 1.3 मायने रखते हैं।"

<!-- topic: sd-proxy-lb-cdn -->
### How it works
- रिवर्स प्रॉक्सी (Nginx, Envoy) - servers के सामने बैठता है: TLS समाप्ति, संपीड़न, caching, request रूटिंग, rate limiting, आंतरिक टोपोलॉजी को छुपाता है।
- **Load balancer** - यातायात को स्वस्थ instances में वितरित करता है।
  - **L4** (TCP/UDP) - तेज़, केवल IPs/पोर्ट जानता है।
  - **L7** (HTTP) - routes पथ से, मेजबान, headers, cookies; पुनः प्रयास कर सकते हैं.
  - Algorithms: राउंड रॉबिन, न्यूनतम कनेक्शन, भारित, सुसंगत hashing (चिपचिपापन)।
  - स्वास्थ्य जांच विफलता को दूर करती है instances।
- **CDN** - दुनिया भर में बढ़त servers cache स्थैतिक संपत्ति (और कैश करने योग्य API responses), latency और मूल भार को कम करना; भी DDoS सुरक्षा।
- **API gateway** - APIs के लिए एल7 प्रविष्टि: प्रमाणीकरण, rate limits, सेवाओं के लिए रूटिंग, request एकत्रीकरण, API keys।

### Syntax
~~~nginx
upstream api {
  least_conn;
  server 10.0.1.10:3000 max_fails=3 fail_timeout=10s;
  server 10.0.1.11:3000 max_fails=3 fail_timeout=10s;
}
server {
  listen 443 ssl http2;
  location /api/ { proxy_pass http://api; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; }
  location /static/ { root /var/www; expires 1y; add_header Cache-Control "public, immutable"; }
}
~~~

### Examples
**1. Request path**
~~~mermaid
flowchart LR
  U[User] --> CDN[CDN edge] --> LB[L7 load balancer] --> A1[App 1] & A2[App 2]
  A1 & A2 --> R[(Redis)] & DB[(Postgres)]
~~~

**2. Cache keys और headers के लिए CDN**
~~~http
# static JS with content hash in filename
Cache-Control: public, max-age=31536000, immutable
# product page HTML, revalidated every minute at the edge
Cache-Control: public, s-maxage=60, stale-while-revalidate=300
# personalised API
Cache-Control: private, no-store
~~~

### When to use
- हमेशा >1 instance के सामने एक load balancer; CDN किसी भी सार्वजनिक स्थैतिक सामग्री के लिए; एकाधिक सेवाओं या सार्वजनिक के लिए प्रवेश द्वार APIs।

### Benefits
- उपलब्धता (स्वास्थ्य जांच, विफलता), कम latency, केंद्रीय सुरक्षा नियंत्रण।

### Common mistakes
- Caching वैयक्तिकृत responses पर CDN; LB स्वास्थ्य जांच करता है कि तैयारी के बजाय केवल test "process is up"; client IP खोना (अग्रेषित नहीं करना `X-Forwarded-For`)।

### Interview answer
"एक रिवर्स प्रॉक्सी समाप्त होता है TLS, संपीड़ित करता है और routes requests; एक load balancer ट्रैफ़िक को स्वस्थ instances - एल4 कनेक्शन द्वारा, L7 द्वारा HTTP पथ जैसे गुणों में फैलाता है। एक CDN caches उपयोगकर्ताओं के करीब किनारे पर स्थिर और कैश करने योग्य सामग्री, और एक API गेटवे प्रमाणीकरण, rate limiting और रूटिंग को केंद्रीकृत करता है सेवाओं के लिए।"

<!-- topic: sd-rest-websocket -->
### How it works
server अपडेट भेजने के तरीके:
| तकनीक | दिशा | कैसे | उपयोग |
|---|---|---|---|
| संक्षिप्त मतदान | client प्रत्येक N से पूछता है | दोहराया गया GET | सरल डैशबोर्ड |
| लंबा मतदान | client डेटा/टाइमआउट तक प्रतीक्षा करता है | आयोजित request | विरासत वापसी |
| **SSE** | server → client | एक HTTP स्ट्रीम (`text/event-stream`), स्वतः पुनः कनेक्ट | सूचनाएं, फ़ीड, AI token स्ट्रीमिंग |
| **WebSocket** | दोनों तरीकों | उन्नत सतत कनेक्शन | चैट, गेम, सहयोग |
| वेबहुक | server → server | HTTP callback | एकीकरण |
पैमाने पर, WebSocket servers स्टेटफुल हैं (वे कनेक्शन रखते हैं): एक कनेक्शन रजिस्ट्री रखें (उपयोगकर्ता → server) और route संदेश **pub/sub** के माध्यम से।

### Syntax
~~~javascript
// SSE client (browser)
const es = new EventSource("/api/events");
es.onmessage = (e) => render(JSON.parse(e.data));
// WebSocket client
const ws = new WebSocket("wss://api.example.com/ws");
ws.onmessage = (e) => handle(JSON.parse(e.data));
ws.send(JSON.stringify({ type: "join", room: "match:42" }));
~~~

### Examples
**1. Scaling WebSockets**
~~~mermaid
flowchart LR
  C1[Client A] --> WS1[WS server 1]
  C2[Client B] --> WS2[WS server 2]
  WS1 <--> PS[(Redis pub/sub)] <--> WS2
  WS1 & WS2 --> REG[(Session registry user→server)]
~~~
जब A B को एक संदेश भेजता है, तो WS1 उसे प्रकाशित करता है; WS2 (जहां B जुड़ा हुआ है) इसे प्राप्त करता है और इसे B. पर धकेलता है

**2. Choosing**
~~~text
Live sports score viewers (read-only)  → SSE (simple, works through proxies, auto reconnect)
Chat / multiplayer / collaborative edit → WebSocket
Status page refreshed every 30 s       → polling is fine
~~~

### When to use
- वास्तविक समय की विशेषताएं; सबसे सरल तंत्र चुनें जो दिशा और latency आवश्यकताओं को पूरा करता हो।

### Benefits
- बेकार मतदान के बिना कम latency।

### Common mistakes
- WebSockets एकतरफ़ा अपडेट के लिए; कोई दिल की धड़कन नहीं (मृत कनेक्शन); load balancer के निष्क्रिय समयबाह्य को भूल जाना।

### Interview answer
"वास्तविक समय के अपडेट के लिए I दिशा के अनुसार चुनें: धीमी गति से बदलने वाले डेटा के लिए मतदान, Server-Sent Events एक तरफा server पुश के लिए, WebSockets द्विदिश कम-विलंबता सुविधाओं के लिए। WebSocket servers स्टेटफुल हैं, इसलिए पैमाने पर I एक रजिस्ट्री रखें जिसमें server प्रत्येक उपयोगकर्ता के कनेक्शन और route संदेशों को servers के बीच रखता है पब/उप।"

<!-- topic: sd-cap-consistency -->
### How it works
**CAP theorem**: एक वितरित डेटा में store, एक नेटवर्क के दौरान partition (P) आपको Consistency (प्रत्येक रीड को नवीनतम लेखन या एक त्रुटि मिलती है) और Availability (प्रत्येक request को एक गैर-त्रुटि मिलती है response, संभवतः पुराना) के बीच चयन करना होगा। चूँकि partitions घटित होता है, विफलताओं के दौरान वास्तविक विकल्प = **CP vs AP** होता है।
**PACELC**: यदि Partition → A या C चुनें; Else (सामान्य ऑपरेशन) → Latency या Consistency. चुनें
संगति मॉडल (सबसे मजबूत → सबसे कमजोर): रैखिककरण योग्य/मजबूत → अनुक्रमिक → कारण → पढ़ें-आपका-लिखें / मोनोटोनिक रीड्स (session गारंटी) → अंतिम (replicas समय के साथ अभिसरण)।
कोरम: N replicas, W को लिखें, R से पढ़ें; `R + W > N` → नवीनतम लेखन देखें।

### Syntax
~~~text
N = 3 replicas
W = 2, R = 2  → R + W = 4 > 3  → strong reads (quorum)
W = 1, R = 1  → fast, but reads may be stale (eventual)
~~~

### Examples
**1. Classify features**
~~~text
Bank balance, inventory count, seat booking    → strong consistency (CP)
Likes count, view counters, recommendations    → eventual is fine (AP)
User's own profile edits                       → read-your-writes (route the user's reads to the leader)
Shopping cart                                  → highly available; merge conflicts (AP)
~~~

**2. replicas के साथ अपना लेखन पढ़ें**
~~~typescript
// After a user writes, read their data from the primary for a short time
async function getProfile(userId: string, req: Request) {
  const recentlyWrote = Number(req.cookies.lastWrite ?? 0) > Date.now() - 5000;
  const db = recentlyWrote ? primary : replica;
  return db.profile.findUnique({ where: { userId } });
}
~~~

### When to use
- databases और प्रतिकृति रणनीतियों का चयन; प्रति फीचर trade-offs समझाते हुए।

### Benefits
- जहां मायने रखती हैं वहां सही गारंटी, उच्च उपलब्धता और अन्यत्र कम latency।

### Common mistakes
- "We pick CA" (partitions के साथ वितरित प्रणाली में असंभव); हर जगह मजबूत स्थिरता लागू करना (धीमा, महंगा)।

### Interview answer
"CAP का कहना है कि एक नेटवर्क के दौरान partition एक वितरित store को स्थिरता या उपलब्धता का चयन करना होगा। मैं प्रति सुविधा तय करता हूं: धन और इन्वेंट्री को मजबूत स्थिरता की आवश्यकता होती है, जबकि काउंटर और फ़ीड अंततः सुसंगत हो सकते हैं। उपयोगकर्ता संपादन के लिए I उपयोगकर्ता के रीड्स को लीडर तक रूट करके रीड-योर-राइट की गारंटी देता है, और R प्लस W के साथ N से अधिक कोरम सेटिंग्स लीडरलेस सिस्टम में मजबूत रीड्स देती हैं।"

<!-- topic: sd-replication-sharding -->
### How it works
- प्रतिकृति - एकाधिक nodes पर एक ही डेटा की प्रतियां।
  - नेता-अनुयायी: लेख नेता के पास जाते हैं, अनुयायी दोहराते हैं (सिंक या async) और पढ़ते हैं। Async → प्रतिकृति अंतराल।
  - बहु-नेता - कई क्षेत्रों में लिखते हैं, संघर्ष समाधान की आवश्यकता है। नेतृत्वहीन (Dynamo-style) - कोरम।
  - लाभ: रीड स्केलिंग, उच्च उपलब्धता (फ़ेलओवर), भू-स्थान।
- **Sharding / partitioning** – split data across nodes so each holds a subset; scales **writes** and storage.
  - रेंज partitioning (दिनांक/वर्णमाला के अनुसार - रेंज स्कैन के लिए अच्छा है, हॉट स्पॉट का खतरा)।
  - **Hash** partitioning (समान वितरण, कोई रेंज स्कैन नहीं)।
  - संगत hashing - node जोड़ने/हटाने से keys में से केवल ~1/N चलता है।
  - Shard key चुनाव महत्वपूर्ण है: उच्च कार्डिनैलिटी, समान पहुंच, query पैटर्न से मेल खाती है। क्रॉस-शार्ड जॉइन्स/transactions महंगे हैं।

### Syntax
~~~text
shard = hash(tenant_id) % N            (simple, but changing N moves almost every key)
consistent hashing ring: node positions on a ring, key goes to the next node clockwise
~~~

### Examples
**1. shard keys चुनना**
~~~text
Chat messages      → conversation_id (messages of a chat stay together, queries are per chat)
Orders             → customer_id (customer order history local) – beware very large B2B customers
URL mappings       → short_code hash (point lookups only)
Multi-tenant SaaS  → tenant_id (+ move big tenants to dedicated shards)
Time-series logs   → time range + source (and drop old partitions cheaply)
~~~

**2. PostgreSQL घोषणात्मक partitioning (एकल node, समय के अनुसार)**
~~~sql
CREATE TABLE events (id bigint, created_at timestamptz NOT NULL, payload jsonb) PARTITION BY RANGE (created_at);
CREATE TABLE events_2026_03 PARTITION OF events FOR VALUES FROM ('2026-03-01') TO ('2026-04-01');
-- dropping a month = DROP TABLE events_2025_03 (instant, unlike DELETE)
~~~

### When to use
- प्रतिकृति लगभग हमेशा (HA + स्केलिंग पढ़ें)। Sharding केवल तभी जब एक प्राथमिक लेखन/भंडारण को संभाल नहीं सकता है - यह बड़ी जटिलता जोड़ता है।

### Benefits
- पढ़ने (replicas) और लिखने (shards) की निकट-रेखीय स्केलिंग; दोष सहिष्णुता।

### Common mistakes
- Sharding बहुत जल्दी; निम्न-कार्डिनैलिटी shard keys (जैसे देश) गर्म बना रहा है shards; पढ़ने-बाद-लिखने के प्रवाह में प्रतिकृति अंतराल को अनदेखा करना।

### Interview answer
"प्रतिकृति उपलब्धता और रीड स्केलिंग के लिए डेटा की प्रतिलिपि बनाती है - आमतौर पर लीडर-फॉलोअर, जहां async replicas पिछड़ सकता है, इसलिए रीड-योर-राइट लीडर के पास जाता है। Sharding डेटा को स्केल राइट्स में विभाजित करता है; shard key में उच्च कार्डिनैलिटी होनी चाहिए और query पैटर्न से मेल खाना चाहिए, जैसे चैट के लिए वार्तालाप आईडी, और सुसंगत hashing जब nodes बदलता है तो डेटा मूवमेंट को सीमित करता है। मैं shard केवल ऊर्ध्वाधर स्केलिंग के समय, replicas और caching पर्याप्त नहीं हैं।"

<!-- topic: sd-caching-distributed -->
### How it works
Caching उपयोगकर्ता से डेटा तक की परतें: **browser cache → CDN → reverse proxy → application (in-process) → distributed cache (Redis/Memcached) → database buffer cache**।
- निष्कासन: LRU (सबसे कम हाल ही में उपयोग किया गया), LFU (सबसे कम बार उपयोग किया गया), TTL।
- रणनीतियाँ लिखें: कैश-एसाइड (आलसी), राइट-थ्रू (दोनों लिखें), राइट-बैक (लिखें cache, बाद में फ्लश करें - नुकसान का जोखिम), रिफ्रेश-फॉरवर्ड।
- समस्याएँ: **stampede / thundering herd** (एक साथ कई चूक → request एकजुट होना, ताले लगना, जल्दी ताज़ा होना), गर्म keys (key की नकल करना, स्थानीय इन-प्रोसेस cache), स्थिरता (लिखने पर अमान्य, लघु TTLs, संस्करणित keys)।
- **Redis Cluster** shards keys 16,384 से अधिक hash स्लॉट।

### Syntax
~~~typescript
// in-process cache in front of Redis for very hot keys (two-level cache)
const local = new Map<string, { v: unknown; exp: number }>();
async function getHot(key: string) {
  const hit = local.get(key);
  if (hit && hit.exp > Date.now()) return hit.v;
  const v = JSON.parse((await redis.get(key)) ?? "null");
  local.set(key, { v, exp: Date.now() + 1000 });       // 1 s local TTL
  return v;
}
~~~

### Examples
**1. Request भगदड़ को रोकने के लिए सह-उड़ान (एकल उड़ान)।**
~~~typescript
const inflight = new Map<string, Promise<unknown>>();
async function cached<T>(key: string, load: () => Promise<T>, ttl = 60): Promise<T> {
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);
  if (!inflight.has(key)) {
    inflight.set(key, load().then(async (v) => { await redis.set(key, JSON.stringify(v), "EX", ttl); return v; })
      .finally(() => inflight.delete(key)));
  }
  return inflight.get(key) as Promise<T>;   // 1,000 concurrent misses → 1 DB query
}
~~~

**2. उत्पाद पृष्ठ caching योजना**
~~~text
Images/CSS/JS     → CDN, 1 year, hashed filenames
Product HTML      → CDN s-maxage=60 + stale-while-revalidate
Product JSON      → Redis cache-aside TTL 5 min, deleted on update
Stock level       → NOT cached long (or 5 s) – correctness matters
Personal cart     → never shared caches (private)
~~~

### When to use
- लघु बासीपन के लिए सहनशीलता के साथ भारी डेटा पढ़ें; महँगी गणनाएँ; गर्म keys।

### Benefits
- कम latency और database भार, सस्ता बुनियादी ढांचा।

### Common mistakes
- Caching अमान्यकरण रणनीति के बिना; caching त्रुटियां/खाली परिणाम हमेशा के लिए; cache keys लापता उपयोगकर्ता/किरायेदार scope।

### Interview answer
"मैं cache कई परतों पर - CDN स्थिर और सार्वजनिक पृष्ठों के लिए, Redis साझा एप्लिकेशन डेटा के लिए, कभी-कभी इन-प्रोसेस cache बहुत गर्म के लिए keys। मैं ज्यादातर TTLs के साथ कैश-एसाइड का उपयोग करता हूं और लिखने पर अमान्य करता हूं, request कोलेजिंग या जल्दी रिफ्रेश के साथ भगदड़ को रोकता हूं, और I जानबूझकर caching डेटा से बचता हूं जहां शुद्धता मायने रखती है, जैसे स्टॉक स्तर।"

<!-- topic: sd-queues-kafka -->
### How it works
ए **message queue/broker** उत्पादकों और उपभोक्ताओं को अलग करता है, स्पाइक्स (बफ़रिंग) को अवशोषित करता है, और async processing को सक्षम बनाता है।
| | RabbitMQ (दलाल) | काफ्का (वितरित log) |
|---|---|---|
| नमूना | queues, एक्सचेंज, रूटिंग keys | विषय **partitions** में विभाजित हैं (केवल परिशिष्ट logs) |
| उपभोग के बाद | एके पर संदेश हटा दिया गया | बनाए रखा (समय/आकार), उपभोक्ता ऑफसेट को ट्रैक करते हैं |
| REPLAY | नहीं (जब तक पुनः प्रकाशित न हो) | हाँ - ऑफसेट रीसेट करें |
| आदेश | प्रति queue (एकल उपभोक्ता) | प्रति partition (वही key → वही partition) |
| उपभोक्ताओं को स्केल करना | प्रतिस्पर्धी उपभोक्ता | उपभोक्ता समूह: प्रति उपभोक्ता एक partition |
| विशिष्ट उपयोग | कार्य queues, RPC, जटिल रूटिंग | event स्ट्रीमिंग, एनालिटिक्स, event सोर्सिंग, CDC |
डिलिवरी शब्दार्थ: कम से कम एक बार, कम से कम एक बार (डिफ़ॉल्ट, निष्क्रिय उपभोक्ताओं की आवश्यकता है), बिल्कुल एक बार (Kafka transactions भीतर Kafka)। **DLQ** ज़हरीले संदेशों के लिए। बैक-प्रेशर - धीमे उपभोक्ता → अंतराल बढ़ता है → बड़े पैमाने पर उपभोक्ता या धीमे उत्पादक।

### Syntax
~~~typescript
// kafkajs
const producer = kafka.producer();
await producer.send({ topic: "orders", messages: [{ key: order.customerId, value: JSON.stringify(order) }] }); // key → partition

const consumer = kafka.consumer({ groupId: "billing" });
await consumer.subscribe({ topic: "orders" });
await consumer.run({ eachMessage: async ({ message }) => handleOrder(JSON.parse(message.value!.toString())) });
~~~

### Examples
**1. Event Kafka उपभोक्ता समूहों के साथ फैन-आउट**
~~~mermaid
flowchart LR
  O[Order service] -->|order.created| K[(Kafka topic: orders, 12 partitions)]
  K --> B[billing group]
  K --> N[notification group]
  K --> A[analytics group]
~~~
प्रत्येक समूह को प्रत्येक event मिलता है; एक समूह के भीतर, partitions को instances में विभाजित किया जाता है।

**2. RabbitMQ कार्य queue पुनः प्रयास के साथ**
~~~typescript
channel.assertQueue("emails", { durable: true, arguments: { "x-dead-letter-exchange": "emails.dlx" } });
channel.prefetch(10);                                   // back-pressure: max 10 unacked per consumer
channel.consume("emails", async (msg) => {
  try { await send(JSON.parse(msg!.content.toString())); channel.ack(msg!); }
  catch { channel.nack(msg!, false, false); }           // → dead-letter exchange
});
~~~

### When to use
- RabbitMQ/SQS/BullMQ: पृष्ठभूमि कार्य और आदेश। काफ्का: उच्च-थ्रूपुट event स्ट्रीम, एकाधिक स्वतंत्र उपभोक्ता, रीप्ले, एनालिटिक्स pipelines।

### Benefits
- ढीला युग्मन, डाउनस्ट्रीम आउटेज के प्रति लचीलापन, ट्रैफ़िक स्पाइक्स को सुचारू करना।

### Common mistakes
- Kafka में वैश्विक ऑर्डर की अपेक्षा; गैर-नपुंसक उपभोक्ता; उपभोक्ता अंतराल की अनदेखी; विशाल संदेश (store payload में S3, एक reference भेजें)।

### Interview answer
"Queues सेवाओं को अलग करता है और स्पाइक्स को अवशोषित करता है। मैं कार्यों के लिए RabbitMQ या जॉब queue का उपयोग करता हूं, जहां संदेश एके पर हटा दिए जाते हैं, और Kafka event स्ट्रीम के लिए - एक partitioned, उपभोक्ता समूहों और रीप्ले के साथ दोहराया गया log। काफ्का केवल partition के भीतर ऑर्डर करता है, इसलिए इकाई आईडी द्वारा I key संदेश भेजे जाते हैं। कम-से-कम एक बार, इसलिए उपभोक्ता निष्क्रिय हो जाते हैं और असफलताएँ ख़त्म हो जाती हैं queue।"

<!-- topic: sd-resilience -->
### How it works
वितरित प्रणालियों में विफलताएँ सामान्य हैं। पैटर्न:
- प्रत्येक नेटवर्क कॉल पर टाइमआउट (कभी भी हमेशा के लिए प्रतीक्षा न करें)।
- एक्सपोनेंशियल बैकऑफ + जिटर के साथ पुनः प्रयास, केवल निष्क्रिय संचालन और क्षणिक त्रुटियों के लिए (5xx, टाइमआउट, 429 `Retry-After` के साथ); प्रयासों को सीमित करें; पुनः प्रयास बजट का उपयोग करें.
- सर्किट ब्रेकर - N विफलताओं के बाद खुलता है (तेजी से विफल होता है), कूलडाउन के बाद आधा खुला होता है (एक प्रयास करें request), सफलता पर बंद होता है।
- बल्कहेड्स - संसाधनों को अलग करें (प्रति dependency अलग-अलग पूल) ताकि एक धीमा dependency सब कुछ ख़त्म न कर दे।
- **Rate limiting** - token बाल्टी (फटने की अनुमति), टपकी हुई बाल्टी (चिकनी), स्थिर/sliding window काउंटर।
- **सुशोभित गिरावट/प्रतिफल** – serve cached or partial data; disable non-critical features.
- लोड शेडिंग - ओवरलोड होने पर कम प्राथमिकता वाले काम को जल्दी अस्वीकार कर दें (503)।

### Syntax
~~~typescript
async function withRetry<T>(fn: () => Promise<T>, attempts = 4, baseMs = 100): Promise<T> {
  for (let i = 0; ; i++) {
    try { return await fn(); }
    catch (e) {
      if (i >= attempts - 1 || !isTransient(e)) throw e;
      const delay = Math.random() * baseMs * 2 ** i;        // full jitter
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}
~~~

### Examples
**1. Token बाल्टी दर सीमक**
~~~typescript
class TokenBucket {
  private tokens: number; private last = Date.now();
  constructor(private capacity: number, private refillPerSec: number) { this.tokens = capacity; }
  tryRemove(): boolean {
    const now = Date.now();
    this.tokens = Math.min(this.capacity, this.tokens + ((now - this.last) / 1000) * this.refillPerSec);
    this.last = now;
    if (this.tokens < 1) return false;
    this.tokens -= 1;
    return true;
  }
}
~~~

**2. Circuit breaker**
~~~typescript
class CircuitBreaker {
  private failures = 0; private openedAt = 0; private state: "closed" | "open" | "half-open" = "closed";
  constructor(private threshold = 5, private cooldownMs = 10_000) {}
  async call<T>(fn: () => Promise<T>, fallback?: () => T): Promise<T> {
    if (this.state === "open") {
      if (Date.now() - this.openedAt < this.cooldownMs) { if (fallback) return fallback(); throw new Error("circuit open"); }
      this.state = "half-open";
    }
    try {
      const r = await fn();
      this.failures = 0; this.state = "closed";
      return r;
    } catch (e) {
      if (++this.failures >= this.threshold || this.state === "half-open") { this.state = "open"; this.openedAt = Date.now(); }
      if (fallback) return fallback();
      throw e;
    }
  }
}
const recommendations = new CircuitBreaker();
const items = await recommendations.call(() => fetchRecs(userId, { timeoutMs: 300 }), () => popularItemsFromCache());
~~~

**3. AbortController के साथ टाइमआउट**
~~~typescript
const res = await fetch(url, { signal: AbortSignal.timeout(2000) });  // fail after 2 s
~~~

### When to use
- किसी अन्य सेवा, database, या तृतीय-पक्ष API (भुगतान, ईमेल, maps) पर प्रत्येक कॉल।

### Benefits
- असफलताएँ निहित रहती हैं; सिस्टम कैस्केडिंग के बजाय खूबसूरती से ख़राब हो जाता है।

### Common mistakes
- गैर-इम्पोटेंट POSTs (डबल चार्ज) का पुन: प्रयास करना, घबराहट के बिना पुन: प्रयास करना (सिंक्रनाइज़्ड पुन: प्रयास तूफान), कॉल करने वाले के टाइमआउट से अधिक समय तक टाइमआउट, कोई फ़ॉलबैक नहीं।

### Interview answer
"प्रत्येक दूरस्थ कॉल को एक टाइमआउट मिलता है। रिट्रीट जिटर के साथ घातीय बैकऑफ़ का उपयोग करता है, केवल निष्क्रिय संचालन पर क्षणिक त्रुटियों के लिए। एक सर्किट ब्रेकर एक असफल dependency और returns फ़ॉलबैक को कॉल करना बंद कर देता है, बल्कहेड संसाधन पूल को अलग करता है, और टोकन-बकेट rate limiting प्लस लोड शेडिंग सिस्टम को ओवरलोड से बचाता है।"

<!-- topic: sd-locks-idempotency-tx -->
### How it works
- वितरित लॉक - मशीनों में एक समय में केवल एक कर्मचारी processes को संसाधन सुनिश्चित करता है। Redis: `SET lock:key <token> NX PX 30000` (केवल यदि अस्तित्व में नहीं है, समाप्ति के साथ); केवल तभी रिलीज़ करें जब token (Lua स्क्रिप्ट से मेल खाता हो)। जब काम चल रहा हो तब ताले समाप्त हो सकते हैं (GC रुकें, धीमी गति से I/O) → लेखन को बाड़ से सुरक्षित रखें token (मोनोटोनिक number भंडारण द्वारा जांचा गया)।
- निष्क्रियता - किसी ऑपरेशन को दोहराने का प्रभाव उसे एक बार करने के समान ही होता है। निष्क्रियता keys: client एक अद्वितीय key भेजता है; server stores `key → result`; संग्रहीत परिणाम return पुनः प्रयास करें।
- वितरित transactions - **2PC** (तैयार/commit समन्वयक; यदि समन्वयक विफल रहता है तो अवरुद्ध करना) बनाम सागा (स्थानीय transactions + मुआवजा, अंतिम स्थिरता)।

### Syntax
~~~typescript
// acquire
const token = crypto.randomUUID();
const ok = await redis.set(`lock:report:${id}`, token, "PX", 30_000, "NX");
// release safely (only if we still own it)
await redis.eval(
  `if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end`,
  1, `lock:report:${id}`, token,
);
~~~

### Examples
**1. निष्क्रिय भुगतान endpoint**
~~~typescript
router.post("/payments", requireAuth, async (req, res) => {
  const key = req.header("Idempotency-Key");
  if (!key) return res.status(400).json({ error: "Idempotency-Key header required" });
  const existing = await db.idempotency.findUnique({ where: { userId_key: { userId: req.user!.id, key } } });
  if (existing) return res.status(existing.status).json(existing.body);              // replay stored result
  await db.idempotency.create({ data: { userId: req.user!.id, key, status: 409, body: { error: "in progress" } } }); // unique constraint = lock
  const result = await psp.charge({ amount: req.body.amount, idempotencyKey: key });  // PSPs support keys too
  await db.idempotency.update({ where: { userId_key: { userId: req.user!.id, key } }, data: { status: 201, body: result } });
  res.status(201).json(result);
});
~~~

**2. Fencing token**
~~~sql
-- each lock acquisition gets an increasing token; storage rejects stale writers
UPDATE reports SET content = $1, fence = $2 WHERE id = $3 AND fence < $2;
~~~

### When to use
- ताले: अनुसूचित नौकरियां जो एक बार चलनी चाहिए, एक संसाधन का विशेष processing। निष्क्रियता: भुगतान, ऑर्डर निर्माण, वेबहुक, संदेश उपभोक्ता।

### Benefits
- सुरक्षित पुनर्प्रयास, कोई डुप्लिकेट नहीं side effects, नेटवर्क विफलताओं के बावजूद शुद्धता।

### Common mistakes
- समाप्ति के बिना ताले (दुर्घटना के बाद गतिरोध), किसी अन्य कर्मचारी के ताले को हटाना, यह मानना ​​कि ताले बिना बाड़ लगाए पारस्परिक बहिष्कार की गारंटी देते हैं, निष्क्रियता keys उपयोगकर्ता के दायरे के बिना।

### Interview answer
"नेटवर्क पुनर्प्रयास डुप्लिकेट को अपरिहार्य बनाता है, इसलिए I संचालन को निष्क्रियता के साथ बनाएं keys परिणाम के साथ संग्रहीत - भुगतान के लिए आवश्यक। मशीनों पर विशेष काम के लिए I एक अद्वितीय token और समाप्ति के साथ एक Redis लॉक का उपयोग करें, इसे केवल तभी जारी करें जब I अभी भी इसका मालिक हो, और बाड़ के साथ लेखन की रक्षा करें tokens क्योंकि ताले समाप्त हो सकते हैं। सभी सेवाओं में I सागा को प्राथमिकता देते हैं दो-चरण commit।"

<!-- topic: sd-observability -->
### How it works
अवलोकनीयता = सिस्टम के आंतरिक state को उसके outputs से समझना:
- **Logs** - असतत events के साथ context (संरचित JSON, सहसंबंध आईडी)।
- मेट्रिक्स - संख्यात्मक समय श्रृंखला (काउंटर, गेज, हिस्टोग्राम)। सेवा मेट्रिक्स: **RED** - दर, Errors, Duration. संसाधन मेट्रिक्स: **USE** - उपयोग, Saturation, Errors.
- निशान - एक request की सेवाओं के पार यात्रा (समय के साथ फैली हुई); context को W3C `traceparent` header के साथ प्रचारित करें। **OpenTelemetry** विक्रेता-तटस्थ मानक है (export से Jaeger, Tempo, Datadog, CloudWatch एक्स-रे)।
- प्रत्येक CPU स्पाइक के बजाय उन लक्षणों पर चेतावनी देना जो उपयोगकर्ताओं को नुकसान पहुंचाते हैं (SLO जलने की दर, त्रुटि दर, latency)।

### Syntax
~~~typescript
// Prometheus-style metrics with prom-client
import client from "prom-client";
const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds", help: "HTTP latency", labelNames: ["route", "method", "status"],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2.5],
});
app.use((req, res, next) => {
  const end = httpDuration.startTimer({ method: req.method });
  res.on("finish", () => end({ route: req.route?.path ?? "unknown", status: res.statusCode }));
  next();
});
app.get("/metrics", async (_req, res) => res.type("text/plain").send(await client.register.metrics()));
~~~

### Examples
**1. OpenTelemetry ऑटो-इंस्ट्रूमेंटेशन (Node)**
~~~typescript
// tracing.ts – load before the app
import { NodeSDK } from "@opentelemetry/sdk-node";
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
new NodeSDK({ traceExporter: new OTLPTraceExporter({ url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT }), instrumentations: [getNodeAutoInstrumentations()] }).start();
// HTTP, Express, pg, Redis calls now produce spans automatically
~~~

**2. बुकिंग के लिए अलर्ट API**
~~~text
1. Error rate (5xx) > 2% for 5 min                       → page on-call
2. p95 latency of POST /bookings > 800 ms for 10 min      → page
3. SLO burn rate: 99.9% monthly budget burning 14× faster → page
4. Queue depth growing for 15 min                          → ticket
~~~

### When to use
- पहले से production deployment; जब आपके पास एकाधिक सेवाएँ हों तो ट्रेसिंग के साथ विस्तार करें।

### Benefits
- तेज़ घटना का पता लगाना और निदान (निचला MTTR), डेटा-संचालित क्षमता योजना।

### Common mistakes
- असंरचित logs, उच्च-कार्डिनैलिटी मीट्रिक लेबल (उपयोगकर्ता आईडी), लक्षणों के बजाय कारणों पर चेतावनी (अलर्ट थकान), logs और निशान के बीच कोई संबंध नहीं।

### Interview answer
"मैं संरचित logs को सहसंबंध आईडी, मेट्रिक्स के साथ जोड़ता हूं - RED सेवाओं के लिए और USE संसाधनों के लिए - और OpenTelemetry के माध्यम से ट्रेस वितरित करता हूं ताकि I सेवाओं में एक request का अनुसरण कर सके। अलर्ट मूल CPU के बजाय उपयोगकर्ता-सामना के लक्षणों और SLO जलने की दरों पर आधारित होते हैं, जो ऑन-कॉल को उपयोगी रखता है।"

<!-- topic: sd-cqrs-es -->
### How it works
- **CQRS** (Command Query Responsibility Segregation) - एक या अधिक पढ़े गए मॉडल (प्रश्नों के लिए अनुकूलित असामान्य दृश्य) से लेखन मॉडल (कमांड, validation, अपरिवर्तनीय) को अलग करें। पढ़ें मॉडल events से अपडेट किए जाते हैं → अंततः सुसंगत।
- Event सोर्सिंग - store का क्रम events (`MoneyDeposited`, `MoneyWithdrawn`) जैसा कि source of truth; वर्तमान state = events का रीप्ले (गुना); स्नैपशॉट रीप्ले को गति देते हैं। संपूर्ण ऑडिट log, समय यात्रा और आसान नए अनुमान देता है; लागत: जटिलता, event schema संस्करण, अंततः स्थिरता।
- CQRS को event सोर्सिंग की आवश्यकता नहीं है (आप पढ़े गए मॉडल को सामान्य DB से CDC या आउटबॉक्स के माध्यम से सिंक कर सकते हैं)।
- मोनोलिथ बनाम माइक्रोसर्विसेज पुनर्कथन: ये पैटर्न मोनोलिथ के अंदर भी उपयोगी होते हैं।

### Syntax
~~~typescript
type AccountEvent =
  | { type: "Opened"; owner: string }
  | { type: "Deposited"; amount: number }
  | { type: "Withdrawn"; amount: number };

function applyEvent(state: { balance: number; open: boolean }, e: AccountEvent) {
  switch (e.type) {
    case "Opened": return { balance: 0, open: true };
    case "Deposited": return { ...state, balance: state.balance + e.amount };
    case "Withdrawn": return { ...state, balance: state.balance - e.amount };
  }
}
const current = events.reduce(applyEvent, { balance: 0, open: false });   // rebuild state
~~~

### Examples
**1. कमांड handler अपरिवर्तनीयों को लागू करना**
~~~typescript
async function withdraw(accountId: string, amount: number) {
  const events = await eventStore.load(accountId);                     // ordered events + version
  const state = events.reduce(applyEvent, { balance: 0, open: false });
  if (state.balance < amount) throw new DomainError("Insufficient funds");
  await eventStore.append(accountId, [{ type: "Withdrawn", amount }], events.length); // optimistic concurrency on version
}
~~~

**2. मॉडल प्रक्षेपण पढ़ें (CQRS)**
~~~typescript
// consumer updates a denormalised table used by the dashboard
async function project(e: AccountEvent & { accountId: string }) {
  if (e.type === "Deposited") await db.$executeRaw`UPDATE account_summary SET balance = balance + ${e.amount}, tx_count = tx_count + 1 WHERE id = ${e.accountId}`;
}
~~~

### When to use
- CQRS: पढ़ने और लिखने का कार्यभार बहुत भिन्न होता है (जटिल डैशबोर्ड, search)। Event सोर्सिंग: मजबूत ऑडिट आवश्यकताएं (वित्त, बीमा - German उद्यमों में आम), अस्थायी प्रश्नों के साथ जटिल डोमेन।

### Benefits
- अनुकूलित पठन, पूर्ण इतिहास/ऑडिट, build अतीत से नए दृश्य देखने की क्षमता events।

### Common mistakes
- सरल CRUD के लिए event सोर्सिंग का उपयोग करना; नहीं event संस्करण रणनीति; UI में अंतिम स्थिरता की अनदेखी करना।

### Interview answer
"CQRS व्यावसायिक नियमों को लागू करने वाले लेखन मॉडल को प्रश्नों के लिए अनुकूलित रीड मॉडल से अलग करता है, जिसे अतुल्यकालिक रूप से अद्यतन रखा जाता है। Event सोर्सिंग stores events स्वयं को source of truth के रूप में करता है और state को दोबारा चलाकर बनाता है - ऑडिटेबिलिटी के लिए बढ़िया लेकिन जटिल। वे स्वतंत्र हैं: I भारी डैशबोर्ड के लिए CQRS का उपयोग करेंगे और event सोर्सिंग केवल वहीं करेंगे जहां इतिहास और ऑडिट होता है। मुख्य आवश्यकताएँ हैं।"

<!-- topic: sd-data-choices -->
### How it works
| Store | ताकत | उदाहरण | के लिए उपयोग करें |
|---|---|---|---|
| रिलेशनल | transactions, जुड़ता है, बाधा डालता है | PostgreSQL, MySQL | व्यावसायिक डेटा के लिए डिफ़ॉल्ट |
| दस्तावेज़ | लचीला schema, समुच्चय | MongoDB, Firestore | कैटलॉग, सामग्री, उपयोगकर्ता-जनित डेटा |
| कुंजी-मूल्य | बहुत तेज़ लुकअप | Redis, DynamoDB | cache, sessions, काउंटर |
| विस्तृत स्तम्भ | विशाल लेखन throughput, partitioned | कैसेंड्रा, ScyllaDB, Bigtable | संदेश, समय श्रृंखला, IoT |
| Search | पूर्ण-पाठ, प्रासंगिकता, पहलू | इलास्टिक्स खोज, OpenSearch, Meilisearch | उत्पाद search, logs |
| Object भंडारण | सस्ते, टिकाऊ बूँदें | S3, GCS | छवियाँ, वीडियो, बैकअप, exports |
| काल-श्रृंखला | समय-आधारित एकत्रीकरण | TimescaleDB, InfluxDB | मेट्रिक्स |
| Graph | संबंध ट्रैवर्सल | Neo4j | सिफ़ारिशें, धोखाधड़ी |
**संबंधपरक स्केलिंग DB** in order: query/index optimisation → connection pooling (PgBouncer) → caching → **read replicas** → vertical scaling → partitioning tables → **sharding** (Citus, application-level). Derived stores (search, cache, analytics) are fed via **CDC** (Debezium) or events.

### Syntax
~~~text
Polyglot persistence (e-commerce)
Orders, payments      → PostgreSQL (ACID)
Product search        → OpenSearch (synced via outbox/CDC)
Sessions, cart cache  → Redis
Product images        → S3 + CDN
Clickstream           → Kafka → data warehouse
~~~

### Examples
**1. पूर्ण-पाठ search सिंक**
~~~typescript
// outbox consumer → index products in OpenSearch
await search.index({ index: "products", id: p.id, document: { title: p.title, description: p.description, price: p.price, tags: p.tags } });
const results = await search.search({ index: "products", query: { multi_match: { query: "laufschuhe", fields: ["title^3", "description"] } } });
~~~

**2. DB में मेटाडेटा, object भंडारण में बाइट्स**
~~~sql
CREATE TABLE videos (id uuid PRIMARY KEY, owner_id uuid, s3_key text NOT NULL, duration_s int, status text, created_at timestamptz);
-- the 2 GB file lives in S3; the row stores only its key and metadata
~~~

### When to use
- PostgreSQL से प्रारंभ करें (यह JSONB, पूर्ण-पाठ, PostGIS भी प्रदान करता है); जब कोई आवश्यकता स्पष्ट रूप से उनकी मांग करती है तो विशेषीकृत stores जोड़ें।

### Benefits
- प्रत्येक कार्यभार एक फिटिंग टूल द्वारा परोसा जाता है; search/एनालिटिक्स को लेन-देन संबंधी DB पर थोपने से बचा जाता है।

### Common mistakes
- NoSQL "for scale" को बिना आवश्यकता के चुनना; Elasticsearch को source of truth मानना; database में बड़ी फ़ाइलें संग्रहीत करना।

### Interview answer
"मैं लेन-देन डेटा के लिए PostgreSQL को डिफॉल्ट करता हूं और स्पष्ट जरूरतों के लिए विशेषीकृत stores जोड़ता हूं: caching के लिए Redis, पूर्ण-पाठ प्रासंगिकता के लिए एक search इंजन, फाइलों के लिए object भंडारण, बड़े पैमाने पर लिखने-भारी डेटा के लिए एक विस्तृत कॉलम store। व्युत्पन्न stores को एक आउटबॉक्स या CDC के माध्यम से सिंक किया जाता है। स्केल करने के लिए Postgres I पर जाएं indexes से और पूलिंग से caching, read replicas, partitioning और उसके बाद ही sharding।"
