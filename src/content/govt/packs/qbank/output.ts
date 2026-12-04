import type { Pack } from "../types";

/** Code-output questions (C, C++, Java, Python) — traced by hand. */
export const QB_OUTPUT: Pack = {
  questions: [
    ["prog-c", "What is printed?\nint a = 5, b = 2;\nprintf(\"%d %d %.1f\", a / b, a % b, (float)a / b);", ["2 1 2.5", "2.5 1 2.5", "2 1 2.0", "3 1 2.5"], 0, "Integer division 5/2 = 2, remainder 1, cast gives 2.5.", "output"],
    ["prog-c", "What is printed?\nint i = 1;\nswitch (i) { case 1: printf(\"A\"); case 2: printf(\"B\"); break; case 3: printf(\"C\"); }", ["A", "AB", "ABC", "B"], 1, "No break after case 1, so it falls through to case 2, then breaks.", "output"],
    ["prog-c", "What is printed?\nint x = 0;\nif (x = 5) printf(\"yes\"); else printf(\"no\");", ["no", "yes", "Compile error", "5"], 1, "x = 5 is an assignment whose value 5 is non-zero (true).", "output"],
    ["prog-c", "What is printed?\nint n = 10, s = 0;\nwhile (n > 0) { s += n % 10; n /= 10; }\nprintf(\"%d\", s);", ["1", "10", "0", "11"], 0, "Digits of 10 are 1 and 0: sum = 1.", "output"],
    ["prog-c", "What is printed?\nint arr[5] = {1, 2};\nprintf(\"%d\", arr[3]);", ["Garbage value", "0", "2", "Compile error"], 1, "Partially initialised arrays fill the remaining elements with 0.", "output"],
    ["prog-c", "What is printed?\nchar *p = \"BANK\";\nprintf(\"%c%c\", *p, *(p + 3));", ["BK", "BA", "KB", "AN"], 0, "*p = 'B', *(p + 3) = 'K'.", "output"],
    ["prog-oop", "What is printed (Java)?\nString a = \"IT\";\nString b = a + 1 + 2;\nSystem.out.println(b);", ["IT3", "IT12", "3IT", "Compile error"], 1, "Left to right: \"IT\" + 1 = \"IT1\", then + 2 = \"IT12\".", "output"],
    ["prog-oop", "What is printed (Java)?\nint x = 7;\nSystem.out.println(x++ + ++x);", ["14", "15", "16", "17"], 2, "x++ gives 7 (x becomes 8), ++x makes x 9 and gives 9: 7 + 9 = 16. Java evaluates left to right, so this is well defined.", "output"],
    ["prog-oop", "What is printed (Java)?\nclass A { void show() { System.out.print(\"A\"); } }\nclass B extends A { void show() { System.out.print(\"B\"); } }\nA obj = new B(); obj.show();", ["A", "B", "AB", "Compile error"], 1, "Dynamic method dispatch calls the overriding method of the actual object (B).", "output"],
    ["prog-oop", "What is printed (C++)?\nint x = 10;\nint &r = x;\nr = 20;\ncout << x;", ["10", "20", "Garbage", "Compile error"], 1, "r is a reference (alias) to x, so assigning r changes x.", "output"],
    ["prog-oop", "What is printed (Java)?\ntry { int a = 5 / 0; System.out.print(\"A\"); }\ncatch (ArithmeticException e) { System.out.print(\"B\"); }\nfinally { System.out.print(\"C\"); }", ["AC", "BC", "ABC", "B"], 1, "Division by zero throws ArithmeticException → catch prints B → finally prints C.", "output"],
    ["prog-python", "What is printed?\nx = [1, 2, 3]\ny = x\ny.append(4)\nprint(len(x))", ["3", "4", "Error", "1"], 1, "y refers to the same list object, so x also has 4 items.", "output"],
    ["prog-python", "What is printed?\nprint(3 * 'ab', 2 ** 3 ** 2)", ["ababab 64", "ababab 512", "ab3 64", "6 512"], 1, "String repetition gives 'ababab'; ** is right-associative: 2 ** 9 = 512.", "output"],
    ["prog-python", "What is printed?\nd = {'a': 1, 'b': 2}\nd['a'] = 5\nprint(sum(d.values()))", ["3", "6", "7", "8"], 2, "Values become 5 and 2: sum = 7.", "output"],
    ["prog-python", "What is printed?\nprint(list(range(10, 0, -3)))", ["[10, 7, 4, 1]", "[10, 7, 4]", "[9, 6, 3]", "[10, 7, 4, 1, -2]"], 0, "Start 10, step −3, stop before 0: 10, 7, 4, 1.", "output"],
    ["prog-python", "What is printed?\ndef f(n):\n    return 1 if n == 0 else n + f(n - 1)\nprint(f(4))", ["4", "10", "11", "24"], 2, "4 + 3 + 2 + 1 + 1 (base case returns 1) = 11.", "output"],
    ["prog-python", "What is printed?\ns = 'banking'\nprint(s.upper()[2:5], s.count('n'))", ["NKI 2", "nki 2", "NKI 1", "ANK 2"], 0, "'BANKING'[2:5] = 'NKI'; 'banking' has two 'n'.", "output"],
    ["ds-linear", "What is printed?\nint st[10], top = -1;\nst[++top] = 4; st[++top] = 7; st[++top] = 9;\ntop--;\nprintf(\"%d\", st[top]);", ["4", "7", "9", "Garbage"], 1, "After three pushes top = 2; top-- makes it 1, so st[1] = 7.", "output"],
    ["dbms-sql", "What does this query return?\nSELECT COUNT(DISTINCT city) FROM customer;\n(cities: Delhi, Pune, Delhi, NULL, Pune, Agra)", ["6", "4", "3", "5"], 2, "Distinct non-NULL cities: Delhi, Pune, Agra = 3 (NULL is ignored).", "output"],
    ["dbms-sql", "Table marks(name, score) has scores 40, 70, 90, 70. What does this return?\nSELECT AVG(score) FROM marks WHERE score > 50;", ["67.5", "76.67", "70", "90"], 1, "Rows 70, 90, 70 → 230 / 3 ≈ 76.67.", "output"],
  ],
};
