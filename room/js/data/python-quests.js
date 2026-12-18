// Python quests for The Room.
// Each challenge teaches one small idea, then asks you to WRITE code yourself.
//
// How a challenge is checked:
//   1. Your code runs.
//   2. Then the "check" code runs in the same place. It can use:
//        __output__  = everything your code printed
//        __source__  = your code as text
//      If a line starting with "assert" is False, the message after the comma is shown.
//
// To add your own challenge, copy one below and change it.

const R = String.raw;

export const QUESTS = [
  {
    id: "q1",
    icon: "👋",
    title: "Say hello",
    blurb: "print(), variables and f-strings",
    challenges: [
      {
        id: "q1c1",
        title: "Your first print",
        kind: "write",
        learn: "print() shows text on the screen. Text goes inside quotes.",
        example: R`print("Hello, Python!")`,
        goal: "Make Python print exactly: Hello, world!",
        starter: R`# Write your code below this line
`,
        hints: [
          "Use the print() command.",
          "Put the text inside quotes: print(\"...\")",
          "Copy the words exactly, including the comma and the exclamation mark.",
        ],
        solution: R`print("Hello, world!")`,
        check: R`
assert __output__.strip() == "Hello, world!", f"Python printed {__output__.strip()!r} but we wanted 'Hello, world!'"
`,
      },
      {
        id: "q1c2",
        title: "Make variables",
        kind: "write",
        learn: "A variable is a name that holds a value. You write name = value. Text goes in quotes. Whole numbers do not.",
        example: R`snack = "mochi"
count = 3
print(snack, count)`,
        goal: "Make a variable called pet_name that holds text (a name), and a variable called pet_age that holds a whole number.",
        starter: R`# Make pet_name and pet_age below
`,
        hints: [
          "Write each one on its own line, like snack = \"mochi\".",
          "pet_name needs quotes because it is text. pet_age does not, because it is a number.",
          "pet_name = \"Mochi\" and then pet_age = 3 (use any name and age you like).",
        ],
        solution: R`pet_name = "Mochi"
pet_age = 3`,
        check: R`
assert "pet_name" in globals(), "I can't find a variable called pet_name. Check the spelling."
assert isinstance(pet_name, str) and pet_name.strip() != "", "pet_name should be text in quotes, like 'Mochi'."
assert "pet_age" in globals(), "I can't find a variable called pet_age. Check the spelling."
assert isinstance(pet_age, int) and not isinstance(pet_age, bool) and pet_age >= 0, "pet_age should be a whole number like 3 (no quotes)."
`,
      },
      {
        id: "q1c3",
        title: "Say hi with an f-string",
        kind: "write",
        learn: "An f-string puts a variable inside text. Put the letter f before the quotes and wrap the variable in curly brackets { }.",
        example: R`name = "Rin"
print(f"Hello, {name}!")`,
        goal: "The starter gives you name = \"Mika\". Print exactly this sentence, using the variable: Hi, Mika! Welcome back.",
        starter: R`name = "Mika"
# Print the sentence below using an f-string
`,
        hints: [
          "Start with print(f\"...\").",
          "Inside the quotes, write the sentence, but put {name} where the name goes.",
          "print(f\"Hi, {name}! Welcome back.\")",
        ],
        solution: R`name = "Mika"
print(f"Hi, {name}! Welcome back.")`,
        check: R`
assert __output__.strip() == "Hi, Mika! Welcome back.", f"Python printed {__output__.strip()!r}. We wanted 'Hi, Mika! Welcome back.'"
assert 'f"' in __source__ or "f'" in __source__, "Try using an f-string (put an f before the quotes)."
`,
      },
    ],
  },

  {
    id: "q2",
    icon: "🔢",
    title: "Numbers and decisions",
    blurb: "math, if / elif / else, your first functions",
    challenges: [
      {
        id: "q2c1",
        title: "Snack math",
        kind: "write",
        learn: "Python does math with + - * and /. Two special ones: // divides and drops the decimals, and % gives the remainder.",
        example: R`print(7 + 3 * 2)
print(7 // 2)
print(7 % 2)`,
        goal: "price is 3 and count is 4. Make a variable called total that holds price times count, then print it.",
        starter: R`price = 3
count = 4
# make total, then print it
`,
        hints: [
          "Multiply with the * sign.",
          "total = price * count",
          "After that, add a new line: print(total)",
        ],
        solution: R`price = 3
count = 4
total = price * count
print(total)`,
        check: R`
assert "total" in globals() and total == 12, "total should be 12 (price times count)."
assert __output__.strip() == "12", "Print total, so that 12 shows on the screen."
`,
      },
      {
        id: "q2c2",
        title: "Even or odd",
        kind: "write",
        learn: "A function is a named box of code. def starts it. return hands back an answer. The code inside is indented (pushed right by 4 spaces). if / else lets the code choose, and n % 2 is the remainder after dividing by 2.",
        example: R`def sign(n):
    if n < 0:
        return "negative"
    else:
        return "not negative"

print(sign(-4))`,
        goal: "Finish the function even_or_odd(number). It should give back the text \"even\" or \"odd\".",
        starter: R`def even_or_odd(number):
    # write your code here (keep it indented!)
    pass
`,
        hints: [
          "An even number has remainder 0 when divided by 2.",
          "if number % 2 == 0:  then return \"even\"",
          "Add an else: line that returns \"odd\".",
        ],
        solution: R`def even_or_odd(number):
    if number % 2 == 0:
        return "even"
    else:
        return "odd"`,
        check: R`
assert "even_or_odd" in globals() and callable(even_or_odd), "I can't find the function even_or_odd."
for n, want in [(2, "even"), (7, "odd"), (0, "even"), (15, "odd")]:
    got = even_or_odd(n)
    assert got == want, f"even_or_odd({n}) gave {got!r} but it should give {want!r}."
`,
      },
      {
        id: "q2c3",
        title: "Grade the score",
        kind: "write",
        learn: "elif means 'otherwise, if...'. Python checks the conditions from top to bottom and stops at the first one that is True.",
        example: R`def mood(energy):
    if energy > 7:
        return "excited"
    elif energy > 3:
        return "okay"
    else:
        return "sleepy"`,
        goal: "Write grade(score). 90 or more gives \"A\". 80 or more gives \"B\". 70 or more gives \"C\". Anything lower gives \"Try again\".",
        starter: R`# Write the whole function yourself
`,
        hints: [
          "Start with def grade(score):",
          "Check the biggest score first: if score >= 90:",
          "Then elif score >= 80, then elif score >= 70, then else.",
        ],
        solution: R`def grade(score):
    if score >= 90:
        return "A"
    elif score >= 80:
        return "B"
    elif score >= 70:
        return "C"
    else:
        return "Try again"`,
        check: R`
assert "grade" in globals() and callable(grade), "I can't find the function grade."
for s, want in [(95, "A"), (90, "A"), (85, "B"), (80, "B"), (72, "C"), (70, "C"), (40, "Try again")]:
    got = grade(s)
    assert got == want, f"grade({s}) gave {got!r} but it should give {want!r}."
`,
      },
    ],
  },

  {
    id: "q3",
    icon: "🔁",
    title: "Loops",
    blurb: "for, range and while",
    challenges: [
      {
        id: "q3c1",
        title: "Count to 5",
        kind: "write",
        learn: "A for loop repeats code for each item. range(5) gives 0,1,2,3,4 and stops BEFORE 5. range(1, 6) gives 1,2,3,4,5.",
        example: R`for i in range(3):
    print("tick", i)`,
        goal: "Print the numbers 1, 2, 3, 4, 5, each on its own line. Use a for loop.",
        starter: R`# Use a for loop
`,
        hints: [
          "Start with for i in range(...):",
          "range(1, 6) gives 1 to 5.",
          "Indent the next line and write print(i).",
        ],
        solution: R`for i in range(1, 6):
    print(i)`,
        check: R`
lines = __output__.strip().splitlines()
assert lines == ["1", "2", "3", "4", "5"], f"I saw these lines: {lines}. We wanted 1 to 5, one per line."
assert "for" in __source__, "Use a for loop for this one."
`,
      },
      {
        id: "q3c2",
        title: "Add it up",
        kind: "write",
        learn: "To keep a running total: start at 0, then add inside the loop. total += n is short for total = total + n.",
        example: R`total = 0
for n in [2, 4, 6]:
    total += n
print(total)`,
        goal: "Finish add_up(n). It gives back 1 + 2 + ... + n. For example add_up(4) gives 10.",
        starter: R`def add_up(n):
    total = 0
    # loop here
    return total
`,
        hints: [
          "Loop over range(1, n + 1) so that n is included.",
          "Inside the loop add each number to total.",
          "for i in range(1, n + 1):  then (indented)  total += i",
        ],
        solution: R`def add_up(n):
    total = 0
    for i in range(1, n + 1):
        total += i
    return total`,
        check: R`
assert "add_up" in globals() and callable(add_up), "I can't find the function add_up."
for n, want in [(1, 1), (4, 10), (10, 55), (0, 0)]:
    got = add_up(n)
    assert got == want, f"add_up({n}) gave {got!r} but it should give {want!r}."
`,
      },
      {
        id: "q3c3",
        title: "Countdown",
        kind: "write",
        learn: "A while loop repeats as long as a condition is True. Make sure something changes inside the loop, or it never stops!",
        example: R`n = 3
while n > 0:
    print(n)
    n -= 1`,
        goal: "Print 3, 2, 1 on separate lines and then Liftoff! on the last line. Use a while loop.",
        starter: R`count = 3
# Use a while loop
`,
        hints: [
          "while count > 0:",
          "Inside the loop: print(count), then count -= 1 so that it eventually stops.",
          "After the loop (not indented), write print(\"Liftoff!\").",
        ],
        solution: R`count = 3
while count > 0:
    print(count)
    count -= 1
print("Liftoff!")`,
        check: R`
lines = __output__.strip().splitlines()
assert lines == ["3", "2", "1", "Liftoff!"], f"I saw these lines: {lines}. We wanted 3, 2, 1, Liftoff!"
assert "while" in __source__, "Use a while loop for this one."
`,
      },
    ],
  },

  {
    id: "q4",
    icon: "🗂️",
    title: "Lists and dictionaries",
    blurb: "keep many things together",
    challenges: [
      {
        id: "q4c1",
        title: "Shopping list",
        kind: "write",
        learn: "A list holds many items in order. .append() adds to the end. list[0] is the first item and list[-1] is the last.",
        example: R`fruits = ["apple", "banana"]
fruits.append("cherry")
print(fruits)
print(fruits[0])
print(len(fruits))`,
        goal: "fruits starts as apple and banana. Add \"kiwi\" to the end, then print the whole list.",
        starter: R`fruits = ["apple", "banana"]
# add kiwi, then print fruits
`,
        hints: [
          "Lists have a method called append.",
          "fruits.append(\"kiwi\")",
          "Then print(fruits) on a new line.",
        ],
        solution: R`fruits = ["apple", "banana"]
fruits.append("kiwi")
print(fruits)`,
        check: R`
assert fruits == ["apple", "banana", "kiwi"], f"fruits is {fruits} right now. We wanted apple, banana, kiwi."
assert __output__.strip() == "['apple', 'banana', 'kiwi']", "Print the list with print(fruits)."
`,
      },
      {
        id: "q4c2",
        title: "Find the biggest",
        kind: "write",
        learn: "To find the best item, loop through the list and keep the best one so far.",
        example: R`smallest = None
for n in [5, 2, 8]:
    if smallest is None or n < smallest:
        smallest = n
print(smallest)`,
        goal: "Finish biggest(numbers). It gives back the largest number in the list. Do NOT use max(): practice the loop!",
        starter: R`def biggest(numbers):
    # your loop here
    pass
`,
        hints: [
          "Start with best = numbers[0] (the first number).",
          "Loop through numbers. If n > best, then best = n.",
          "Finish with return best (not indented under the loop).",
        ],
        solution: R`def biggest(numbers):
    best = numbers[0]
    for n in numbers:
        if n > best:
            best = n
    return best`,
        check: R`
assert "biggest" in globals() and callable(biggest), "I can't find the function biggest."
assert "max(" not in __source__, "No max() this time. Use a loop!"
for nums, want in [([3, 9, 2], 9), ([-5, -2, -9], -2), ([7], 7)]:
    got = biggest(nums)
    assert got == want, f"biggest({nums}) gave {got!r} but it should give {want!r}."
`,
      },
      {
        id: "q4c3",
        title: "Count the words",
        kind: "write",
        learn: "A dictionary stores pairs: a key and its value. Use d[key] to read or change a value, and 'key in d' to check if it exists.",
        example: R`ages = {"Rin": 20, "Mika": 18}
ages["Sora"] = 22
print(ages["Rin"])
for name in ages:
    print(name, ages[name])`,
        goal: "Finish word_count(text). It gives back a dictionary of how many times each word appears. word_count(\"a b a\") gives {\"a\": 2, \"b\": 1}. text.split() cuts text into a list of words.",
        starter: R`def word_count(text):
    counts = {}
    # your loop here
    return counts
`,
        hints: [
          "Loop over text.split().",
          "If the word is already in counts, add 1. Otherwise set it to 1.",
          "if word in counts:  counts[word] += 1   else:  counts[word] = 1",
        ],
        solution: R`def word_count(text):
    counts = {}
    for word in text.split():
        if word in counts:
            counts[word] += 1
        else:
            counts[word] = 1
    return counts`,
        check: R`
assert "word_count" in globals() and callable(word_count), "I can't find the function word_count."
for text, want in [("a b a", {"a": 2, "b": 1}), ("go go go", {"go": 3}), ("", {})]:
    got = word_count(text)
    assert got == want, f"word_count({text!r}) gave {got!r} but it should give {want!r}."
`,
      },
    ],
  },

  {
    id: "q5",
    icon: "🧰",
    title: "Functions",
    blurb: "write your own tools",
    challenges: [
      {
        id: "q5c1",
        title: "Your first function",
        kind: "write",
        learn: "A function packs code into a reusable tool. Inputs go in the brackets. return gives the answer back.",
        example: R`def double(n):
    return n * 2

print(double(4))`,
        goal: "Write a function called triple. It takes a number and gives back that number times 3. Start from a blank page!",
        starter: R`# Write the whole function yourself
`,
        hints: [
          "Start with def triple(n):",
          "Inside, on an indented line, use return.",
          "return n * 3",
        ],
        solution: R`def triple(n):
    return n * 3`,
        check: R`
assert "triple" in globals() and callable(triple), "I can't find a function called triple."
for n, want in [(2, 6), (0, 0), (-3, -9)]:
    got = triple(n)
    assert got == want, f"triple({n}) gave {got!r} but it should give {want!r}."
`,
      },
      {
        id: "q5c2",
        title: "A friendly greeter",
        kind: "write",
        learn: "A default value makes an input optional. In def power(base, exp=2), exp is 2 unless you give another number.",
        example: R`def power(base, exp=2):
    return base ** exp

print(power(3))
print(power(2, 5))`,
        goal: "Write greet(name, excited=False). greet(\"Mika\") gives \"Hello, Mika.\" and greet(\"Mika\", True) gives \"Hello, Mika!\" (an exclamation mark instead of the full stop).",
        starter: R`# Write the whole function yourself
`,
        hints: [
          "def greet(name, excited=False):",
          "Use if excited: to choose between \"!\" and \".\".",
          "return f\"Hello, {name}!\" if excited, otherwise return f\"Hello, {name}.\"",
        ],
        solution: R`def greet(name, excited=False):
    if excited:
        return f"Hello, {name}!"
    else:
        return f"Hello, {name}."`,
        check: R`
assert "greet" in globals() and callable(greet), "I can't find a function called greet."
assert greet("Mika") == "Hello, Mika.", f"greet('Mika') gave {greet('Mika')!r} but it should give 'Hello, Mika.'"
assert greet("Mika", True) == "Hello, Mika!", f"greet('Mika', True) gave {greet('Mika', True)!r} but it should give 'Hello, Mika!'"
assert greet("Rin") == "Hello, Rin.", "Try greet('Rin') too: it should give 'Hello, Rin.'"
`,
      },
      {
        id: "q5c3",
        title: "Fix the bug",
        kind: "fix",
        learn: "Bugs are normal! Read the code line by line and ask: what is each variable right now? Real programmers do this all day.",
        example: R`total = 0
for n in [1, 2]:
    total = total + n
print(total)`,
        goal: "average(numbers) should give the average, but it has a bug. Find it and fix it. average([2, 4, 6]) should give 4.",
        starter: R`def average(numbers):
    total = 0
    for n in numbers:
        total = n
    return total / len(numbers)
`,
        hints: [
          "Try average([2, 4, 6]) in your head. What is total after the loop?",
          "The line total = n throws away the old total each time.",
          "Change it to total += n so the numbers add up.",
        ],
        solution: R`def average(numbers):
    total = 0
    for n in numbers:
        total += n
    return total / len(numbers)`,
        check: R`
assert "average" in globals() and callable(average), "I can't find the function average."
for nums, want in [([2, 4, 6], 4), ([10], 10), ([1, 2], 1.5)]:
    got = average(nums)
    assert got == want, f"average({nums}) gave {got!r} but it should give {want!r}."
`,
      },
    ],
  },

  {
    id: "q6",
    icon: "🏗️",
    title: "Blank-page builds",
    blurb: "tiny projects you write from nothing",
    challenges: [
      {
        id: "q6c1",
        title: "Tip calculator",
        kind: "build",
        learn: "round(number, 2) rounds to 2 decimals. A percent of a bill is bill * percent / 100.",
        example: R`print(round(3.14159, 2))
print(200 * 10 / 100)`,
        goal: "Write tip(bill, percent=15). It gives back the tip amount, rounded to 2 decimals. tip(20) gives 3.0 and tip(50, 20) gives 10.0.",
        starter: R`# Build it from a blank page
`,
        hints: [
          "def tip(bill, percent=15):",
          "The tip is bill * percent / 100.",
          "return round(bill * percent / 100, 2)",
        ],
        solution: R`def tip(bill, percent=15):
    return round(bill * percent / 100, 2)`,
        check: R`
assert "tip" in globals() and callable(tip), "I can't find a function called tip."
for args, want in [((20,), 3.0), ((50, 20), 10.0), ((33.33, 10), 3.33)]:
    got = tip(*args)
    assert got == want, f"tip{args} gave {got!r} but it should give {want!r}."
`,
      },
      {
        id: "q6c2",
        title: "Password checker",
        kind: "build",
        learn: "Strings have handy tools: len(text) is the length, ch.isdigit() checks for a digit, ch.isupper() checks for a capital letter. Loop over a string to see each character.",
        example: R`word = "Hello5"
has_digit = False
for ch in word:
    if ch.isdigit():
        has_digit = True
print(has_digit)`,
        goal: "Write strong_password(pw). It gives back True only if pw has at least 8 characters, at least one digit and at least one capital letter. Otherwise it gives back False.",
        starter: R`# Build it from a blank page
`,
        hints: [
          "Make two flags: has_digit = False and has_capital = False. Loop over pw and switch them to True when you find one.",
          "At the end: return len(pw) >= 8 and has_digit and has_capital",
          "Inside the loop: if ch.isdigit(): has_digit = True   and   if ch.isupper(): has_capital = True",
        ],
        solution: R`def strong_password(pw):
    has_digit = False
    has_capital = False
    for ch in pw:
        if ch.isdigit():
            has_digit = True
        if ch.isupper():
            has_capital = True
    return len(pw) >= 8 and has_digit and has_capital`,
        check: R`
assert "strong_password" in globals() and callable(strong_password), "I can't find a function called strong_password."
for pw, want in [("Abcdefg1", True), ("abcdefg1", False), ("ABCDEFGH", False), ("Ab1", False), ("Sunshine99", True)]:
    got = strong_password(pw)
    assert got is want, f"strong_password({pw!r}) gave {got!r} but it should give {want!r}."
`,
      },
      {
        id: "q6c3",
        title: "To-do list",
        kind: "build",
        learn: "You can put dictionaries inside a list. Each task can be a little dictionary, and the list holds all the tasks.",
        example: R`tasks = []
tasks.append({"text": "learn loops", "done": False})
tasks[0]["done"] = True
print(tasks)`,
        goal: "Write three functions. add_task(tasks, text) adds {\"text\": text, \"done\": False} to the list. finish_task(tasks, index) marks that task as done. count_done(tasks) gives back how many tasks are done.",
        starter: R`# Build the three functions from a blank page
`,
        hints: [
          "add_task: tasks.append({\"text\": text, \"done\": False})",
          "finish_task: tasks[index][\"done\"] = True",
          "count_done: start count = 0, loop through tasks, and add 1 when task[\"done\"] is True. Then return count.",
        ],
        solution: R`def add_task(tasks, text):
    tasks.append({"text": text, "done": False})

def finish_task(tasks, index):
    tasks[index]["done"] = True

def count_done(tasks):
    count = 0
    for task in tasks:
        if task["done"]:
            count += 1
    return count`,
        check: R`
for _name in ("add_task", "finish_task", "count_done"):
    assert _name in globals() and callable(globals()[_name]), f"I can't find a function called {_name}."
t = []
add_task(t, "a")
add_task(t, "b")
assert t == [{"text": "a", "done": False}, {"text": "b", "done": False}], f"After two add_task calls the list is {t}."
finish_task(t, 1)
assert t[1]["done"] is True and t[0]["done"] is False, "finish_task(t, 1) should mark only the second task as done."
assert count_done(t) == 1, f"count_done gave {count_done(t)} but it should give 1."
finish_task(t, 0)
assert count_done(t) == 2, "After finishing both tasks count_done should give 2."
assert count_done([]) == 0, "count_done([]) should give 0."
`,
      },
    ],
  },
];

// A flat list, handy for "what is next?"
export const ALL_CHALLENGES = QUESTS.flatMap((q) =>
  q.challenges.map((c) => ({ ...c, questId: q.id, questTitle: q.title }))
);
