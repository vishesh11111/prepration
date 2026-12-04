<!-- topic: sd-ex-url-shortener -->
### How it works
Reference समाधान - इसकी तुलना System Design Academy. में अपने स्वयं के डिज़ाइन से करें

**Requirements.** कार्यात्मक: लंबे URL (वैकल्पिक कस्टम उपनाम, समाप्ति) के लिए एक छोटा लिंक बनाएं, `GET /{code}` को लंबे URL पर रीडायरेक्ट करें, मूल क्लिक गिनती। गैर-कार्यात्मक: 100 मिलियन नए लिंक/माह, 100:1 पढ़ें: लिखें, रीडायरेक्ट पी99 <50 एमएस, रीडायरेक्ट के लिए 99.99% उपलब्धता, लिंक कभी नहीं टकराते।

**Estimation.** ~40 राइट्स/एस (पीक 120), ~4,000 रीड्स/एस (पीक 12के)। ~500 B प्रति लिंक → ~3 TB 5 वर्षों में। 7-वर्ण बेस62 कोड → 3.5 ट्रिलियन संयोजन।

**Key पीढ़ी के विकल्प।**
1. *Counter + base62* - एक अद्वितीय आईडी (DB अनुक्रम या एक श्रेणी-आवंटन ID सेवा) जो बेस62 में एन्कोड किया गया है। कोई टकराव नहीं; कोड अनुमानित/अनुक्रमिक हैं → यदि आवश्यक हो तो विशेषण हाथापाई के साथ फेरबदल करें।
2. *Hash (MD5/SHA) of URL + truncation* - टकराव की जाँच की आवश्यकता है।
3. *Pre-generated key pool* - एक key सेवा बैचों में अप्रयुक्त यादृच्छिक कोड सौंपती है।
→ चुनें **ID ranges + base62**: प्रत्येक ऐप server 10,000 आईडी का एक ब्लॉक आरक्षित रखता है, इसलिए प्रति request कोई समन्वय नहीं है।

### Syntax
~~~text
API
POST /api/v1/links         { "url": "https://…", "alias"?: "summer-sale", "expiresAt"?: "…" }
  → 201 { "code": "aZ3k9Qx", "shortUrl": "https://sho.rt/aZ3k9Qx" }
GET  /{code}               → 302 Location: <long url>   (404 if unknown, 410 if expired)
GET  /api/v1/links/{code}/stats → { "clicks": 1234 }

Data model (key-value access pattern)
links(code PK, long_url, owner_id, created_at, expires_at)  -- PostgreSQL or DynamoDB
clicks are aggregated asynchronously (not written on the redirect path)
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  U[Browser] --> CDN[CDN / edge] --> LB[Load balancer] --> S[Shortener service]
  S --> C[(Redis cache code→url)]
  S --> DB[(Links DB)]
  S --> IDS[ID range allocator]
  S -. click event .-> Q[[Kafka / queue]] --> W[Analytics workers] --> AN[(Analytics store)]
~~~

**2. पुनर्निर्देशन पथ और आधार62**
~~~typescript
const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const toBase62 = (n: bigint) => { let s = ""; do { s = ALPHABET[Number(n % 62n)] + s; n /= 62n; } while (n > 0n); return s; };

app.get("/:code", async (req, res) => {
  const code = req.params.code;
  let url = await redis.get(`l:${code}`);
  if (!url) {
    const row = await db.link.findUnique({ where: { code } });
    if (!row) return res.status(404).send("Not found");
    if (row.expiresAt && row.expiresAt < new Date()) return res.status(410).send("Expired");
    url = row.longUrl;
    await redis.set(`l:${code}`, url, "EX", 86_400);
  }
  clickQueue.add({ code, at: Date.now(), ref: req.get("referer") });   // async, never blocks redirect
  res.redirect(302, url);
});
~~~

**Data flow.** लिखें: मान्य करें URL (योजना अनुमति-सूची, लंबाई, मैलवेयर/फ़िशिंग जांच) → स्थानीय श्रेणी से अगली आईडी प्राप्त करें → बेस62 → डालें → return। पढ़ें: CDN/एज cache → Redis → DB → 302।

**Failure handling.** Redis नीचे → वापस DB पर गिरें (इसके लिए आकार)। ID आवंटनकर्ता नीचे → servers अपनी आरक्षित श्रेणियों का उपयोग करते रहें। एनालिटिक्स queue नीचे → ड्रॉप/बफर क्लिक events; रीडायरेक्ट अभी भी काम करते हैं. मल्टी-AZ DB फेलओवर के साथ।

**Security.** Rate limit प्रति उपयोगकर्ता लिंक निर्माण/IP, स्कैन गंतव्य (Safe Browsing API), ब्लॉक `javascript:`/आंतरिक पते, दुरुपयोग के लिए कस्टम उपनाम की जांच की गई।

**Scaling.** पैमाने को cache (हॉट लिंक) + CDN के माध्यम से पढ़ता है; DB partitioned द्वारा `code` hash जब जरूरत हो। लेखन की मात्रा कम है.

**Trade-offs.** 302 (प्रत्येक क्लिक को गिनता है, browsers नहीं cache) बनाम 301 (कम requests, एनालिटिक्स खो देता है)। अनुक्रमिक आईडी (सरल) बनाम यादृच्छिक कोड (अनुमान नहीं लगाया जा सकता)। SQL (सरल, सुसंगत) बनाम DynamoDB (सहज पैमाना)।

### When to use
- वार्म-अप समस्या के रूप में: यह tests अनुमान, key पीढ़ी, caching और async विश्लेषण।

### Common mistakes
- रीडायरेक्ट पथ पर समकालिक रूप से क्लिक गिनती लिखना; टकरावों को नज़रअंदाज करना; जब विश्लेषण की आवश्यकता हो तो 301 का उपयोग करना; दुरुपयोग संरक्षण को भूल जाना।

### Interview answer
"यह पढ़ने में भारी है - लगभग 4k रीडायरेक्ट प्रति सेकंड बनाम 40 राइट्स - इसलिए रीडायरेक्ट पथ कैश-प्रथम है: एज, Redis, फिर database, returning 302 इसलिए हर क्लिक गिना जाता है। कोड पूर्व-आवंटित ID श्रेणियों से आते हैं जो बेस 62 में एन्कोड किए गए हैं, जो समन्वय के बिना टकराव से बचते हैं। क्लिक एनालिटिक्स एक queue से गुजरते हैं ताकि वे रीडायरेक्ट को कभी धीमा न करें, और लिंक निर्माण दर-सीमित है और दुर्भावनापूर्ण URLs के लिए जाँच की गई है।"

<!-- topic: sd-ex-chat -->
### How it works
**Reference solution.**

**Requirements.** 1:1 और समूह चैट (≤ 500 सदस्य), संदेश इतिहास, वितरण और पढ़ने की रसीदें, ऑनलाइन उपस्थिति, ऑफ़लाइन होने पर पुश सूचनाएं, मल्टी-डिवाइस। 50M DAU, ~2B संदेश/दिन (~23k/s औसत, ~70k/s शिखर), डिलीवरी p99 <500 ms, संदेश कभी नहीं खोते, प्रति वार्तालाप ऑर्डर किया गया।

**Components.**
- **WebSocket gateways** लगातार कनेक्शन बनाए रखें (~100k प्रति node)।
- Session रजिस्ट्री (Redis): `userId → gateway node(s)`।
- संदेश सेवा: सत्यापित करती है, प्रति-बातचीत अनुक्रम निर्दिष्ट करती है number, बनी रहती है, प्रशंसक बनी रहती है।
- संदेश store: वाइड-कॉलम (Cassandra/ScyllaDB) partitioned द्वारा `conversation_id`, क्लस्टर द्वारा `seq` - कुशल "latest N messages" पढ़ता है।
- **Pub/sub** रूटिंग के लिए गेटवे (Redis/Kafka) के बीच।
- ऑफ़लाइन उपयोगकर्ताओं के लिए पुश सेवा (APNs/FCM)।
- दिल की धड़कन के साथ उपस्थिति सेवा और TTLs।

### Syntax
~~~text
WebSocket frames
→ { "type": "send", "clientMsgId": "uuid", "conversationId": "c1", "body": "Hallo!" }
← { "type": "ack", "clientMsgId": "uuid", "seq": 1042, "sentAt": "…" }
← { "type": "message", "conversationId": "c1", "seq": 1042, "from": "u7", "body": "Hallo!" }
→ { "type": "read", "conversationId": "c1", "upToSeq": 1042 }

REST: GET /api/v1/conversations/c1/messages?beforeSeq=1000&limit=50   (history, pagination)

messages(conversation_id, seq, message_id, sender_id, body, created_at)  PRIMARY KEY ((conversation_id), seq)
conversation_members(conversation_id, user_id, last_read_seq)
user_conversations(user_id, conversation_id, last_message_at)          -- inbox list
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  A[Client A] <--> G1[WS gateway 1]
  B[Client B] <--> G2[WS gateway 2]
  G1 --> MS[Message service]
  MS --> ST[(Cassandra messages)]
  MS --> REG[(Redis session registry)]
  MS --> PS[[Pub/Sub]] --> G2
  MS --> PN[Push service → APNs/FCM]
~~~

**2. Send flow**
~~~text
1. A sends via G1 with a clientMsgId (idempotency: a retry never creates a duplicate).
2. Message service assigns seq (per-conversation counter), writes to the store (quorum), ACKs A.
3. Looks up members' gateways in the registry; publishes to those gateways; gateways push to B.
4. If B is offline → push notification; B fetches missed messages with ?afterSeq=lastSeen on reconnect.
5. B's client sends "delivered"/"read up to seq" → stored as last_read_seq → receipts to A.
~~~

**Failure handling.** गेटवे क्रैश → clients दूसरे node से पुनः कनेक्ट करें (एक्सपोनेंशियल बैकऑफ़) और `lastSeq` से पुनः सिंक करें। Store कोरम का उपयोग लिखते हैं; ACK कायम रहने के बाद ही भेजा जाता है। पब/उप हानि सहन की जाती है क्योंकि clients अनुक्रम द्वारा पुन: समन्वयित होता है number।

**Security.** TLS हर जगह; WebSocket हाथ मिलाने पर प्रमाणीकरण; प्रत्येक प्रेषण पर सदस्यता जांच; वैकल्पिक एंड-टू-एंड encryption (Signal प्रोटोकॉल) - फिर server stores केवल सिफरटेक्स्ट है और search नहीं हो सकता।

**Scaling.** गेटवे स्केल क्षैतिज रूप से; संदेश partitioned बातचीत द्वारा; queue के माध्यम से बड़े समूहों को बढ़ावा मिलता है; उपस्थिति अद्यतन दर-सीमित (उपस्थिति सबसे शोर वाला ट्रैफ़िक है)।

**Trade-offs.** सर्वर-साइड इतिहास (मल्टी-डिवाइस, search) बनाम केवल-डिवाइस E2EE स्टोरेज; वैश्विक क्रम (पैमाने) के बजाय प्रति-वार्तालाप क्रम; बड़े समूहों के लिए पुश बनाम पुल फैन-आउट।

### When to use
- Tests वास्तविक समय संचार, स्टेटफुल स्केलिंग, ऑर्डरिंग और ऑफ़लाइन डिलीवरी।

### Common mistakes
- एक वैश्विक संदेश क्रम, कोई client संदेश आईडी नहीं (पुनः प्रयास करने पर डुप्लिकेट), बिना रजिस्ट्री के गेटवे पर भेजना (प्रसारण तूफान), पुन: कनेक्ट/पुनः सिंक करना भूल जाना।

### Interview answer
"Clients स्टेटलेस-ईश गेटवे से WebSocket कनेक्शन रखें, और एक Redis रजिस्ट्री रिकॉर्ड जो गेटवे प्रत्येक उपयोगकर्ता को रखता है। संदेश सेवा एक प्रति-बातचीत अनुक्रम प्रदान करती है number, बातचीत द्वारा store partitioned तक बनी रहती है - जैसे Cassandra - फिर routes प्राप्तकर्ताओं के गेटवे पर पब/उप के माध्यम से, या ऑफ़लाइन होने पर एक पुश अधिसूचना भेजता है। Client संदेश आईडी निष्क्रिय और अनुक्रम भेजती है numbers पुन: कनेक्ट करने के बाद clients को पुन: सिंक करने देती है।"

<!-- topic: sd-ex-ride-booking -->
### How it works
**Reference solution.**

**Requirements.** राइडर्स request सवारी, आस-पास के ड्राइवरों को देखें, एक ड्राइवर से मिलान करें, यात्रा को लाइव ट्रैक करें, अंत में भुगतान करें; ड्राइवर ऑनलाइन/ऑफ़लाइन जाते हैं और स्थान भेजते हैं। स्केल: 1M सक्रिय ड्राइवर हर 4 सेकंड में स्थान भेजते हैं → **250k location writes/s**; मिलान <2 एस; प्रति यात्रा एक ड्राइवर की गारंटी।

**Key ideas.**
- स्थान सेवा स्थानिक रूप से memory, indexed में प्रति ड्राइवर केवल नवीनतम स्थिति रखती है: जियोहैश या H3 हेक्सागोन्स (Redis GEO, या प्रति शहर एक इन-मेमोरी ग्रिड)। इतिहास विश्लेषण के लिए एक धारा की ओर जाता है, न कि OLTP DB की ओर।
- आस-पास की कोशिकाओं (रिंगों का विस्तार), ड्राइवरों को रैंक (ETA, रेटिंग) का मिलान सेवा क्वेरी, एक टाइमआउट के साथ एक समय में एक ड्राइवर को यात्रा प्रदान करती है।
- यात्रा सेवा source of truth एक state मशीन के साथ है: `requested → driver_assigned → arrived → in_progress → completed | cancelled`।
- असाइनमेंट में **conditional update / lock** का उपयोग किया जाता है, इसलिए एक ड्राइवर दो यात्राएँ स्वीकार नहीं कर सकता।

### Syntax
~~~text
POST /api/v1/trips          { pickup, dropoff }           → 201 { tripId, status: "requested" }
WS   driver.location        { lat, lng, heading, ts }      (every 4 s)
POST /api/v1/trips/{id}/accept   (driver)                 → 200 | 409 if already taken
GET  /api/v1/trips/{id}     (rider polls or subscribes via WS for live updates)

Redis: GEOADD drivers:berlin 13.40 52.52 driver:42      GEOSEARCH drivers:berlin FROMLONLAT … BYRADIUS 3 km
trips(id, rider_id, driver_id, status, pickup, dropoff, fare, version, created_at)
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  D[Driver app] -->|location every 4s| LS[Location service] --> GEO[(Redis GEO per city)]
  LS -.-> K[[Kafka location stream]] --> AN[Analytics / ETA models]
  R[Rider app] --> GW[API gateway] --> TS[Trip service] --> DB[(Trips DB)]
  TS --> MS[Matching service] --> GEO
  MS -->|offer| D
  TS --> PAY[Payment service]
~~~

**2. प्रति यात्रा बिल्कुल एक ड्राइवर**
~~~sql
UPDATE trips SET driver_id = $driver, status = 'driver_assigned', version = version + 1
WHERE id = $trip AND status = 'requested';          -- 0 rows → someone else got it → 409

UPDATE drivers SET current_trip_id = $trip
WHERE id = $driver AND current_trip_id IS NULL;     -- driver can't hold two trips
~~~

**Failure handling.** ड्राइवर 10 सेकंड के भीतर जवाब नहीं देता है → अगले ड्राइवर को प्रस्ताव दें। स्थान सेवा node विफल हो जाती है → ड्राइवर सेकंड के भीतर पुनः भेज देते हैं (क्षणिक डेटा)। अंत में भुगतान विफल हो जाता है → यात्रा पूरी हो गई, भुगतान निष्क्रियता के साथ अतुल्यकालिक रूप से पुनः प्रयास किया गया key।

**सुरक्षा एवं गोपनीयता.** Precise locations are personal data (GDPR): limit retention, mask rider/driver phone numbers, authorise who can see a trip's live location.

**Scaling.** Partition स्थान और मिलान **by city/region**; आपूर्ति/मांग धाराओं से प्रति जियो सेल में वृद्धि मूल्य निर्धारण की गणना की जाती है।

**Trade-offs.** जियोहैश (सेल सीमाओं पर सरल, किनारे प्रभाव → query पड़ोसी) बनाम क्वाडट्री (अनुकूली घनत्व) बनाम H3 (समान हेक्सागोन्स)। कई ड्राइवरों के लिए प्रसारण ऑफ़र (तेज़, संघर्षपूर्ण) बनाम अनुक्रमिक ऑफ़र (निष्पक्ष, धीमा)।

### When to use
- Tests भू-स्थानिक indexing, उच्च-आवृत्ति लेखन और समवर्ती नियंत्रण।

### Common mistakes
- रिलेशनल DB, नहीं state मशीन, race conditions पर प्रत्येक स्थान अपडेट लिखना, जब दो ड्राइवर स्वीकार करते हैं, शहर को अनदेखा करते हुए partitioning।

### Interview answer
"ड्राइवर स्थान उच्च-आवृत्ति और अल्पकालिक हैं - 250k प्रति सेकंड लिखते हैं - इसलिए I इन-मेमोरी भू-स्थानिक index में केवल नवीनतम स्थिति रखें जैसे Redis GEO, partitioned शहर के अनुसार, और इतिहास को Kafka. पास की कोशिकाओं से मिलान searches स्ट्रीम करें और ड्राइवरों को एक-एक करके यात्रा की पेशकश करें। यात्रा सेवा के पास एक state मशीन है, और असाइनमेंट एक है सशर्त अद्यतन ताकि केवल एक ड्राइवर ही यात्रा स्वीकार कर सके।"

<!-- topic: sd-ex-news-feed -->
### How it works
**Reference solution.**

**Requirements.** उपयोगकर्ता पोस्ट करते हैं (पाठ/चित्र), दूसरों का अनुसरण करते हैं, होम फ़ीड देखते हैं (रैंक या कालानुक्रमिक), अनंत स्क्रॉल। 200M DAU, प्रत्येक फ़ीड ~10×/दिन खोलता है → **~23k feed reads/s** (शिखर ~70k); ~5 मिलियन पोस्ट/दिन; फ़ीड p99 <300 एमएस; नई पोस्ट कुछ ही सेकंड में दिखाई देने लगती हैं (अंतिम स्थिरता OK)।

**Fan-out strategies.**
- **लिखने पर फैन-आउट (पुश)** – when someone posts, insert the post id into each follower's precomputed feed (Redis list / sorted set). Reads are O(1). Expensive for accounts with millions of followers.
- **पढ़ने पर फैन-आउट (खींचें)** – build the feed at read time by merging recent posts of followed accounts. Cheap writes, slow reads.
- हाइब्रिड (चयनित) - सामान्य उपयोगकर्ताओं के लिए पुश; मशहूर हस्तियों के लिए (> ~10k फॉलोअर्स) प्रशंसक न बनें; merge पढ़ने के समय उनकी हालिया पोस्ट।

### Syntax
~~~text
POST /api/v1/posts                     → 201
GET  /api/v1/feed?cursor=<opaque>&limit=20 → { items: [...], nextCursor }

posts(id, author_id, body, media_keys, created_at)            -- Postgres/Cassandra
follows(follower_id, followee_id)                            -- both directions indexed
feed:{userId}  = Redis sorted set  score=timestamp, member=postId  (keep last ~800)
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  U[Client] --> API[Feed API] --> FC[(Redis feed cache per user)]
  API --> CEL[Celebrity posts cache]
  API --> RANK[Ranking service]
  P[Post service] --> DB[(Posts DB)]
  P --> Q[[Fan-out queue]] --> FW[Fan-out workers] --> FC
  P --> MEDIA[(S3 + CDN for images)]
~~~

**2. Fan-out worker**
~~~typescript
async function fanOut(post: { id: string; authorId: string; createdAt: number }) {
  if (await isCelebrity(post.authorId)) return;                         // pulled at read time instead
  for await (const followerIds of followersInBatches(post.authorId, 1000)) {
    const pipe = redis.pipeline();
    for (const f of followerIds) {
      pipe.zadd(`feed:${f}`, post.createdAt, post.id);
      pipe.zremrangebyrank(`feed:${f}`, 0, -801);                        // keep the newest 800
    }
    await pipe.exec();
  }
}
~~~

**Read flow.** `feed:{user}` से पोस्ट आईडी पढ़ें + फॉलो की गई मशहूर हस्तियों के हालिया पोस्ट → merge → रैंक (रीसेंसी, एफ़िनिटी, एंगेजमेंट) → cache से पोस्ट बॉडी को हाइड्रेट करें → return एक कर्सर (अंतिम स्कोर + आईडी) के साथ।

**Failure handling.** फैन-आउट लैग → थोड़ा बासी (स्वीकार्य) फ़ीड। फ़ीड cache खो गया → उस उपयोगकर्ता के लिए पुल के माध्यम से आलस्यपूर्वक पुनर्निर्माण करें। रैंकिंग सेवा नीचे → कालानुक्रमिक पर वापस आती है।

**Security.** पढ़ने के समय (फ़िल्टर) गोपनीयता सेटिंग्स और ब्लॉक का सम्मान करें; दर-सीमा पोस्टिंग; सामग्री मॉडरेशन pipeline।

**Scaling.** फैन-आउट वर्कर्स स्केल queue गहराई के साथ; Redis क्लस्टर sharded उपयोगकर्ता आईडी द्वारा; निष्क्रिय उपयोगकर्ताओं के फ़ीड सक्रिय नहीं हुए (build अगले लॉगिन पर)।

**Trade-offs.** पुश बनाम पुल (हाइब्रिड); कर्सर बनाम ऑफसेट पेजिनेशन (नए पोस्ट आने पर कर्सर स्थिर); क्रमबद्ध बनाम कालानुक्रमिक।

### When to use
- Tests फैन-आउट trade-offs, caching, पृष्ठांकन और रैंकिंग।

### Common mistakes
- मशहूर हस्तियों को नज़रअंदाज करना, लाइव फ़ीड पर ऑफसेट पेजिनेशन, N+1 प्रश्नों के साथ पोस्ट को हाइड्रेट करना, निष्क्रिय उपयोगकर्ताओं के लिए फ़ीड को भौतिक बनाना।

### Interview answer
"फ़ीड पढ़ने में भारी हैं, इसलिए सामान्य उपयोगकर्ताओं के पोस्ट प्रत्येक अनुयायी के पूर्व-गणना किए गए Redis फ़ीड में लिखे जाते हैं, जबकि सेलिब्रिटी पोस्ट को पढ़ने के समय खींचा और मर्ज किया जाता है - हाइब्रिड प्रति सेलिब्रिटी पोस्ट के लाखों लेखन से बचता है। पढ़ता है merge, पोस्ट आईडी को रैंक और हाइड्रेट करता है और एक अपारदर्शी कर्सर के साथ पेजिनेट करता है। फैन-आउट एक queue के माध्यम से अतुल्यकालिक रूप से चलता है, इसलिए नए पोस्ट सेकंड के भीतर दिखाई देते हैं।"

<!-- topic: sd-ex-ecommerce -->
### How it works
**Reference solution.**

**Requirements.** कैटलॉग ब्राउज़िंग और search, कार्ट, भुगतान के साथ चेकआउट, इन्वेंट्री, ऑर्डर ट्रैकिंग, फ्लैश बिक्री। 10एम DAU, कैटलॉग पढ़ता है ≫ लिखता है, ~50 ऑर्डर/सेकंड सामान्य, फ्लैश बिक्री के दौरान 5,000/सेकेंड; कभी भी अधिक बिक्री न करें; चेकआउट पी99 <2 एस।

**सेवाएँ / सीमाबद्ध contexts।** Catalog (read-heavy, cached), Search (OpenSearch), Cart (Redis, per user), Inventory (strongly consistent counts and reservations), Order (state machine), Payment (PSP integration, idempotent), Notification.

**चेकआउट गाथा (ऑर्केस्ट्रेटेड)।**
1. मूल्य स्नैपशॉट के साथ ऑर्डर `pending` बनाएं।
2. आरक्षित सूची (परमाणु कमी, TTL 15 मिनट के साथ आरक्षण)।
3. निष्क्रियता के साथ भुगतान का शुल्क लें key।
4. आदेश की पुष्टि करें, commit आरक्षण, उत्सर्जित करें `order.confirmed`।
मुआवज़ा: भुगतान विफल → आरक्षण जारी करें, आदेश चिह्नित करें `payment_failed`; आरक्षण समाप्त हो रहा है → स्वचालित रूप से जारी किया जाएगा।

### Syntax
~~~text
GET  /api/v1/products?q=…&category=…&cursor=…
PUT  /api/v1/cart/items/{productId}   { qty }
POST /api/v1/checkout                 Idempotency-Key: … { cartId, paymentMethodId } → 202 { orderId, status: "pending" }
GET  /api/v1/orders/{id}

inventory(product_id PK, available int CHECK (available >= 0), reserved int)
reservations(id, order_id, product_id, qty, expires_at, status)
orders(id, user_id, status, total_cents, currency, created_at, version)
order_items(order_id, product_id, qty, unit_price_cents)     -- price snapshot
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  U[Client] --> CDN --> GW[API gateway]
  GW --> CAT[Catalog] --> CC[(Redis)] & CDB[(Postgres)]
  GW --> SR[Search] --> OS[(OpenSearch)]
  GW --> CART[Cart] --> RC[(Redis)]
  GW --> CO[Checkout orchestrator]
  CO --> INV[Inventory] --> IDB[(Postgres)]
  CO --> ORD[Orders] --> ODB[(Postgres)]
  CO --> PAY[Payment] --> PSP[External PSP]
  ORD -.events.-> K[[Kafka]] --> NOTIF[Notifications] & SR
~~~

**2. परमाणु आरक्षण (कोई अधिक बिक्री नहीं)**
~~~sql
UPDATE inventory SET available = available - $qty, reserved = reserved + $qty
WHERE product_id = $pid AND available >= $qty
RETURNING available;   -- 0 rows → out of stock
~~~

**Flash sales.** प्रतीक्षा के माध्यम से प्रवेश नियंत्रण queue (आभासी प्रतीक्षा कक्ष), पूर्व-वार्म्ड caches, Redis में स्टॉक काउंटर `DECRBY` (Lua स्क्रिप्ट जांच ≥ 0) के साथ DB, प्रति ग्राहक सीमा, CDN पर स्थिर उत्पाद पृष्ठों के साथ मेल खाता है।

**Failure handling.** PSP टाइमआउट → आँख बंद करके पुनः प्रयास न करें; query PSP निष्क्रियता के साथ स्थिति key; वेबहुक को अंतिम रूप दिया गया; यदि उपयोगकर्ता छोड़ देता है तो आरक्षण TTL स्टॉक जारी कर देता है। Search index अंतराल चेकआउट को प्रभावित नहीं करता है।

**Security.** PCI-DSS: कभी नहीं store कार्ड डेटा - PSP टोकनाइजेशन/होस्ट किए गए फ़ील्ड का उपयोग करें; धोखाधड़ी की जाँच; rate limits चेकआउट पर।

**Scaling.** कैटलॉग के माध्यम से CDN + cache; आदेश partitioned उपयोगकर्ता/समय के अनुसार; इन्वेंट्री हॉट rows (लोकप्रिय उत्पाद) sharded या बकेट किया हुआ।

**Trade-offs.** ऐड-टू-कार्ट पर रिजर्व (बेहतर UX, स्टॉक browsers द्वारा लॉक किया गया) बनाम चेकआउट पर (चयनित); synchronous भुगतान बनाम async पुष्टिकरण (202 + स्थिति पृष्ठ)।

### When to use
- Tests स्थिरता (इन्वेंट्री), सागास, caching और पीक-लोड हैंडलिंग - Zalando/Otto-style कंपनियों के लिए बहुत प्रासंगिक है।

### Common mistakes
- एप्लिकेशन कोड में चेक-फिर-कमी, ऑर्डर पर कोई मूल्य स्नैपशॉट नहीं, कार्ड डेटा संग्रहीत करना, सभी सेवाओं में एक एकल synchronous श्रृंखला।

### Interview answer
"रीड-हेवी कैटलॉग को CDN, cache और एक search index से परोसा जाता है, जबकि चेकआउट एक ऑर्केस्ट्रेटेड गाथा है: एक मूल्य स्नैपशॉट के साथ एक लंबित ऑर्डर बनाएं, सशर्त अपडेट के साथ स्टॉक को परमाणु रूप से आरक्षित करें ताकि हम अधिक बिक्री न कर सकें, PSP को एक निष्क्रियता के साथ चार्ज करें key, फिर पुष्टि करें - मुआवजे के साथ जो विफलता पर आरक्षण जारी करता है। फ्लैश बिक्री एक प्रतीक्षा कक्ष जोड़ती है और Redis-based स्टॉक काउंटर।"

<!-- topic: sd-ex-video-streaming -->
### How it works
**Reference solution.**

**Requirements.** निर्माता वीडियो अपलोड करते हैं (कई तक GB); प्लेटफ़ॉर्म उन्हें कई रिज़ॉल्यूशन में ट्रांसकोड करता है; दर्शक दुनिया भर में अनुकूली गुणवत्ता के साथ स्ट्रीम करते हैं; देखने की संख्या, टिप्पणियाँ और अनुशंसाएँ। 1 मिलियन अपलोड/दिन, 100 मिलियन व्यू/दिन, प्लेबैक प्रारंभ <2 सेकंड।

**Pipeline.**
1. पूर्व-हस्ताक्षरित मल्टीपार्ट URLs के माध्यम से सीधे object स्टोरेज पर फिर से शुरू करने योग्य अपलोड।
2. पूरा अपलोड करें → event → **transcoding DAG**: मान्य करें, टुकड़ों में विभाजित करें, टुकड़ों को समानांतर में ट्रांसकोड करें (240p…4K, H.264/AV1), थंबनेल बनाएं, package को **HLS/DASH** खंडों के रूप में (2-6 सेकंड)।
3. object भंडारण में संग्रहीत खंड; **CDN** के माध्यम से सेवा प्रदान की गई; उपलब्ध बिटरेट सूची प्रकट करता है।
4. प्लेयर करता है **adaptive bitrate (ABR)**: मापी गई बैंडविड्थ से प्रति सेगमेंट बिटरेट चुनता है।

### Syntax
~~~text
POST /api/v1/videos                     → { videoId, uploadUrls[] (multipart, pre-signed) }
POST /api/v1/videos/{id}/complete       → status "processing"
GET  /api/v1/videos/{id}                → { status, manifestUrl: "https://cdn…/v/{id}/master.m3u8" }

master.m3u8 (HLS)
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360
360p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080
1080p/index.m3u8

videos(id, owner_id, title, status, duration_s, created_at)      views aggregated via stream processing
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  C[Creator] -->|multipart upload| RAW[(S3 raw)]
  RAW -->|event| ORCH[Transcode orchestrator] --> Q[[Job queue]] --> TW[Transcode workers GPU/CPU]
  TW --> SEG[(S3 segments + manifests)] --> CDN[CDN] --> V[Viewer player ABR]
  API[Video API] --> META[(Metadata DB)]
  V -. view events .-> K[[Kafka]] --> AGG[Counters / recommendations]
~~~

**2. समानांतर ट्रांसकोडिंग कार्य परिभाषा**
~~~typescript
const renditions = [
  { name: "360p", width: 640, bitrate: "800k" },
  { name: "720p", width: 1280, bitrate: "2800k" },
  { name: "1080p", width: 1920, bitrate: "5000k" },
];
for (const chunk of chunks)                      // e.g. 10-second chunks of the source
  for (const r of renditions)
    await transcodeQueue.add("transcode", { videoId, chunk, rendition: r }, { attempts: 3 });
// final job: stitch/package segments + write master.m3u8, then mark the video "ready"
~~~

**Failure handling.** खंडित नौकरियाँ स्वतंत्र रूप से पुनः प्रयास करें; अटके हुए काम का समय समाप्त हो जाता है और उसे फिर से कतार में लगाना पड़ता है; आंशिक विफलताएँ वीडियो को बनाए रखती हैं "processing"; अंतिम भाग से बायोडाटा अपलोड करता है।

**Security.** निजी/सशुल्क सामग्री के लिए CDN URLs, प्रीमियम, मैलवेयर/सामग्री मॉडरेशन स्कैन, अपलोड आकार सीमा के लिए DRM पर हस्ताक्षर किए गए।

**स्केलिंग और लागत.** CDN serves >95% of bytes; popular videos pre-cached at the edge; storage tiers (move old/unpopular renditions to cold storage); transcode on demand for rarely watched resolutions.

**Trade-offs.** कई प्रतिपादन (बेहतर ABR, उच्च भंडारण लागत) बनाम कम; HLS (सर्वाधिक समर्थन) बनाम DASH; ट्रांसकोडिंग उत्सुकता बनाम मांग पर।

### When to use
- Tests asynchronous pipelines, object भंडारण, CDN डिजाइन और लागत जागरूकता।

### Common mistakes
- API servers के माध्यम से अपलोड करना, समकालिक रूप से ट्रांसकोड करना, बिना CDN के मूल से वीडियो प्रस्तुत करना, प्रति वीडियो एक विशाल ट्रांसकोड कार्य।

### Interview answer
"निर्माता सीधे object स्टोरेज पर पुन: प्रारंभ करने योग्य मल्टीपार्ट पूर्व-हस्ताक्षरित URLs के साथ अपलोड करते हैं। समापन एक ट्रांसकोडिंग को ट्रिगर करता है DAG जो वीडियो को टुकड़ों में विभाजित करता है, उन्हें समानांतर में कई बिटरेट और packages HLS सेगमेंट में मैनिफ़ेस्ट के साथ ट्रांसकोड करता है। दर्शक CDN से सेगमेंट स्ट्रीम करते हैं और प्लेयर प्रति सेगमेंट बिटरेट स्विच करता है। देखें events काउंटर के लिए Kafka से गुजरें और सिफ़ारिशें।"

<!-- topic: sd-ex-notification -->
### How it works
**Reference solution.**

**Requirements.** अन्य सेवाएं request ईमेल के माध्यम से सूचनाएं, SMS, पुश और इन-ऐप; स्थानीयकरण वाले टेम्पलेट (DE/EN); उपयोगकर्ता प्राथमिकताएँ और ऑप्ट-आउट; शांत घंटे; शेड्यूलिंग; प्राथमिकताएँ (OTP कोड तुरंत, समाचार पत्र थोक में); डिलीवरी ट्रैकिंग। 10M/दिन, अधिकतम 5k/s; कम से कम एक बार आंतरिक रूप से लेकिन कोई दृश्यमान डुप्लिकेट नहीं।

**Design.**
- **Notification API** मान्य करता है, प्राथमिकताओं/ऑप्ट-आउट और शांत घंटों की जांच करता है, renders टेम्पलेट्स, एक `notificationId`, stores स्थिति निर्दिष्ट करता है, प्राथमिकता में शामिल करता है queues (उच्च, सामान्य, थोक)।
- प्रति चैनल कॉल प्रदाताओं के साथ चैनल कर्मचारी (SES/SendGrid, Twilio, APNs/FCM) **rate limits** प्रति प्रदाता और प्रति उपयोगकर्ता के साथ।
- `(sourceEventId, userId, template)` पर निष्क्रियता के साथ समर्पण।
- सर्किट ब्रेकर के माध्यम से प्रदाता विफलता (प्राथमिक SMS प्रदाता डाउन → द्वितीयक)।
- प्रदाता वेबहुक अद्यतन वितरण स्थिति; पुनः प्रयास के बाद विफलताएं **DLQ** पर जाती हैं।

### Syntax
~~~text
POST /api/v1/notifications
{ "idempotencyKey": "booking-123-confirmed", "userId": "u1", "template": "booking_confirmed",
  "channels": ["email", "push"], "priority": "high", "data": { "bookingId": "123" }, "sendAt"?: "…" }
→ 202 { "notificationId": "n_…" }

notifications(id, idempotency_key UNIQUE, user_id, template, channel, status, attempts, created_at, sent_at)
preferences(user_id, channel, category, enabled, quiet_from, quiet_to, timezone)
templates(name, locale, channel, subject, body, version)
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  S[Booking / Auth / Billing services] --> API[Notification API]
  API --> PREF[(Preferences)]
  API --> DB[(Notifications DB)]
  API --> HQ[[High priority queue]] & BQ[[Bulk queue]]
  HQ & BQ --> EW[Email workers] --> SES[Email provider]
  HQ & BQ --> SW[SMS workers] --> SMS1[SMS provider A] & SMS2[SMS provider B]
  HQ & BQ --> PW[Push workers] --> FCM[APNs / FCM]
  SES & SMS1 -. webhooks .-> API
  EW & SW & PW --> DLQ[[Dead-letter queue]]
~~~

**2. सेवन पर डेडअप + शांत घंटे**
~~~typescript
async function accept(req: NotificationRequest) {
  const created = await db.notification.createMany({ data: [{ idempotencyKey: req.idempotencyKey, userId: req.userId, template: req.template, status: "queued" }], skipDuplicates: true });
  if (created.count === 0) return { duplicate: true };                         // same event already accepted
  const prefs = await getPreferences(req.userId);
  if (!prefs.allows(req.template)) return markStatus(req, "suppressed");       // opt-out respected (GDPR)
  const delay = req.priority === "high" ? 0 : prefs.msUntilQuietHoursEnd(new Date());
  await queues[req.priority].add("send", { key: req.idempotencyKey }, { delay, attempts: 5, backoff: { type: "exponential", delay: 5000 } });
}
~~~

**Failure handling.** प्रदाता आउटेज → ब्रेकर खुलता है → फ़ॉलबैक प्रदाता; थका हुआ पुनर्प्रयास → DLQ + चेतावनी; कर्मचारी दुर्घटना → नौकरी पुनः वितरित, निष्क्रियता द्वारा कटौती key दोहरी प्रेषण को रोकता है।

**सुरक्षा एवं अनुपालन.** Unsubscribe links, consent records, no sensitive data in SMS/push bodies, DKIM/SPF for email, PII retention limits.

**Scaling.** श्रमिक पैमाने प्रति queue; थोक queue प्रदाता सीमा तक सीमित; टेम्प्लेट कैश किए गए.

**Trade-offs.** बाहरी प्रदाताओं के साथ बिल्कुल-एक बार अंत-से-अंत तक असंभव है → कम से कम-एक बार + डिडअप; प्राथमिकता क्षेत्र के साथ queues बनाम एक queue को अलग करें।

### When to use
- Tests queues, पुनः प्रयास, निष्क्रियता, तीसरे पक्ष की विफलता से निपटना और अनुपालन।

### Common mistakes
- व्यावसायिक सेवाओं से समकालिक रूप से भेजना, OTPs और न्यूज़लेटर्स के लिए एक queue, कोई कटौती नहीं, प्राथमिकताओं और शांत घंटों की अनदेखी।

### Interview answer
"सेवाएँ निष्क्रियता के साथ एक अधिसूचना बुलाती हैं API key; यह डुप्लिकेट करता है, प्राथमिकताएं, ऑप्ट-आउट और शांत घंटे लागू करता है, renders स्थानीयकृत टेम्पलेट्स और प्राथमिकता में कतारबद्ध करता है queues। चैनल कर्मचारी rate limits के साथ प्रदाताओं के माध्यम से भेजते हैं, बैकऑफ़ और सर्किट ब्रेकर के साथ पुनः प्रयास करते हैं जो द्वितीयक प्रदाता के पास विफल हो जाते हैं। प्रदाता वेबहुक डिलीवरी स्थिति को अद्यतन करते हैं और स्थायी विफलताएं एक मृत-पत्र में चली जाती हैं queue।"

<!-- topic: sd-ex-payments -->
### How it works
**Reference solution.**

**Requirements.** PSP के माध्यम से भुगतान (कार्ड, SEPA, PayPal) स्वीकार करें, रिफंड, व्यापारियों को भुगतान, सटीक लेखांकन, ऑडिट ट्रेल, PSP के साथ सामंजस्य। शुद्धता ≫ latency: कोई दोहरा शुल्क नहीं, कोई पैसा नहीं खोया। ~1,000 भुगतान/सेकंड शिखर।

**Core concepts.**
- **भुगतान आशय / state मशीन**: `created → authorised → captured → (refunded | failed)`.
- प्रत्येक बाहरी कॉल पर और जनता पर निरर्थकता keys API।
- डबल-एंट्री खाता बही: प्रत्येक गतिविधि ≥ 2 immutable प्रविष्टियाँ हैं जिनका योग शून्य है (डेबिट ग्राहक प्राप्य, क्रेडिट व्यापारी देय)। शेष राशियाँ प्रविष्टियों से प्राप्त होती हैं।
- PSP से वेबहुक asynchronous परिणामों के लिए source of truth हैं (3-डी सिक्योर, SEPA में कई दिन लगते हैं); हस्ताक्षर सत्यापित करें; डुप्लिकेट और आउट-ऑफ-ऑर्डर डिलीवरी को संभालें।
- समाधान कार्य बही-खाते की तुलना प्रतिदिन PSP निपटान रिपोर्ट से करता है और मतभेदों को चिह्नित करता है।
- **PCI-DSS**: कच्चे कार्ड को कभी न छुएं numbers - PSP टोकनाइजेशन/होस्टेड फ़ील्ड का उपयोग करें।

### Syntax
~~~text
POST /api/v1/payments   Idempotency-Key: k1   { orderId, amountCents, currency, paymentMethodToken }
     → 201 { paymentId, status: "authorised" | "requires_action", nextActionUrl? }
POST /api/v1/payments/{id}/refunds   Idempotency-Key: k2  { amountCents }
POST /webhooks/psp      (signature verified)

payments(id, order_id, status, amount_cents, currency, psp_reference, idempotency_key UNIQUE, version)
ledger_entries(id, transaction_id, account, direction, amount_cents, currency, created_at)   -- append-only
idempotency(user_id, key, request_hash, response, PRIMARY KEY(user_id, key))
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  C[Checkout] --> API[Payment API] --> IK[(Idempotency store)]
  API --> PS[Payment service] --> DB[(Payments + ledger, Postgres)]
  PS -->|idempotency key| PSP[PSP e.g. Adyen/Stripe]
  PSP -. signed webhooks .-> WH[Webhook handler] --> PS
  REC[Daily reconciliation] --> DB
  REC --> PSP
  PS -. events .-> K[[Kafka]] --> ORD[Order service]
~~~

**2. दोहरी प्रविष्टि खाता बही लिखना (एक DB transaction)**
~~~typescript
await prisma.$transaction(async (tx) => {
  const t = await tx.ledgerTransaction.create({ data: { paymentId, type: "capture" } });
  await tx.ledgerEntry.createMany({ data: [
    { transactionId: t.id, account: `customer:${customerId}`, direction: "debit", amountCents },
    { transactionId: t.id, account: `merchant:${merchantId}:payable`, direction: "credit", amountCents: amountCents - feeCents },
    { transactionId: t.id, account: "platform:fees", direction: "credit", amountCents: feeCents },
  ] });
  await tx.payment.update({ where: { id: paymentId, status: "authorised" }, data: { status: "captured" } });
});
// invariant (checked by tests and reconciliation): Σ debits = Σ credits per transaction
~~~

**3. चार्ज करने के बाद टाइमआउट - क्या करें**
~~~text
Request to PSP times out → we DON'T know if the card was charged.
✅ Retry with the SAME idempotency key (PSP returns the original result) or query status by reference.
❌ New request without the key → possible double charge.
~~~

**Failure handling.** वेबहुक हमारे DB लिखने से पहले आता है → store और process जब भुगतान मौजूद होता है (या PSP reference से ऊपर); event आईडी द्वारा अनदेखा डुप्लिकेट वेबहुक; सुलह किसी भी छूटी हुई चीज़ को पकड़ लेती है।

**Security.** टोकनाइजेशन, मजबूत ग्राहक authentication (PSD2/3-डी में सुरक्षित EU), कम से कम विशेषाधिकार प्राप्त पहुंच, ऑडिट logs, encryption पर rest, धोखाधड़ी स्कोरिंग।

**Scaling.** Partition व्यापारी द्वारा; खाता-बही केवल परिशिष्ट है (स्केल में लिखना आसान है, संग्रह पुराना है partitions); संतुलन के लिए मॉडल पढ़ें.

**Trade-offs.** उपलब्धता पर मजबूत स्थिरता (एकल प्राथमिक, जहां आवश्यक हो वहां क्रमबद्ध); synchronous ऑथ + asynchronous कैप्चर; build बनाम खरीदें (PSP कार्ड नेटवर्क संभालता है)।

### When to use
- फिनटेक साक्षात्कार (Adyen, N26, Trade Republic, Klarna) और कोई भी चेकआउट डिज़ाइन।

### Common mistakes
- mutable `balance` column को बिना किसी बही के अपडेट करना, बिना निष्क्रियता के पुनः प्रयास करना keys, वेबहुक के बजाय रीडायरेक्ट पर भरोसा करना, फ्लोटिंग-पॉइंट मनी।

### Interview answer
"भुगतान शुद्धता के बारे में हैं: प्रत्येक API कॉल और प्रत्येक PSP कॉल में एक निष्क्रियता होती है key, भुगतान एक स्पष्ट state मशीन का अनुसरण करता है, और पैसे की गतिविधियों को एक परिशिष्ट-केवल डबल-एंट्री बहीखाता में दर्ज किया जाता है जहां डेबिट बराबर क्रेडिट होते हैं। Asynchronous परिणाम निष्क्रियतापूर्वक संभाले गए हस्ताक्षर-सत्यापित वेबहुक से आते हैं, और एक दैनिक समाधान हमारे बहीखाता की तुलना करता है PSP की निपटान रिपोर्ट। टोकनाइजेशन के कारण कार्ड डेटा कभी भी हमारे सिस्टम को नहीं छूता।"

<!-- topic: sd-ex-realtime-booking -->
### How it works
Reference समाधान (सोचिए Nitecapp / सेरमा)।

**Requirements.** Search कमरों/सीटों/समय स्लॉट की उपलब्धता, उपयोगकर्ता द्वारा चेक आउट करते समय अस्थायी रोक (उदाहरण के लिए 10 मिनट), भुगतान के साथ पुष्टि, अन्य दर्शकों के लिए लाइव उपलब्धता अपडेट, रद्दीकरण, प्रतीक्षा सूची। हॉट events: 50 हजार उपयोगकर्ता मिनटों में 5 हजार सीटें बुक करने की कोशिश कर रहे हैं। कभी भी डबल बुकिंग नहीं.

**Concurrency strategies.**
1. Database बाधा - PostgreSQL `(resource_id, time range)` पर बहिष्करण बाधा या `(event_id, seat_id)` पर एक अद्वितीय बाधा → DB शुद्धता की गारंटी देता है।
2. होल्ड - एक होल्ड row (या Redis key के साथ TTL) चेकआउट के दौरान स्लॉट को सुरक्षित रखता है; समाप्त हो चुके होल्ड स्वचालित रूप से जारी हो जाते हैं।
3. आशावादी संगामिति - संपादन के लिए संस्करण columns।
4. हॉट events के लिए: एक **queue/waiting room** उपयोगकर्ताओं को स्थायी दर पर प्रवेश देने के लिए।

### Syntax
~~~text
GET  /api/v1/events/{id}/availability            → seat map / free slots (cached 1–2 s)
POST /api/v1/holds      { eventId, seatIds }     → 201 { holdId, expiresAt } | 409 seats taken
POST /api/v1/bookings   Idempotency-Key  { holdId, paymentToken } → 201 confirmed | 410 hold expired
WS   availability:{eventId}  → { seatId, status } updates

seats(event_id, seat_id, status, hold_id, hold_expires_at, booking_id, PRIMARY KEY(event_id, seat_id))
bookings(id, user_id, event_id, status, total_cents)
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  U[User] --> WR[Waiting room / admission queue] --> API[Booking API]
  API --> DB[(Postgres seats + bookings)]
  API --> H[(Redis holds TTL)]
  API --> PAY[Payment service]
  DB -. events .-> RT[Realtime gateway] --> U
  CRON[Hold expiry job] --> DB
~~~

**2. कई सीटों पर परमाणु पकड़**
~~~sql
UPDATE seats SET status = 'held', hold_id = $hold, hold_expires_at = now() + interval '10 minutes'
WHERE event_id = $event AND seat_id = ANY($seats)
  AND (status = 'free' OR (status = 'held' AND hold_expires_at < now()))
RETURNING seat_id;
-- if fewer rows than requested → rollback the transaction → 409 "some seats are taken"
~~~

**3. बहिष्करण प्रतिबंध के साथ कमरे की बुकिंग**
~~~sql
ALTER TABLE room_bookings ADD CONSTRAINT no_double_booking
  EXCLUDE USING gist (room_id WITH =, tstzrange(check_in, check_out) WITH &&) WHERE (status <> 'cancelled');
~~~

**Failure handling.** भुगतान सफल होता है लेकिन पुष्टि विफल हो जाती है → भुगतान वेबहुक + निष्क्रियता से बुकिंग पूरी हो जाती है; समाप्ति तिथि पर नौकरी जारी करने वाली सीटें रोकें; रीयलटाइम गेटवे विफलता → clients पुन: कनेक्ट करने पर पुनः उपलब्धता प्राप्त करें।

**Security.** गर्म बिक्री पर बॉट सुरक्षा (CAPTCHA, प्रति-उपयोगकर्ता सीमा), होल्ड पर प्राधिकरण (केवल मालिक ही पुष्टि कर सकता है), निष्क्रिय भुगतान।

**Scaling.** उपलब्धता को 1-2 सेकंड के लिए कैश किया गया और WebSocket/SSE के माध्यम से पुश किया गया; partitioned द्वारा event लिखता है; बहुत गर्म events एक प्रवेश का उपयोग करें queue ताकि DB एक नियंत्रित दर देखे।

**Trade-offs.** निराशावादी (धारणा, सरल, निष्पक्ष) बनाम आशावादी (अंत में विफल, खराब UX गर्म वस्तुओं के लिए); Redis होल्ड (तेज़) बनाम DB होल्ड (एकल source of truth - चुना गया, Redis को cache के रूप में)।

### When to use
- Tests समवर्ती नियंत्रण, TTL-आधारित आरक्षण और वास्तविक समय UX - सीधे आपके होटल/event परियोजनाओं से संबंधित।

### Common mistakes
- कोड में उपलब्धता की जांच करना, फिर (रेस) डालना, समाप्ति के बिना होल्ड करना, बैचिंग के बिना प्रत्येक दर्शक के लिए प्रत्येक सीट परिवर्तन को आगे बढ़ाना।

### Interview answer
"शुद्धता database में रहती है: सीटों को एक ही सशर्त अद्यतन के साथ रखा जाता है जो केवल तभी सफल होता है जब वे खाली हों या उनका होल्ड समाप्त हो गया हो, और कमरे की बुकिंग ओवरलैपिंग समय सीमाओं पर PostgreSQL बहिष्करण बाधा का उपयोग करती है। दस मिनट के बाद होल्ड समाप्त हो जाता है, भुगतान की पुष्टि बेकार है, और उपलब्धता में परिवर्तन दर्शकों को WebSockets से अधिक के लिए भेजा जाता है। हॉट ऑन-सेल के लिए, एक प्रतीक्षा कक्ष उपयोगकर्ताओं को उस दर पर स्वीकार करता है जिसे सिस्टम संभाल सकता है।"

<!-- topic: sd-ex-multi-tenant-saas -->
### How it works
Reference समाधान (कई स्कूलों के लिए SchoolOS सोचें)।

**Requirements.** कई संगठन (किरायेदार) एक मंच पर; सख्त डेटा अलगाव; किरायेदार-विशिष्ट भूमिकाएँ; प्रति-किरायेदार विन्यास और ब्रांडिंग; उपयोग-आधारित बिलिंग; बहुत भिन्न आकार के किरायेदार; EU German ग्राहकों के लिए डेटा रेजीडेंसी; किरायेदार व्यवस्थापक export/डेटा हटा सकता है (GDPR)।

**Isolation models.**
| नमूना | एकांत | लागत/ऑप्स | चलो अच्छा ही हुआ |
|---|---|---|---|
| साझा किया गया DB, साझा किया गया tables + `tenant_id` | निम्नतम (तर्क bugs leak) | सबसे सस्ता | कई छोटे किरायेदार |
| Schema प्रति किरायेदार | मध्यम | migrations × N | दर्जनों-सैकड़ों |
| Database प्रति किरायेदार | उच्चतम | महंगा, कई कनेक्शन | उद्यम/विनियमित |
सामान्य उत्तर: छोटे किरायेदारों के लिए पूलित साझा tables + बड़े उद्यम किरायेदारों के लिए साइलो (समर्पित DB)।

साझा के लिए गहराई में रक्षा tables: किरायेदार को प्राधिकरण से हल किया गया token (कभी भी client input से नहीं) → प्रत्येक query का दायरा `tenant_id` → **PostgreSQL Row-Level Security** एक सुरक्षा जाल के रूप में → स्वचालित क्रॉस-टेनेंट tests।

### Syntax
~~~sql
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON students
  USING (tenant_id = current_setting('app.tenant_id')::uuid);
-- per request (inside a transaction):
SET LOCAL app.tenant_id = '3f6c…';
~~~

### Examples
**1. Architecture**
~~~mermaid
flowchart LR
  U[Users of tenant A/B] --> GW[Gateway: resolve tenant from subdomain + token]
  GW --> AUTH[Auth: user, tenant, roles in JWT]
  GW --> APP[App services]
  APP --> POOL[(Shared Postgres with RLS)]
  APP --> SILO[(Dedicated DB for enterprise tenant)]
  APP --> LIM[(Redis per-tenant rate limits & quotas)]
  APP -. usage events .-> METER[Metering → billing]
~~~

**2. किरायेदार-स्कोप्ड डेटा एक्सेस (Prisma + RLS)**
~~~typescript
export function forTenant(tenantId: string) {
  return {
    async run<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>) {
      return prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT set_config('app.tenant_id', ${tenantId}, true)`;   // transaction-local
        return fn(tx);
      });
    },
  };
}
// tenantId comes from the verified session, never from the request body
const students = await forTenant(req.auth.tenantId).run((tx) => tx.student.findMany({ where: { tenantId: req.auth.tenantId } }));
~~~

**3. क्रॉस-किरायेदार अलगाव test**
~~~typescript
it("tenant A cannot read tenant B's students", async () => {
  const res = await request(app).get(`/api/v1/students/${studentOfB.id}`).set("Cookie", adminOfA);
  expect(res.status).toBe(404);
});
~~~

**Noisy neighbours.** प्रति-किरायेदार rate limits और कोटा, भारी किरायेदारों के लिए अलग queues/कार्यकर्ता पूल, बड़े किरायेदारों को साइलो में ले जाएं।

**Compliance.** EU क्षेत्र (जैसे ईयू-सेंट्रल-1 Frankfurt), डेटा processing समझौता (AVV), प्रति-किरायेदार export और विलोपन, ऑडिट logs।

**Scaling.** Shard पूल द्वारा `tenant_id`; किरायेदार रूटिंग table maps किरायेदार → database; migrations प्रति shard शुरू किया गया।

**Trade-offs.** अलगाव बनाम लागत; कॉन्फ़िगरेशन/फीचर फ़्लैग के माध्यम से प्रति-किरायेदार अनुकूलन (कोड के कांटे नहीं)।

### When to use
- अधिकांश B2B SaaS साक्षात्कार Germany में; आपका SchoolOS अनुभव भी।

### Common mistakes
- request body से `tenantId` लेना, एक query में गायब `tenant_id` फिल्टर, वैश्विक अद्वितीय बाधाएं जो प्रति किरायेदार होनी चाहिए (`UNIQUE (tenant_id, email)`), एक विशाल किरायेदार के लिए कोई योजना नहीं।

### Interview answer
"मैं किरायेदार को प्रमाणित session और scope से प्रत्येक query किरायेदार_आईडी द्वारा हल करता हूं, PostgreSQL एक सुरक्षा जाल और स्वचालित क्रॉस-किरायेदार के रूप में पंक्ति-स्तरीय सुरक्षा के साथ tests। छोटे किरायेदार एक पूल्ड database साझा करते हैं, बड़े उद्यम किरायेदार एक किरायेदार रूटिंग table के माध्यम से समर्पित हो जाते हैं databases। प्रति-किरायेदार rate limits और queues शोर को संभालते हैं पड़ोसी, और EU होस्टिंग प्लस प्रति-किरायेदार export और विलोपन कवर GDPR।"
