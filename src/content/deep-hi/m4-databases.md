<!-- topic: sql-joins-aggregation -->
### How it works
- **JOIN** एक शर्त द्वारा rows को tables से जोड़ता है:
  - `INNER JOIN` - दोनों में केवल rows मेल खाता है।
  - `LEFT JOIN` - बाएं से सभी rows, `NULL` जहां दाएं का कोई मुकाबला नहीं है।
  - `RIGHT JOIN`, `FULL OUTER JOIN`, `CROSS JOIN` (प्रत्येक संयोजन)।
- एकत्रीकरण - `COUNT`, `SUM`, `AVG`, `MIN`, `MAX` `GROUP BY` द्वारा परिभाषित समूहों पर।
- मूल्यांकन का तार्किक क्रम: `FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`। इसीलिए `WHERE` समुच्चय का उपयोग नहीं कर सकता लेकिन `HAVING` कर सकता है।
- `COUNT(*)` मायने रखता है rows; `COUNT(col)` स्किप्स NULLs (LEFT JOIN के साथ महत्वपूर्ण)।

### Syntax
~~~sql
SELECT c.name, COUNT(o.id) AS orders, COALESCE(SUM(o.amount), 0) AS revenue
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id, c.name
HAVING COUNT(o.id) >= 1
ORDER BY revenue DESC
LIMIT 10;
~~~

### Examples
**1. कमरे कभी बुक नहीं किए गए (एंटी-जॉइन)**
~~~sql
SELECT r.id, r.number
FROM rooms r
LEFT JOIN bookings b ON b.room_id = r.id
WHERE b.id IS NULL;
-- alternative: WHERE NOT EXISTS (SELECT 1 FROM bookings b WHERE b.room_id = r.id)
~~~

**2. होटल डैशबोर्ड के लिए प्रतिदिन अधिभोग**
~~~sql
SELECT d::date AS day, COUNT(b.id) AS occupied_rooms
FROM generate_series('2026-03-01'::date, '2026-03-31', interval '1 day') AS d
LEFT JOIN bookings b ON d >= b.check_in AND d < b.check_out AND b.status = 'confirmed'
GROUP BY day
ORDER BY day;
~~~

**3. WHERE बनाम HAVING**
~~~sql
-- customers with more than 5 paid orders in 2026
SELECT customer_id, COUNT(*) AS n
FROM orders
WHERE status = 'paid' AND created_at >= '2026-01-01'   -- filters rows first
GROUP BY customer_id
HAVING COUNT(*) > 5;                                  -- filters groups
~~~

### When to use
- रिपोर्ट, डैशबोर्ड, सामान्यीकृत डेटा का संयोजन, लापता संबंधों का पता लगाना।

### Benefits
- database डेटा के करीब भारी भार उठाता है - rows को Node और looping में लोड करने की तुलना में कहीं अधिक तेज़।

### Common mistakes
- LEFT JOIN स्थिति को `WHERE` में डालने से (इसे INNER JOIN में बदल दिया जाता है); `COUNT(*)` के साथ LEFT JOIN (बेजोड़ के लिए 1 गिना जाता है rows); गैर-समूहीकृत columns का चयन करना।

### Interview answer
"INNER JOIN केवल मिलान रखता है, LEFT JOIN शेष सभी को रखता है rows साथ में NULLs लापता मिलान के लिए - IS के साथ संयुक्त NULL यह संबंधों के बिना रिकॉर्ड पाता है। GROUP BY समुच्चय के साथ builds रिपोर्ट; WHERE समूहीकरण से पहले फ़िल्टर rows और बाद में HAVING समूहों को फ़िल्टर करता है। LEFT JOIN मैं सही table का column गिनता हूं, तारा नहीं।"

<!-- topic: sql-cte-subquery-window -->
### How it works
- सबक्वेरी - एक query दूसरे के अंदर (`WHERE id IN (SELECT …)`); सहसंबद्ध उपश्रेणी reference बाहरी row (धीमी हो सकती है)।
- **CTE** (`WITH name AS (…)`) - पठनीयता के लिए अस्थायी परिणाम नामित; **recursive CTEs** वॉक पदानुक्रम।
- विंडो functions - संबंधित rows को बिना तोड़े उनकी गणना करें: `fn() OVER (PARTITION BY … ORDER BY … ROWS …)`।
  - रैंकिंग: `ROW_NUMBER()`, `RANK()`, `DENSE_RANK()`।
  - ऑफसेट: `LAG()`, `LEAD()`।
  - रनिंग एग्रीगेट्स: `SUM() OVER (ORDER BY …)`, मूविंग एवरेज।

### Syntax
~~~sql
WITH paid AS (
  SELECT customer_id, amount, created_at FROM orders WHERE status = 'paid'
)
SELECT customer_id,
       amount,
       ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY amount DESC) AS rank_in_customer,
       SUM(amount)  OVER (PARTITION BY customer_id ORDER BY created_at)  AS running_total
FROM paid;
~~~

### Examples
**1. प्रति होटल शीर्ष 3 बुकिंग**
~~~sql
WITH ranked AS (
  SELECT b.*, ROW_NUMBER() OVER (PARTITION BY hotel_id ORDER BY total_price DESC) AS rn
  FROM bookings b
)
SELECT * FROM ranked WHERE rn <= 3;
~~~

**2. महीने-दर-महीने राजस्व परिवर्तन**
~~~sql
WITH monthly AS (
  SELECT date_trunc('month', created_at) AS month, SUM(amount) AS revenue
  FROM orders WHERE status = 'paid' GROUP BY 1
)
SELECT month, revenue,
       revenue - LAG(revenue) OVER (ORDER BY month) AS change,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month)) / NULLIF(LAG(revenue) OVER (ORDER BY month), 0), 1) AS pct
FROM monthly ORDER BY month;
~~~

**3. पुनरावर्ती CTE - श्रेणी tree / संगठन चार्ट**
~~~sql
WITH RECURSIVE tree AS (
  SELECT id, name, parent_id, 0 AS depth FROM categories WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.name, c.parent_id, t.depth + 1
  FROM categories c JOIN tree t ON c.parent_id = t.id
)
SELECT repeat('  ', depth) || name AS path FROM tree ORDER BY depth;
~~~

### When to use
- एनालिटिक्स, लीडरबोर्ड, "प्रति समूह नवीनतम रिकॉर्ड", डिडुप्लीकेशन, पदानुक्रम।

### Benefits
- एक में जटिल रिपोर्ट query; एप्लिकेशन कोड में कोई N+1 loops नहीं है।

### Common mistakes
- `RANK` का उपयोग करना जब आपको वास्तव में N rows (संबंध!) की आवश्यकता हो - `ROW_NUMBER` का उपयोग करें; बड़े पर सहसंबद्ध उपश्रेणियाँ tables; विंडो पर फ़िल्टर करने पर वही परिणाम मिलता है `SELECT` (इसे CTE में लपेटें)।

### Interview answer
"CTEs जटिल प्रश्नों को पठनीय और पुनरावर्ती बनाएं CTEs पदानुक्रमित चलें। विंडो functions उन्हें संक्षिप्त किए बिना संबंधित rows की गणना करें - partition पर ROW_NUMBER प्रति समूह टॉप-एन देता है, LAG महीने-दर-महीने परिवर्तन देता है और SUM एक ऑर्डर की गई विंडो पर रनिंग टोटल देता है। विंडो परिणाम पर फ़िल्टर करने के लिए I इसे एक में लपेटें CTE।"

<!-- topic: sql-indexes-explain -->
### How it works
एक **index** (आमतौर पर एक B-tree) एक sorted संरचना है जो table rows की ओर इशारा करती है, जो एक पूर्ण स्कैन (O(एन)) को लुकअप (O(log एन)) में बदल देती है।
- कंपोजिट index `(a, b)` `a` या `a AND b` (सबसे बायां उपसर्ग) पर फिल्टर के लिए काम करता है, अकेले `b` पर नहीं।
- index को कवर करने में सभी columns query ज़रूरतें शामिल हैं (`INCLUDE (...)` Postgres में) → केवल इंडेक्स स्कैन।
- आंशिक index - केवल rows एक शर्त से मेल खाता है (`WHERE status = 'active'`)।
- अन्य types: GIN (JSONB, पूर्ण-पाठ, arrays), GiST (श्रेणियाँ, भू), hash।
- लागत: अतिरिक्त भंडारण और धीमी गति से लिखना (प्रत्येक प्रविष्टि/अद्यतन indexes बनाए रखता है)।
- **EXPLAIN ANALYZE** वास्तविक योजना दिखाता है: `Seq Scan`, `Index Scan`, `Bitmap Heap Scan`, row अनुमान बनाम वास्तविक, समय।

### Syntax
~~~sql
CREATE INDEX idx_bookings_room_checkin ON bookings (room_id, check_in);
CREATE INDEX idx_orders_open ON orders (created_at) WHERE status = 'open';      -- partial
CREATE INDEX idx_users_email_lower ON users (lower(email));                   -- expression
CREATE INDEX CONCURRENTLY idx_x ON big_table (col);                           -- no write lock (Postgres)
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM bookings WHERE room_id = 7 AND check_in >= '2026-01-01';
~~~

### Examples
**1. index से पहले/बाद में**
~~~text
-- before
Seq Scan on bookings  (cost=0.00..18334.00 rows=52 width=64) (actual time=0.03..85.20 rows=48 loops=1)
  Filter: ((room_id = 7) AND (check_in >= '2026-01-01'))
  Rows Removed by Filter: 999952
Execution Time: 85.3 ms

-- after CREATE INDEX (room_id, check_in)
Index Scan using idx_bookings_room_checkin on bookings (actual time=0.02..0.09 rows=48 loops=1)
Execution Time: 0.12 ms
~~~

**2. index का उपयोग क्यों नहीं किया जाता है**
~~~sql
SELECT * FROM users WHERE lower(email) = 'a@b.de';   -- needs an expression index on lower(email)
SELECT * FROM orders WHERE created_at::date = '2026-03-01'; -- cast prevents index use
-- ✅ rewrite as a range:
SELECT * FROM orders WHERE created_at >= '2026-03-01' AND created_at < '2026-03-02';
SELECT * FROM products WHERE name LIKE '%phone%';     -- leading wildcard → use trigram (pg_trgm) GIN index
~~~

**3. अभ्यास के लिए test डेटा उत्पन्न करें**
~~~sql
INSERT INTO bookings (room_id, check_in, check_out)
SELECT (random() * 500)::int, d, d + interval '2 days'
FROM generate_series(now() - interval '3 years', now(), interval '1 minute') AS d;
~~~

### When to use
- Columns का उपयोग `WHERE`, `JOIN`, `ORDER BY`, foreign keys और अद्वितीय बाधाओं में किया जाता है; EXPLAIN से पुष्टि करें।

### Benefits
- परिमाण का क्रम तेजी से पढ़ता है - अक्सर एकल सबसे बड़ी performance जीत।

### Common mistakes
- Indexing प्रत्येक column, गलत column मिश्रित क्रम में indexes, functions/indexed columns पर डाला जाता है, कभी भी EXPLAIN की जांच नहीं की जाती।

### Interview answer
"एक बी-ट्री index database को स्कैनिंग के बजाय लॉगरिदमिक समय में rows ढूंढने देता है। कंपोजिट indexes सबसे बाएं-उपसर्ग नियम का पालन करें, और आंशिक या expression indexes विशिष्ट प्रश्नों को लक्षित करें। Indexes धीमी गति से लिखता है, इसलिए I उन्हें वास्तविक query पैटर्न के लिए जोड़ें और EXPLAIN ANALYZE के साथ सत्यापित करें - अनुक्रमिक स्कैन की तलाश करें कई लोगों ने rows हटा दिया और बेमेल का अनुमान लगाया।"

<!-- topic: sql-transactions -->
### How it works
एक **transaction** समूह statements को एक इकाई में: `BEGIN … COMMIT` (या `ROLLBACK`)। **ACID**:
- परमाणुता - सभी या कुछ भी नहीं। संगति - बाधाएं कायम रहती हैं। अलगाव - समवर्ती transactions एक दूसरे का आंशिक कार्य न देखें। स्थायित्व - प्रतिबद्ध डेटा क्रैश होने से बच जाता है (WAL)।

अलगाव के स्तर और विसंगतियों को वे रोकते हैं:
| स्तर | गंदा पढ़ा | न दोहराने योग्य पाठ | प्रेत | टिप्पणियाँ |
|---|---|---|---|---|
| पढ़ें Uncommitted | (PG को RC के रूप में माना जाता है) | ✗ | ✗ | |
| **Read Committed** (PG डिफ़ॉल्ट) | ✓ | ✗ | ✗ | प्रत्येक statement नवीनतम प्रतिबद्ध डेटा देखता है |
| दोहराने योग्य Read | ✓ | ✓ | ✓ में PG | स्नैपशॉट प्रति transaction |
| serializable | ✓ | ✓ | ✓ | क्रमांकन त्रुटियों के साथ निरस्त हो सकता है → पुनः प्रयास करें |

खोया हुआ अद्यतन: दो transactions एक ही पढ़ते हैं value, दोनों लिखते हैं → एक परिवर्तन खो गया। row लॉक (`SELECT … FOR UPDATE`), परमाणु अपडेट (`SET stock = stock - 1`), या आशावादी लॉकिंग (संस्करण column) के साथ ठीक करें। गतिरोध: T1 ताले A फिर चाहता है B, T2 ताले चाहता है B फिर चाहता है A → DB एक को निरस्त करता है; एक सुसंगत क्रम में लॉक करके और transactions को छोटा रखकर रोकें।

### Syntax
~~~sql
BEGIN;
SELECT stock FROM products WHERE id = 42 FOR UPDATE;   -- lock the row
UPDATE products SET stock = stock - 1 WHERE id = 42;
INSERT INTO orders (product_id, qty) VALUES (42, 1);
COMMIT;
~~~

### Examples
**1. परमाणु सशर्त अद्यतन (किसी स्पष्ट लॉक की आवश्यकता नहीं)**
~~~sql
UPDATE products SET stock = stock - 1
WHERE id = 42 AND stock > 0
RETURNING stock;            -- 0 rows returned → sold out
~~~

**2. एक संस्करण के साथ आशावादी लॉकिंग column**
~~~sql
UPDATE documents SET body = $1, version = version + 1
WHERE id = $2 AND version = $3;   -- 0 rows → someone else saved first → 409 Conflict
~~~

**3. प्रिज्मा इंटरैक्टिव transaction**
~~~typescript
await prisma.$transaction(async (tx) => {
  const from = await tx.account.update({ where: { id: fromId }, data: { balance: { decrement: amount } } });
  if (from.balance < 0) throw new Error("Insufficient funds");            // rolls back everything
  await tx.account.update({ where: { id: toId }, data: { balance: { increment: amount } } });
}, { isolationLevel: "Serializable" });
~~~

### When to use
- धन हस्तांतरण, इन्वेंट्री, बुकिंग, कोई भी बहु-चरणीय लेखन जो सुसंगत रहना चाहिए।

### Benefits
- जटिल अनुप्रयोग तर्क के बिना संगामिति के तहत डेटा अखंडता।

### Common mistakes
- लॉक के बिना एप्लिकेशन कोड में पढ़ें-फिर-लिखें; लंबे transactions ताले पकड़ना (बाहरी APIs को उनके अंदर बुलाना); क्रमबद्धता विफलताओं का पुनः प्रयास नहीं करना।

### Interview answer
"Transactions ACID गारंटी दें। PostgreSQL डिफ़ॉल्ट रूप से Read Committed, जो अभी भी खोए हुए अपडेट की अनुमति देता है, इसलिए इन्वेंट्री या बुकिंग के लिए I परमाणु सशर्त अपडेट का उपयोग करें, SELECT FOR UPDATE, या एक संस्करण column के साथ आशावादी लॉकिंग। मैं transactions को छोटा रखता हूं, गतिरोध से बचने के लिए rows को लगातार क्रम में लॉक करता हूं, और असफल होने पर क्रमबद्ध तरीके से पुनः प्रयास करें transactions।"

<!-- topic: sql-modelling -->
### How it works
डेटा मॉडलिंग चरण: संस्थाओं की पहचान करें → विशेषताएँ → रिश्ते (1:1, 1:एन, M:एन) → keys और बाधाएँ → सामान्यीकरण → जानबूझकर performance के लिए असामान्यीकरण करें।
सामान्य रूप:
- **1NF** - परमाणु values, कोई दोहराव वाला समूह नहीं (नहीं `skills = "js,ts"`)।
- **2NF** - समग्र key के हिस्से पर कोई आंशिक dependency नहीं।
- **3NF** - गैर-कुंजी columns केवल key ("key, संपूर्ण key, key के अलावा कुछ भी नहीं") पर निर्भर करता है।
**M:N** रिश्तों को एक जंक्शन की जरूरत होती है table। बाधाओं का प्रयोग करें: `PRIMARY KEY`, `FOREIGN KEY … ON DELETE`, `UNIQUE`, `CHECK`, `NOT NULL`।

### Syntax
~~~sql
CREATE TABLE students (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, email text UNIQUE NOT NULL);
CREATE TABLE classes  (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, capacity int CHECK (capacity > 0));
CREATE TABLE enrolments (
  student_id uuid REFERENCES students(id) ON DELETE CASCADE,
  class_id   uuid REFERENCES classes(id)  ON DELETE CASCADE,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, class_id)          -- prevents duplicate enrolment
);
~~~

### Examples
**1. ER आरेख (Mermaid) के लिए SchoolOS**
~~~mermaid
erDiagram
  SCHOOL ||--o{ CLASS : has
  CLASS ||--o{ ENROLMENT : includes
  STUDENT ||--o{ ENROLMENT : attends
  TEACHER ||--o{ CLASS : teaches
~~~

**2. एक गैर-सामान्यीकृत को ठीक करना table**
~~~text
❌ orders(id, customer_name, customer_email, product1, product2, product3)
✅ customers(id, name, email)
   orders(id, customer_id → customers, created_at)
   order_items(order_id → orders, product_id → products, qty, unit_price)   -- price snapshot at purchase time
~~~
नोट: `unit_price` जानबूझकर कॉपी किया गया है - उत्पाद की कीमत बदलने पर ऐतिहासिक ऑर्डर नहीं बदलने चाहिए। यह एक उचित असामान्यीकरण है।

**3. सॉफ्ट डिलीट + विशिष्टता**
~~~sql
ALTER TABLE users ADD COLUMN deleted_at timestamptz;
CREATE UNIQUE INDEX users_email_active ON users (lower(email)) WHERE deleted_at IS NULL;
~~~

### When to use
- प्रत्येक सुविधा की शुरुआत में stores डेटा; migrations की समीक्षा करते समय।

### Benefits
- कोई अद्यतन विसंगतियाँ नहीं, database द्वारा लागू डेटा अखंडता, आसान प्रश्न।

### Common mistakes
- column में अल्पविराम से अलग किया गया values, गायब foreign keys, पैसे के लिए फ्लोट्स का उपयोग करना (`numeric` या पूर्णांक सेंट का उपयोग करें), कोई `ON DELETE` रणनीति नहीं।

### Interview answer
"मैं पहले संस्थाओं और रिश्तों को मॉडल करता हूं, तीसरे सामान्य रूप में सामान्यीकृत करता हूं ताकि प्रत्येक तथ्य एक बार संग्रहीत हो, कई-से-कई के लिए जंक्शन tables का उपयोग करें, और database को foreign keys, अद्वितीय और जांच बाधाओं के साथ अखंडता लागू करने दें। फिर I जानबूझकर असामान्य करें - उदाहरण के लिए ऑर्डर आइटम पर यूनिट मूल्य को ऐतिहासिक स्नैपशॉट के रूप में संग्रहीत करना।"

<!-- topic: mongo-modelling -->
### How it works
MongoDB stores दस्तावेज़ (BSON) संग्रह में। आपके query पैटर्न के लिए मॉडल:
- जब डेटा एक साथ पढ़ा जाता है, तो एंबेड एक पैरेंट का होता है और सीमित होता है (उपयोगकर्ता में पता, क्रम में लाइन आइटम)।
- **Reference** (store आईडी) जब डेटा असीमित, साझा किया जाता है, या स्वतंत्र रूप से अपडेट किया जाता है (एक लोकप्रिय पोस्ट की टिप्पणियां, ऑर्डर द्वारा संदर्भित उत्पाद)।
- 16 MB दस्तावेज़ सीमा; असीमित arrays से बचें।
- एकत्रीकरण pipeline: `$match`, `$group`, `$project`, `$lookup` (जुड़ना), `$unwind`, `$sort`, `$limit` जैसे चरण।
- **Indexes**: एकल, यौगिक (ESR नियम: Equality, Sort, Range), मल्टीकी (arrays), टेक्स्ट, TTL।
- बहु-दस्तावेज़ transactions (replica sets) और schema validation के साथ `$jsonSchema`।

### Syntax
~~~javascript
db.orders.insertOne({
  customerId: ObjectId("..."),
  status: "paid",
  items: [{ sku: "A1", qty: 2, price: 19.9 }],     // embedded – read with the order
  shipping: { city: "Berlin", zip: "10115" },
  createdAt: new Date(),
});
db.orders.createIndex({ customerId: 1, createdAt: -1 });
~~~

### Examples
**1. एकत्रीकरण - शीर्ष ग्राहक**
~~~javascript
db.orders.aggregate([
  { $match: { status: "paid", createdAt: { $gte: ISODate("2026-01-01") } } },   // early → uses index
  { $unwind: "$items" },
  { $group: { _id: "$customerId", revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } } } },
  { $sort: { revenue: -1 } },
  { $limit: 5 },
  { $lookup: { from: "customers", localField: "_id", foreignField: "_id", as: "customer" } },
  { $project: { revenue: 1, name: { $first: "$customer.name" } } },
]);
~~~

**2. Schema validation**
~~~javascript
db.createCollection("users", {
  validator: { $jsonSchema: {
    bsonType: "object", required: ["email", "createdAt"],
    properties: { email: { bsonType: "string", pattern: "^.+@.+$" }, age: { bsonType: "int", minimum: 0 } },
  } },
});
~~~

**3. reference के साथ नेवला मॉडल**
~~~javascript
const CommentSchema = new Schema({ postId: { type: Schema.Types.ObjectId, ref: "Post", index: true }, body: String }, { timestamps: true });
const comments = await Comment.find({ postId }).sort({ createdAt: -1 }).limit(20);  // paginated, not embedded
~~~

### When to use
- लचीला/विकसित schemas, दस्तावेज़ के आकार का डेटा (कैटलॉग, सामग्री, events), उच्च लेखन throughput।

### Benefits
- संपूर्ण समुच्चय का तेजी से पढ़ना; आसान क्षैतिज स्केलिंग (sharding)।

### Common mistakes
- हर जगह SQL tables फिर `$lookup` जैसी मॉडलिंग; अनबाउंड एंबेडेड arrays; सामान्य फ़िल्टर के लिए indexes गायब है।

### Interview answer
"MongoDB में मैं एक्सेस पैटर्न के लिए डिज़ाइन करता हूं: एम्बेड डेटा जो एक साथ पढ़ा जाता है और बाउंड किया जाता है, reference डेटा जो अनबाउंड या साझा किया जाता है। एकत्रीकरण pipelines $match के साथ समूहीकरण और जुड़ता है ताकि indexes का उपयोग किया जा सके, कंपाउंड indexes समानता-सॉर्ट-रेंज नियम का पालन करें, और I $jsonSchema validation और transactions जोड़ें जहां अखंडता मायने रखती है।"

<!-- topic: redis -->
### How it works
**Redis** एक इन-मेमोरी डेटा है store (उप-मिलीसेकंड) जिसमें data structures: strings, hashes, सूचियां, sets, sorted sets, स्ट्रीम, प्लस TTLs और परमाणु संचालन शामिल हैं।
Caching पैटर्न:
- **कैश-अलग (आलसी लोडिंग)** – read cache → on miss read DB → write cache with TTL. Most common.
- राइट-थ्रू - cache और DB को एक साथ लिखें। पीछे लिखें - cache लिखें, बाद में DB पर फ़्लश करें (नुकसान का जोखिम)।
**Invalidation**: delete keys on writes (or version keys), always set TTLs as a safety net. **Stampede protection**: lock/single-flight, jittered TTLs.
अन्य उपयोग: sessions, rate limiting (`INCR` + `EXPIRE`), लीडरबोर्ड (sorted sets), queues (BullMQ), पब/उप, वितरित ताले।

### Syntax
~~~bash
SET user:42 '{"name":"V"}' EX 300     # value with 5-minute TTL
GET user:42
DEL user:42
INCR rate:login:1.2.3.4               # atomic counter
EXPIRE rate:login:1.2.3.4 60
ZADD leaderboard 1500 "vishesh"       # sorted set
~~~

### Examples
**1. अमान्यता के साथ कैश-अलग (आईओरेडिस)**
~~~typescript
const TTL = 300;
async function getProduct(id: string) {
  const key = `product:${id}`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);
  const product = await db.product.findUnique({ where: { id } });
  if (product) await redis.set(key, JSON.stringify(product), "EX", TTL + Math.floor(Math.random() * 30)); // jitter
  return product;
}
async function updateProduct(id: string, data: Partial<Product>) {
  const p = await db.product.update({ where: { id }, data });
  await redis.del(`product:${id}`);     // invalidate after successful write
  return p;
}
~~~

**2. फिक्स्ड-विंडो दर सीमक**
~~~typescript
async function rateLimit(key: string, limit: number, windowSec: number) {
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, windowSec);
  return count <= limit;     // false → respond 429 with Retry-After
}
if (!(await rateLimit(`login:${ip}`, 10, 900))) return res.status(429).set("Retry-After", "900").end();
~~~

**3. Sessions**
~~~typescript
await redis.set(`session:${sessionId}`, JSON.stringify({ userId }), "EX", 7 * 86400);
// logout = DEL session:<id> → instant revocation (an advantage over pure JWT)
~~~

### When to use
- महँगा या बार-बार पढ़ने वाला जो थोड़ा बासीपन सहन करता है; काउंटर; sessions; queues.

### Benefits
- भारी latency कमी और DB भार राहत।

### Common mistakes
- Caching बिना TTL के, caching साझा किए गए keys (डेटा leaks के तहत उपयोगकर्ता-विशिष्ट डेटा), महत्वपूर्ण डेटा के लिए Redis को source of truth मानते हुए, cache हॉट पर भगदड़ keys।

### Interview answer
"मैं ज्यादातर कैश-असाइड का उपयोग करता हूं: Redis से पढ़ें, चूकने पर database और store को TTL के साथ पढ़ें, और लिखने के बाद key को हटा दें। मैं भगदड़ से बचने के लिए TTL जिटर या लॉक जोड़ता हूं, और sessions, INCR-आधारित rate limiting, क्रमबद्ध-सेट लीडरबोर्ड और BullMQ के लिए Redis का भी उपयोग करता हूं। queues - लेकिन कभी भी महत्वपूर्ण डेटा की एकमात्र प्रति के रूप में नहीं।"

<!-- topic: prisma-orm -->
### How it works
प्रिज्मा = `schema.prisma` (मॉडल, संबंध) → **migrations** (SQL फ़ाइलें) → उत्पन्न, पूरी तरह से टाइप की गई **Prisma Client**।
- `prisma migrate dev` विकास में migration बनाता और लागू करता है; `prisma migrate deploy` production में लंबित migrations को लागू करता है (production के विरुद्ध कभी भी `db push` नहीं)।
- संबंध: `include` संबंधित रिकॉर्ड लोड करता है, `select` फ़ील्ड चुनता है (छोटा payloads)।
- Transactions: `$transaction([...])` (बैच) या इंटरैक्टिव `$transaction(async (tx) => …)`।
- कच्चा SQL जब जरूरत हो: `$queryRaw` (पैरामीटरयुक्त टैग टेम्पलेट - इंजेक्शन से सुरक्षित)।

### Syntax
~~~prisma
model User {
  id        String    @id @default(cuid())
  email     String    @unique
  bookings  Booking[]
}
model Booking {
  id      String   @id @default(cuid())
  userId  String
  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  roomId  String
  checkIn DateTime
  @@index([roomId, checkIn])
}
~~~

### Examples
**1. Querying चयन और शामिल के साथ**
~~~typescript
const bookings = await prisma.booking.findMany({
  where: { userId, checkIn: { gte: new Date() } },
  select: { id: true, checkIn: true, room: { select: { number: true } } },   // only what the UI needs
  orderBy: { checkIn: "asc" },
  take: 20,
});
~~~

**2. बुकिंग के लिए इंटरैक्टिव transaction**
~~~typescript
const booking = await prisma.$transaction(async (tx) => {
  const overlap = await tx.booking.findFirst({
    where: { roomId, status: { not: "cancelled" }, checkIn: { lt: checkOut }, checkOut: { gt: checkIn } },
  });
  if (overlap) throw new HttpError(409, "Room already booked");
  return tx.booking.create({ data: { userId, roomId, checkIn, checkOut } });
}, { isolationLevel: "Serializable" });   // or rely on a DB exclusion constraint
~~~

**3. सुरक्षित कच्चा SQL**
~~~typescript
const rows = await prisma.$queryRaw<{ day: Date; n: bigint }[]>`
  SELECT date_trunc('day', created_at) AS day, COUNT(*) AS n
  FROM "Booking" WHERE "roomId" = ${roomId} GROUP BY 1 ORDER BY 1`;   // ${} becomes a bound parameter
~~~

**4. Migration workflow**
~~~bash
npx prisma migrate dev --name add_booking_status   # dev: create + apply
git add prisma/migrations && git commit
npx prisma migrate deploy                          # CI/production
~~~

### When to use
- TypeScript backends पर PostgreSQL/MySQL जहां type safety और migrations मायने रखते हैं (यह ऐप Prisma का उपयोग करता है)।

### Benefits
- स्वत: पूर्ण, प्रकार-सुरक्षित क्वेरीज़; migration इतिहास में Git; पठनीय संबंध.

### Common mistakes
- `include` के बजाय एन+1 loops; पूरा लाया जा रहा है rows; संपादन पहले से ही लागू migrations; `$queryRawUnsafe` के साथ string संयोजन।

### Interview answer
"प्रिज्मा schema से एक टाइप किया हुआ client उत्पन्न करता है। मैं माइग्रेट देव के साथ schema विकसित करता हूं, commit SQL migrations और CI में माइग्रेट परिनियोजन चलाता हूं। मैं payloads को छोटा रखने के लिए चयन का उपयोग करता हूं, N+1 से बचने के लिए loops के बजाय शामिल करता हूं, पढ़ने-फिर-लिखने के तर्क के लिए इंटरैक्टिव transactions, और टैग-टेम्प्लेट क्वेरीरॉ जब I को SQL की आवश्यकता होती है जो Prisma नहीं कर सकता express।"

<!-- topic: solid-dry -->
### How it works
**SOLID**:
- **एस - सिंगल Responsibility**: a module has one reason to change.
- **ओ - खुला/Closed**: open for extension, closed for modification (add new behaviour via new classes/strategies).
- **एल - लिस्कोव Substitution**: subtypes must work wherever the base type is expected.
- **I – Interface Segregation**: many small interfaces rather than one fat one.
- **D – Dependency Inversion**: depend on abstractions; inject implementations.
**DRY** - *knowledge* को न दोहराएं (सिर्फ कोड नहीं)। **YAGNI** / **KISS** - वह न करें build जिसकी आपको आवश्यकता नहीं है। सामान्य **design patterns**: Strategy, Factory, Adapter, Decorator, Observer, Singleton (संयम से उपयोग करें)।

### Syntax
~~~typescript
interface PaymentMethod { pay(amountCents: number): Promise<{ ok: boolean; reference: string }> }   // abstraction
class CardPayment implements PaymentMethod { async pay(a: number) { /* PSP call */ return { ok: true, reference: "card_1" }; } }
class PayPalPayment implements PaymentMethod { async pay(a: number) { return { ok: true, reference: "pp_1" }; } }
~~~

### Examples
**1. रणनीति पैटर्न (Open/Closed)**
~~~typescript
const methods: Record<string, PaymentMethod> = { card: new CardPayment(), paypal: new PayPalPayment() };

class CheckoutService {
  constructor(private readonly methods: Record<string, PaymentMethod>) {}     // dependency inversion
  async checkout(method: string, amount: number) {
    const m = this.methods[method];
    if (!m) throw new Error(`Unsupported method ${method}`);
    return m.pay(amount);
  }
}
// Adding SEPA = new class + registry entry. CheckoutService stays unchanged.
~~~

**2. एडेप्टर पैटर्न - एक तृतीय-पक्ष लपेटें SDK**
~~~typescript
interface Mailer { send(to: string, subject: string, html: string): Promise<void> }
class SendgridMailer implements Mailer {
  constructor(private client: SendgridClient) {}
  async send(to: string, subject: string, html: string) { await this.client.mail.send({ to, subject, html, from: "noreply@x.de" }); }
}
class FakeMailer implements Mailer { sent: string[] = []; async send(to: string) { this.sent.push(to); } } // for tests
~~~

**3. डेकोरेटर - सेवा को बदले बिना caching जोड़ें**
~~~typescript
class CachedProductRepo implements ProductRepo {
  constructor(private inner: ProductRepo, private cache: Cache) {}
  async get(id: string) {
    return (await this.cache.get(id)) ?? this.cache.set(id, await this.inner.get(id));
  }
}
~~~

### When to use
- जब कोड अक्सर एक ही स्थान पर बदलता है, जब tests को नकली की आवश्यकता होती है, जब वेरिएंट जोड़ते हैं (भुगतान methods, अधिसूचना चैनल)।

### Benefits
- रखरखाव योग्य, परीक्षण योग्य कोड - German इंजीनियरिंग संस्कृति ("Clean Code") में अत्यधिक मूल्यवान है।

### Common mistakes
- समयपूर्व abstraction (interfaces एक कार्यान्वयन के साथ "just in case"); DRY-आईएनजी कोड जो केवल समान दिखता है; भगवान classes।

### Interview answer
"SOLID मुझे कोड को परिवर्तनशील बनाए रखने में मदद करता है: प्रति module एकल जिम्मेदारी, मौजूदा कोड को संपादित करने के बजाय नए कार्यान्वयन के माध्यम से विस्तार, प्रतिस्थापन योग्य उपप्रकार, छोटे interfaces और dependency उलटा ताकि सेवाएं abstractions पर निर्भर रहें I tests में नकली हो सकती हैं। उदाहरण के लिए, भुगतान methods रणनीतियों के रूप में और SDK के आसपास एक मेलर एडाप्टर। मैं इसे YAGNI के साथ संतुलित करता हूं - मैं जब तक वास्तविक दूसरा उपयोग न हो तब तक अमूर्त न करें।"

<!-- topic: clean-architecture -->
### How it works
**स्तरित / साफ़ / हेक्सागोनल (पोर्ट और एडेप्टर)** architecture separates:
- डोमेन - संस्थाएं और व्यावसायिक नियम (संख्या frameworks)।
- अनुप्रयोग - डोमेन को व्यवस्थित करने वाले मामलों का उपयोग करें (`CreateBooking`)।
- इन्फ्रास्ट्रक्चर - एडेप्टर: DB रिपॉजिटरी, HTTP नियंत्रक, queues, ईमेल।
Dependency नियम: निर्भरताएँ अंदर की ओर इंगित करती हैं; डोमेन को Express या Prisma. के बारे में कुछ नहीं पता है, repository पैटर्न interface के पीछे डेटा एक्सेस को छुपाता है; dependency इंजेक्शन (constructor इंजेक्शन या DI container जैसे त्सिरिंज/NestJS) में कार्यान्वयन से गुजरता है।

### Syntax
~~~typescript
// domain/booking.ts
export class Booking {
  constructor(readonly id: string, readonly roomId: string, readonly from: Date, readonly to: Date) {
    if (to <= from) throw new DomainError("End must be after start");
  }
  overlaps(other: Booking) { return this.roomId === other.roomId && this.from < other.to && other.from < this.to; }
}
// application/ports.ts
export interface BookingRepository {
  findOverlapping(roomId: string, from: Date, to: Date): Promise<Booking[]>;
  save(b: Booking): Promise<void>;
}
~~~

### Examples
**1. इंजेक्शन के साथ केस का प्रयोग करें repository**
~~~typescript
export class CreateBooking {
  constructor(private repo: BookingRepository, private ids: () => string, private events: EventBus) {}
  async execute(input: { roomId: string; from: Date; to: Date }) {
    const booking = new Booking(this.ids(), input.roomId, input.from, input.to);
    if ((await this.repo.findOverlapping(input.roomId, input.from, input.to)).length) throw new ConflictError();
    await this.repo.save(booking);
    await this.events.publish({ type: "booking.created", id: booking.id });
    return booking;
  }
}
~~~

**2. इंफ्रास्ट्रक्चर एडॉप्टर (Prisma)**
~~~typescript
export class PrismaBookingRepository implements BookingRepository {
  constructor(private db: PrismaClient) {}
  async findOverlapping(roomId: string, from: Date, to: Date) {
    const rows = await this.db.booking.findMany({ where: { roomId, from: { lt: to }, to: { gt: from } } });
    return rows.map((r) => new Booking(r.id, r.roomId, r.from, r.to));
  }
  async save(b: Booking) { await this.db.booking.create({ data: { id: b.id, roomId: b.roomId, from: b.from, to: b.to } }); }
}
~~~

**3. Unit test इन-मेमोरी नकली के साथ (नहीं database)**
~~~typescript
class InMemoryBookings implements BookingRepository {
  items: Booking[] = [];
  async findOverlapping(roomId: string, from: Date, to: Date) { return this.items.filter((b) => b.overlaps(new Booking("x", roomId, from, to))); }
  async save(b: Booking) { this.items.push(b); }
}
it("rejects overlapping bookings", async () => {
  const uc = new CreateBooking(new InMemoryBookings(), () => crypto.randomUUID(), { publish: async () => {} });
  await uc.execute({ roomId: "r1", from: new Date("2026-03-01"), to: new Date("2026-03-03") });
  await expect(uc.execute({ roomId: "r1", from: new Date("2026-03-02"), to: new Date("2026-03-04") })).rejects.toThrow(ConflictError);
});
~~~

### When to use
- जटिल डोमेन, लंबे समय तक चलने वाले उत्पाद, टीमें > 3 डेवलपर। एक छोटे CRUD ऐप के लिए एक साधारण स्तरित संरचना पर्याप्त है।

### Benefits
- मिलीसेकंड में परीक्षण योग्य व्यावसायिक तर्क, framework/DB टीमों के लिए अदला-बदली योग्य, स्पष्ट सीमाएँ।

### Common mistakes
- अति-परत तुच्छ CRUD; leaking ORM types डोमेन में; "anemic" सेवाओं में सभी तर्कों के साथ डोमेन।

### Interview answer
"मैं व्यावसायिक नियमों को एक फ्रेमवर्क-स्वतंत्र डोमेन और उपयोग-केस परत में रखता हूं, बुनियादी ढांचे एडाप्टर के साथ - प्रिज्मा रिपॉजिटरी, HTTP नियंत्रक - interfaces पर निर्भर करता है। निर्भरता को constructors के माध्यम से इंजेक्ट किया जाता है, इसलिए उपयोग के मामलों को इन-मेमोरी फेक के साथ यूनिट-परीक्षण किया जाता है। सरल CRUD के लिए मैं इसे हल्का रखता हूं, क्योंकि अतिरिक्त परतों की लागत होती है।"

<!-- topic: monolith-microservices -->
### How it works
- मोनोलिथ - एक तैनाती योग्य इकाई। विकसित करने में सरल, test और तैनात करना; प्रतियाँ चलाकर तराजू; उलझे हुए कोड का जोखिम.
- मॉड्यूलर मोनोलिथ - एक तैनाती योग्य, लेकिन सख्त आंतरिक modules (सीमाबद्ध contexts) स्पष्ट सार्वजनिक APIs और कोई क्रॉस-मॉड्यूल database पहुंच के साथ। अक्सर सर्वोत्तम आरंभिक बिंदु.
- माइक्रोसर्विसेज - स्वतंत्र रूप से तैनात करने योग्य सेवाएं, प्रत्येक के पास अपना डेटा (database प्रति सेवा) है, जो HTTP/जीआरपीसी या events के माध्यम से संचार करता है। नेटवर्क विफलताओं, वितरित डेटा, अवलोकन और DevOps जटिलता की कीमत पर टीम की स्वायत्तता और स्वतंत्र स्केलिंग को सक्षम बनाता है।
- **API gateway** - एकल प्रवेश बिंदु: रूटिंग, authentication, rate limiting, request एकत्रीकरण, TLS समाप्ति।

### Syntax
~~~text
Modular monolith                       Microservices
src/modules/                           services/
├─ booking/ (public: bookingApi.ts)    ├─ booking-service   (own Postgres)
├─ billing/ (public: billingApi.ts)    ├─ billing-service   (own Postgres)
└─ notifications/                      ├─ notification-service (queue consumer)
one DB, schemas per module             api-gateway → routes /bookings, /billing
~~~

### Examples
**1. एक मोनोलिथ में module सीमाओं को लागू करना**
~~~typescript
// modules/billing/index.ts – the ONLY file other modules may import
export { createInvoice, getInvoice } from "./service";
// eslint rule (no-restricted-imports): forbid "modules/billing/internal/*" from other modules
~~~

**2. गेटवे रूटिंग (Nginx)**
~~~nginx
location /api/bookings/ { proxy_pass http://booking-service:3000/; }
location /api/billing/  { proxy_pass http://billing-service:3000/; }
limit_req_zone $binary_remote_addr zone=api:10m rate=20r/s;
~~~

**3. Decision checklist**
~~~text
Stay monolith/modular monolith if: small team, unclear domain boundaries, early product.
Consider microservices when: multiple teams block each other, parts need very different scaling
or tech, independent release cadence is required, and you have CI/CD + observability maturity.
~~~

### When to use
- एक (मॉड्यूलर) मोनोलिथ से प्रारंभ करें; जब कोई ठोस कारण हो तो स्थिर सीमा के साथ सेवाएँ निकालें contexts।

### Benefits
- मोनोलिथ: गति और सरलता। माइक्रोसर्विसेज: स्वायत्तता, पृथक विफलताएं, स्वतंत्र स्केलिंग।

### Common mistakes
- "Distributed monolith" (एक database साझा करने वाली या लंबी श्रृंखलाओं में एक दूसरे को समकालिक रूप से कॉल करने वाली सेवाएं); बहुत जल्दी बँटना; कोई पता नहीं.

### Interview answer
"मैं आम तौर पर एक मॉड्यूलर मोनोलिथ से शुरू करता हूं - एक deployment लेकिन सख्त module सीमाएं - क्योंकि वितरित-सिस्टम जटिलता के लिए माइक्रोसर्विसेज व्यापार कोड जटिलता: नेटवर्क विफलताएं, अंततः स्थिरता और भारी ऑप्स। मैं स्थिर सीमा के साथ सेवाएं निकालता हूं contexts जब टीमों या स्केलिंग को इसे उचित ठहराने की आवश्यकता होती है, प्रत्येक के पास अपना डेटा होता है, रूटिंग, ऑथ और rate limiting के लिए एक API गेटवे के पीछे।''

<!-- topic: event-driven-saga -->
### How it works
- इवेंट-संचालित वास्तुकला - सेवाएँ ब्रोकर को **events** ("BookingCreated") प्रकाशित करती हैं; अन्य लोग सदस्यता लेते हैं. उत्पादकों और उपभोक्ताओं को अलग करता है।
- वितरित transactions: 2-चरण commit (2पीसी) सभी सेवाओं में संसाधनों को लॉक करता है - धीमा और नाजुक। Saga पैटर्न को प्राथमिकता दें: स्थानीय transactions का एक क्रम, प्रत्येक एक event प्रकाशित करता है; विफलता पर, क्षतिपूर्ति करते हुए transactions पिछले चरणों को पूर्ववत करें।
  - कोरियोग्राफी - एक-दूसरे की सेवाएँ react events (विघटित, अनुसरण करना कठिन)।
  - ऑर्केस्ट्रेशन - एक समन्वयक प्रत्येक सेवा को बताता है कि क्या करना है (तर्क करना आसान है)।
- आउटबॉक्स पैटर्न - व्यवसाय परिवर्तन और event को एक ही DB transaction (आउटबॉक्स table) में लिखें; एक रिले इसे बाद में प्रकाशित करता है → कोई "सहेजा नहीं गया लेकिन event खो गया" दोहरी-लेखन समस्या।
- इडेम्पोटेंसी - ब्रोकर कम से कम एक बार डिलीवरी करते हैं → उपभोक्ताओं को डुप्लिकेट (store processed event आईडी, इडेम्पोटेंसी keys) को नजरअंदाज करना चाहिए।

### Syntax
~~~text
Booking saga (orchestrated)
1. Reserve room (BookingService)        ← compensate: release room
2. Charge payment (PaymentService)      ← compensate: refund
3. Confirm booking + send email
If step 2 fails → run compensation of step 1.
~~~

### Examples
**1. आउटबॉक्स एक में लिखें transaction**
~~~typescript
await prisma.$transaction([
  prisma.booking.create({ data: booking }),
  prisma.outbox.create({ data: { type: "booking.created", payload: { id: booking.id, roomId: booking.roomId } } }),
]);
// relay (cron/worker): SELECT * FROM outbox WHERE published_at IS NULL → publish → set published_at
~~~

**2. Idempotent consumer**
~~~typescript
async function onPaymentSucceeded(event: { id: string; bookingId: string }) {
  const firstTime = await prisma.processedEvent.createMany({ data: [{ id: event.id }], skipDuplicates: true });
  if (firstTime.count === 0) return;                       // duplicate delivery → ignore
  await prisma.booking.update({ where: { id: event.bookingId }, data: { status: "confirmed" } });
}
~~~

**3. Sequence diagram**
~~~mermaid
sequenceDiagram
  participant O as Orchestrator
  participant B as Booking
  participant P as Payment
  O->>B: reserve(room)
  B-->>O: reserved
  O->>P: charge(amount, idempotencyKey)
  P-->>O: failed
  O->>B: release(room)  %% compensation
~~~

### When to use
- अनेक सेवाओं या बाह्य प्रणालियों (बुकिंग + भुगतान + अधिसूचना) तक फैले वर्कफ़्लो।

### Benefits
- वितरित ताले के बिना लचीलापन और ढीला युग्मन।

### Common mistakes
- event को DB transaction (खोए हुए या प्रेत events) के बाहर प्रकाशित करना, गैर-निष्क्रिय उपभोक्ता, मुआवजे जो पुनः प्रयास के बिना स्वयं विफल हो सकते हैं।

### Interview answer
"सभी सेवाओं में I दो-चरण से बचें commit और सागा का उपयोग करें: स्थानीय transactions क्षतिपूर्ति कार्यों के साथ, प्रवाह जटिल होने पर व्यवस्थित किया जाता है। आउटबॉक्स पैटर्न state परिवर्तन और event को एक transaction में लिखता है, इसलिए कुछ भी नहीं खोता है, और चूंकि डिलीवरी कम से कम एक बार होती है, प्रत्येक उपभोक्ता निष्क्रिय है - यह processed event आईडी रिकॉर्ड करता है या निष्क्रियता का उपयोग करता है keys।"
