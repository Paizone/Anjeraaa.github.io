// Quiz and flashcards. type "mc" = multiple choice (predict the output).
// type "flip" = flashcard (think of the answer, flip, then say if you knew it).
// You can add more cards in the app: Bookshelf > Study > Add cards.

export const CARDS = [
  { id: "m1", type: "mc", q: "What does this print?", code: 'print(2 + 3 * 4)', options: ["20", "14", "24", "9"], answer: "14", why: "Multiplication happens before addition: 3 * 4 = 12, then 2 + 12 = 14." },
  { id: "m2", type: "mc", q: "What does this print?", code: 'name = "Ana"\nprint(f"Hi {name}")', options: ["Hi {name}", "Hi name", "Hi Ana", "name"], answer: "Hi Ana", why: "The f in front of the quotes lets {name} be replaced by the value of name." },
  { id: "m3", type: "mc", q: "What does this print?", code: 'print(len("python"))', options: ["5", "6", "7", "python"], answer: "6", why: "len() counts the characters: p-y-t-h-o-n is 6." },
  { id: "m4", type: "mc", q: "What does this print?", code: 'x = 5\nx += 2\nprint(x)', options: ["5", "2", "7", "52"], answer: "7", why: "x += 2 means x = x + 2, so 5 becomes 7." },
  { id: "m5", type: "mc", q: "What does this print?", code: 'print(10 // 3)', options: ["3", "3.33", "4", "1"], answer: "3", why: "// divides and drops the decimals: 10 divided by 3 is 3 (with 1 left over)." },
  { id: "m6", type: "mc", q: "What does this print?", code: 'print(10 % 3)', options: ["0", "1", "3", "3.33"], answer: "1", why: "% gives the remainder. 10 = 3 + 3 + 3 + 1, so the remainder is 1." },
  { id: "m7", type: "mc", q: "What does this print (all on one line here)?", code: 'for i in range(3):\n    print(i)', options: ["1 2 3", "0 1 2", "0 1 2 3", "1 2"], answer: "0 1 2", why: "range(3) starts at 0 and stops BEFORE 3." },
  { id: "m8", type: "mc", q: "What does this print?", code: 'nums = [1, 2, 3]\nnums.append(4)\nprint(nums)', options: ["[1, 2, 3]", "[1, 2, 3, 4]", "[4, 1, 2, 3]", "4"], answer: "[1, 2, 3, 4]", why: "append adds the new item at the END of the list." },
  { id: "m9", type: "mc", q: "What does this print?", code: 'print("ab" * 3)', options: ["ab3", "ababab", "aaabbb", "error"], answer: "ababab", why: "Multiplying text repeats it." },
  { id: "m10", type: "mc", q: "What does this print?", code: 'd = {"a": 1}\nd["b"] = 2\nprint(len(d))', options: ["1", "2", "3", "error"], answer: "2", why: "The dictionary now has two keys: a and b." },
  { id: "m11", type: "mc", q: "What does this print?", code: 'print(type(3.0))', options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "3.0"], answer: "<class 'float'>", why: "A number with a decimal point is a float, even if it ends in .0." },
  { id: "m12", type: "mc", q: "What does this print?", code: 'print("Hello"[1])', options: ["H", "e", "l", "Hello"], answer: "e", why: "Counting starts at 0, so index 1 is the second letter." },
  { id: "m13", type: "mc", q: "What does this print?", code: 'print([1, 2, 3][-1])', options: ["1", "2", "3", "error"], answer: "3", why: "Index -1 means the last item." },
  { id: "m14", type: "mc", q: "What does this print?", code: 'x = 7\nprint("big" if x > 5 else "small")', options: ["big", "small", "7", "True"], answer: "big", why: "7 is greater than 5, so the first choice is used." },
  { id: "m15", type: "mc", q: "What does this print?", code: 'def f(n):\n    return n + 1\n\nprint(f(f(1)))', options: ["2", "3", "4", "f(f(1))"], answer: "3", why: "f(1) is 2, and f(2) is 3." },
  { id: "m16", type: "mc", q: "What does this print?", code: 'print(bool(""))', options: ["True", "False", "None", "error"], answer: "False", why: "An empty string counts as False. Text with anything in it counts as True." },
  { id: "m17", type: "mc", q: "What does this print?", code: 'print("a,b,c".split(","))', options: ["['a', 'b', 'c']", "a b c", "['a,b,c']", "abc"], answer: "['a', 'b', 'c']", why: "split cuts the text at every comma and gives a list." },
  { id: "m18", type: "mc", q: "What does this print?", code: 'print(sorted([3, 1, 2]))', options: ["[3, 1, 2]", "[1, 2, 3]", "[3, 2, 1]", "None"], answer: "[1, 2, 3]", why: "sorted gives a new list in order, smallest first." },

  { id: "f1", type: "flip", q: "What is a variable?", a: "A name that points to a value, like age = 20." },
  { id: "f2", type: "flip", q: "What is the difference between = and ==?", a: "= stores a value in a name. == asks if two things are equal (True or False)." },
  { id: "f3", type: "flip", q: "What does indentation do in Python?", a: "It shows which lines belong inside a block, like inside an if, a for or a def." },
  { id: "f4", type: "flip", q: "What is the difference between print and return?", a: "print shows something on the screen. return hands a value back to the code that called the function." },
  { id: "f5", type: "flip", q: "What numbers does range(5) give?", a: "0, 1, 2, 3, 4. It stops BEFORE 5." },
  { id: "f6", type: "flip", q: "List or dictionary: which finds items by position and which by key?", a: "A list finds items by position (0, 1, 2...). A dictionary finds items by a key name." },
  { id: "f7", type: "flip", q: "What does a for loop do?", a: "It repeats code once for each item in something, like a list or a range." },
  { id: "f8", type: "flip", q: "When do you use while, and what is the danger?", a: "Use it to repeat until a condition becomes False. If nothing changes inside, it never stops (an endless loop)." },
  { id: "f9", type: "flip", q: "What is a function and how do you make one?", a: "A reusable, named block of code. Start with def name(inputs): then indent the code. Call it with name()." },
  { id: "f10", type: "flip", q: "What does a NameError mean?", a: "Python does not know that name. There is a typo, or you used it before creating it." },
];
