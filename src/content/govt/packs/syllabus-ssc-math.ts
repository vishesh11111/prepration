/** Advanced maths for SSC CGL / RRB NTPC: algebra, geometry, trigonometry. */
import type { Pack } from "./types";

export const SYL_SSC_MATH: Pack = {
  topics: [
    { id: "quant-adv", subject: "quant", name: "Advanced maths (SSC/Railway): algebra, geometry, trigonometry", notes: [
      "Algebra identities: (a + b)² = a² + 2ab + b², (a − b)² = a² − 2ab + b², a² − b² = (a + b)(a − b), (a + b)³ = a³ + b³ + 3ab(a + b), a³ + b³ = (a + b)(a² − ab + b²), a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca); if a + b + c = 0 then a³ + b³ + c³ = 3abc.",
      "If x + 1/x = k then x² + 1/x² = k² − 2 and x³ + 1/x³ = k³ − 3k. Put simple values (x = 1, a = b = c) to check options quickly.",
      "Triangles: angle sum 180°; exterior angle = sum of the two opposite interior angles; Pythagoras a² + b² = c²; triples (3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25); centroid divides each median 2 : 1; area of an equilateral triangle = (√3/4)a².",
      "Circles: angle at the centre = 2 × angle at the circumference; angle in a semicircle = 90°; opposite angles of a cyclic quadrilateral add to 180°; tangent ⟂ radius; two tangents from an external point are equal; chord length = 2√(r² − d²).",
      "Trigonometry: sin²θ + cos²θ = 1, 1 + tan²θ = sec²θ, 1 + cot²θ = cosec²θ; values at 0°, 30°, 45°, 60°, 90° — sin: 0, 1/2, 1/√2, √3/2, 1; sin(90° − θ) = cos θ; if A + B = 90° then tan A · tan B = 1.",
      "Heights and distances: tan θ = height / base; angle of elevation from the ground looking up, angle of depression from the top looking down (equal by alternate angles). Coordinate geometry: distance √((x₂ − x₁)² + (y₂ − y₁)²), slope (y₂ − y₁)/(x₂ − x₁).",
    ] },
  ],
  steps: {
    "quant-adv": [
      "Algebra: identities, x + 1/x type questions, a + b + c = 0 tricks",
      "Geometry: triangles, centres, similarity and circles",
      "Trigonometry: ratios, standard values, identities, heights and distances",
    ],
  },
  book: {
    "quant-adv": {
      intro: "SSC CGL and RRB NTPC ask 8–12 questions of 'advanced maths' — algebra, geometry and trigonometry — which bank exams do not. They look hard but follow a small set of identities and theorems; with value-putting tricks most are solved in under a minute.",
      uses: ["SSC CGL Tier 1 and Tier 2 Mathematical Abilities", "RRB NTPC Mathematics", "Any state-level clerk/officer exam with a maths section"],
      sections: [
        { explain: "Learn these identities by heart:\n• (a + b)² = a² + 2ab + b² and (a − b)² = a² − 2ab + b²\n• a² − b² = (a + b)(a − b)\n• (a + b)³ = a³ + b³ + 3ab(a + b); (a − b)³ = a³ − b³ − 3ab(a − b)\n• a³ + b³ = (a + b)(a² − ab + b²); a³ − b³ = (a − b)(a² + ab + b²)\n• a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca) → if a + b + c = 0, a³ + b³ + c³ = 3abc\n• (a + b + c)² = a² + b² + c² + 2(ab + bc + ca)\n\n'x + 1/x' family: if x + 1/x = k then x² + 1/x² = k² − 2, x³ + 1/x³ = k³ − 3k, and x⁴ + 1/x⁴ = (k² − 2)² − 2. If x − 1/x = k then x² + 1/x² = k² + 2. Special case: x + 1/x = 2 means x = 1, so every power sum equals 2.\n\nValue-putting trick: when an expression must hold for all values, put easy numbers (a = 1, b = 0, or a = b = c) into the question and the options — the matching option is the answer.", example: "If x + 1/x = 5, find x³ + 1/x³. → k³ − 3k = 125 − 15 = 110.", use: "3–5 algebra questions in every SSC CGL shift." },
        { explain: "Triangles:\n• Angle sum 180°; exterior angle = sum of the two remote interior angles.\n• Pythagoras: a² + b² = c² (right angle opposite c). Triples: 3-4-5, 5-12-13, 8-15-17, 7-24-25, 20-21-29 and their multiples.\n• Similar triangles: corresponding sides are proportional; ratio of areas = (ratio of sides)².\n• Centres: centroid (medians meet; divides each median 2 : 1), incentre (angle bisectors; ∠BIC = 90° + A/2), circumcentre (perpendicular bisectors; ∠BOC = 2A), orthocentre (altitudes; ∠BHC = 180° − A).\n• Equilateral triangle of side a: height (√3/2)a, area (√3/4)a², inradius a/(2√3), circumradius a/√3.\n• Mid-point theorem: the segment joining mid-points of two sides is parallel to the third side and half of it.\n\nCircles:\n• Angle at the centre is twice the angle at the circumference on the same arc; angles in the same segment are equal; angle in a semicircle = 90°.\n• Cyclic quadrilateral: opposite angles sum to 180°.\n• Tangent is perpendicular to the radius at the point of contact; two tangents from an external point are equal in length.\n• Chord at distance d from the centre: length 2√(r² − d²). Intersecting chords: AP × PB = CP × PD; tangent–secant: PT² = PA × PB.\n\nPolygons: sum of interior angles (n − 2) × 180°; each exterior angle of a regular polygon = 360°/n.", example: "In a triangle with ∠A = 70°, find ∠BIC (I = incentre). → 90° + 70°/2 = 125°.", use: "Geometry gives 3–5 questions in SSC CGL and 2–3 in RRB NTPC." },
        { explain: "Ratios in a right triangle: sin = opposite/hypotenuse, cos = adjacent/hypotenuse, tan = opposite/adjacent; cosec, sec, cot are their reciprocals.\n\nStandard values:\n• sin 0°, 30°, 45°, 60°, 90° = 0, 1/2, 1/√2, √3/2, 1\n• cos is the same list reversed: 1, √3/2, 1/√2, 1/2, 0\n• tan = 0, 1/√3, 1, √3, not defined\n\nIdentities: sin²θ + cos²θ = 1; sec²θ − tan²θ = 1; cosec²θ − cot²θ = 1. So if secθ + tanθ = p, then secθ − tanθ = 1/p.\nComplementary angles: sin(90° − θ) = cosθ, tan(90° − θ) = cotθ; so tan 1° · tan 2° · … · tan 89° = 1, and if A + B = 90° then sin²A + sin²B = 1.\nMaximum and minimum: a sinθ + b cosθ lies between −√(a² + b²) and +√(a² + b²).\n\nHeights and distances: draw the right triangle and use tan θ = height/base. Angle of elevation (looking up) and angle of depression (looking down) are equal for the same two points. Remember tan 30° = 1/√3, tan 45° = 1, tan 60° = √3 — e.g. at 45° height = distance.\n\nCoordinate geometry basics: distance between two points √((x₂ − x₁)² + (y₂ − y₁)²); mid-point ((x₁ + x₂)/2, (y₁ + y₂)/2); slope m = (y₂ − y₁)/(x₂ − x₁); parallel lines have equal slopes, perpendicular lines m₁m₂ = −1.", example: "A tower casts a shadow equal to its height. Find the sun's elevation. → tan θ = h/h = 1 → θ = 45°.", use: "Trigonometry gives 3–4 questions in SSC CGL; heights and distances appear in Railway papers too." },
      ],
    },
  },
  easy: {
    "quant-adv": [
      { simple: "Algebra questions in SSC are not about solving long equations — they test a few identities. Learn the squares and cubes identities and the 'x + 1/x' family, and when in doubt put simple numbers into the question and the options.", remember: "x + 1/x = k → x² + 1/x² = k² − 2, x³ + 1/x³ = k³ − 3k. a + b + c = 0 → a³ + b³ + c³ = 3abc.", solved: { problem: "If a + b = 7 and ab = 10, find a² + b².", steps: ["(a + b)² = a² + b² + 2ab.", "49 = a² + b² + 20."], answer: "a² + b² = 29." } },
      { simple: "Geometry is a set of picture rules. In a triangle the three angles make 180°, and the centroid cuts each median in 2 : 1. In a circle the centre sees an arc at double the angle the edge sees it, and the angle in a semicircle is always 90°.", remember: "Triples 3-4-5, 5-12-13, 8-15-17. Centroid 2 : 1. ∠BIC = 90° + A/2, ∠BOC = 2A. Cyclic quad opposite angles = 180°. Equilateral area (√3/4)a².", solved: { problem: "Find the area of an equilateral triangle of side 6 cm.", steps: ["Area = (√3/4)a².", "(√3/4) × 36 = 9√3."], answer: "9√3 cm² (about 15.6 cm²)." } },
      { simple: "Trigonometry is about the sides of a right triangle. Learn the table for 0°, 30°, 45°, 60°, 90° and three identities. For heights and distances, draw the triangle — the height over the base is the tan of the angle.", remember: "sin: 0, 1/2, 1/√2, √3/2, 1 (cos reversed). sin² + cos² = 1, sec² − tan² = 1. sec + tan = p → sec − tan = 1/p. 45° → height = distance.", solved: { problem: "From a point 30 m from the foot of a tower, the angle of elevation of its top is 60°. Find the height.", steps: ["tan 60° = height / 30.", "Height = 30 × √3."], answer: "30√3 m (about 52 m)." } },
    ],
  },
  questions: [
    ["quant-adv", "If x + 1/x = 4, then x² + 1/x² = ?", ["14", "16", "18", "12"], 0, "k² − 2 = 16 − 2 = 14.", "num"],
    ["quant-adv", "If a + b + c = 0, then a³ + b³ + c³ equals:", ["0", "abc", "3abc", "a + b + c"], 2, "From a³ + b³ + c³ − 3abc = (a + b + c)(…)."],
    ["quant-adv", "If a − b = 3 and ab = 10, then a² + b² = ?", ["19", "29", "39", "49"], 1, "(a − b)² + 2ab = 9 + 20 = 29.", "num"],
    ["quant-adv", "The centroid divides each median in the ratio:", ["1 : 1", "2 : 1", "3 : 1", "1 : 2 from the vertex"], 1, "2 : 1 measured from the vertex."],
    ["quant-adv", "In triangle ABC, ∠A = 80°. If O is the circumcentre, ∠BOC = ?", ["100°", "130°", "160°", "40°"], 2, "∠BOC = 2∠A = 160°.", "num"],
    ["quant-adv", "Opposite angles of a cyclic quadrilateral are:", ["Equal", "Supplementary", "Complementary", "Always 90°"], 1, "They add up to 180°."],
    ["quant-adv", "The value of sin 30° + cos 60° is:", ["1/2", "1", "√3", "√3/2"], 1, "1/2 + 1/2 = 1.", "num"],
    ["quant-adv", "If sec θ + tan θ = 4, then sec θ − tan θ = ?", ["4", "1/4", "−4", "2"], 1, "Because sec²θ − tan²θ = 1.", "num"],
    ["quant-adv", "A ladder makes 60° with the ground and its foot is 5 m from the wall. Its length is:", ["5 m", "10 m", "5√3 m", "10√3 m"], 1, "cos 60° = 5/L → L = 10 m.", "num"],
    ["quant-adv", "Each exterior angle of a regular hexagon is:", ["45°", "60°", "72°", "120°"], 1, "360°/6 = 60°.", "num"],
  ],
};
