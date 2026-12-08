// Proof pairs and beauty features for the comparison study.
// Edit this file to add pairs. Every pair needs two proofs of the SAME theorem,
// written in the same plain style, each with a full version and a steps version.
//
// Every pair also has
//   field: one of the area keys below (the areas readers can pick on the
//          background screen); each reader sees at least one pair from every
//          area they pick.
//   tier:  1 = needs nothing beyond high school, 2 = calculus, linear algebra or
//          a first proofs course, 3 = advanced undergraduate. A reader only
//          sees pairs at or below the tier their background allows (see app.js).
// Keep at least one pair for every field at every tier.
//
// Math is written in LaTeX between \( ... \) (inline) or \[ ... \] (display).
// String.raw`...` lets you type backslashes normally.
//
// Feature scores run from 0 to 2. Score them BEFORE you look at any responses,
// and ideally have a second person score them without seeing yours.
// "length" is counted, not judged: see its rubric.

window.BEAUTY = {
  version: "pilot-3",

  // prior = starting weight, taken from the "Beauty: the scholarly variables" tab
  // (weight share / 20). Negative weights mark features that count against beauty.
  features: [
    { key: "depth", label: "Depth", prior: 0.57,
      rubric: "0: the key step is a computation. 1: it uses a standard fact. 2: a general structural principle does the work." },
    { key: "unity", label: "Unity", prior: 0.50,
      rubric: "0: stays inside the statement's own area. 1: brings in a tool from nearby. 2: a distant area does the work, or all cases are handled as one." },
    { key: "explanation", label: "Explanation", prior: 0.43,
      rubric: "0: verifies without showing why. 1: partly shows why. 2: the proof's key feature mirrors the statement's salient feature." },
    { key: "unmotivated", label: "Unmotivated steps", prior: -0.43,
      rubric: "0: every construction is suggested by the statement. 1: one construction a reader would not expect. 2: a key object arrives from nowhere." },
    { key: "surprise", label: "Surprise", prior: 0.36,
      rubric: "0: the route is the obvious one. 1: a mildly unexpected move. 2: an unexpected route or connection." },
    { key: "symmetry", label: "Symmetry", prior: 0.36,
      rubric: "0: no symmetry used. 1: some symmetric treatment. 2: a symmetry or invariance carries the argument." },
    { key: "bruteforce", label: "Brute force", prior: -0.36,
      rubric: "0: any computation is incidental. 1: a calculation is the main step. 2: case enumeration or long computation is the main step." },
    { key: "length", label: "Length", prior: -0.29,
      rubric: "Counted on the full version. 0: four sentences or fewer. 1: five to seven. 2: eight or more." },
    { key: "generality", label: "Generality", prior: 0.21,
      rubric: "0: works only here. 1: adapts to close variants. 2: the same argument proves a broad generalization." }
  ],

  // The background levels a reader can pick, and the hardest tier each is shown.
  // Both the study (app.js) and the fitting page (analysis.js) read this list.
  levels: [
    { key: "school", label: "High school or below", tier: 1 },
    { key: "ug-early", label: "Early undergraduate (calculus, linear algebra, a first proofs course)", tier: 2 },
    { key: "ug-advanced", label: "Advanced undergraduate (analysis, abstract algebra, topology)", tier: 3 },
    { key: "grad", label: "Graduate student", tier: 3 },
    { key: "phd", label: "PhD or faculty", tier: 3 },
    { key: "other", label: "Something else", tier: 2 }
  ],
  noAnswerTier: 1,   // readers who skip the level question

  // The areas a reader can pick. Every pair's field must be one of these keys.
  fields: [
    { key: "algebra", label: "Algebra" },
    { key: "analysis", label: "Analysis" },
    { key: "number-theory", label: "Number theory" },
    { key: "combinatorics", label: "Combinatorics" },
    { key: "geometry-topology", label: "Geometry or topology" },
    { key: "logic", label: "Logic or foundations" },
    { key: "probability", label: "Probability or statistics" },
    { key: "applied", label: "Applied mathematics, physics or CS" }
  ],

  // A pair id here is shown a second time, with sides swapped, at the end of any
  // session that includes it, to measure consistency. Off (null) for the pilot:
  // with few pairs per reader the repeat is too easy to recognize.
  repeatPair: null,

  pairs: [
    {
      id: "exp-tangent",
      field: "analysis",
      tier: 2,
      theorem: String.raw`For every real number \(x\), \(1 + x \le e^x\).`,
      proofs: [
        {
          id: "exp-convex",
          full: String.raw`The function \(e^x\) is convex, because its second derivative \(e^x\) is positive everywhere.

A differentiable convex function lies on or above each of its tangent lines. The tangent line to \(y = e^x\) at \(x = 0\) passes through \((0, 1)\) with slope \(e^0 = 1\), so it is the line \(y = 1 + x\).

Hence \(e^x \ge 1 + x\) for every real \(x\).`,
          steps: [
            String.raw`\(e^x\) is convex, since its second derivative is positive.`,
            String.raw`A convex function lies above its tangent lines.`,
            String.raw`The tangent at \(0\) is \(y = 1 + x\).`
          ],
          features: { depth: 2, unity: 0, explanation: 1, unmotivated: 0, surprise: 1, symmetry: 0, bruteforce: 0, length: 0, generality: 2 }
        },
        {
          id: "exp-derivative",
          full: String.raw`Let \(f(x) = e^x - 1 - x\). Then \(f'(x) = e^x - 1\), which is negative for \(x < 0\) and positive for \(x > 0\).

So \(f\) is decreasing on \((-\infty, 0]\) and increasing on \([0, \infty)\), and its minimum value is \(f(0) = 0\).

Hence \(f(x) \ge 0\) for every real \(x\), that is, \(e^x \ge 1 + x\).`,
          steps: [
            String.raw`Set \(f(x) = e^x - 1 - x\).`,
            String.raw`\(f'(x) < 0\) for \(x < 0\) and \(f'(x) > 0\) for \(x > 0\).`,
            String.raw`So \(f\) has its minimum at \(0\), where \(f(0) = 0\).`
          ],
          features: { depth: 0, unity: 0, explanation: 0, unmotivated: 0, surprise: 0, symmetry: 0, bruteforce: 1, length: 0, generality: 0 }
        }
      ]
    },
    {
      id: "gauss-sum",
      field: "combinatorics",
      tier: 1,
      theorem: String.raw`For every positive integer \(n\), \(1 + 2 + \cdots + n = \dfrac{n(n+1)}{2}\).`,
      proofs: [
        {
          id: "gauss-pairing",
          full: String.raw`Write the sum \(S = 1 + 2 + \cdots + n\) twice, once forwards and once backwards:
\[ \begin{alignedat}{4} S &= 1 &&+ 2 &&+ \cdots &&+ n, \\ S &= n &&+ (n-1) &&+ \cdots &&+ 1. \end{alignedat} \]
Adding the two lines term by term gives \(n\) columns, and each column sums to \(n + 1\).

So \(2S = n(n+1)\), and \(S = \dfrac{n(n+1)}{2}\).`,
          steps: [
            String.raw`Write the sum forwards and backwards.`,
            String.raw`Each of the \(n\) columns sums to \(n + 1\).`,
            String.raw`So \(2S = n(n+1)\).`
          ],
          features: { depth: 1, unity: 0, explanation: 2, unmotivated: 0, surprise: 1, symmetry: 2, bruteforce: 0, length: 0, generality: 1 }
        },
        {
          id: "gauss-induction",
          full: String.raw`We use induction on \(n\). For \(n = 1\), both sides equal \(1\).

Suppose the formula holds for some \(n \ge 1\). Then
\[ \begin{aligned} &1 + 2 + \cdots + n + (n+1) \\ &\quad = \frac{n(n+1)}{2} + (n+1) \\ &\quad = \frac{(n+1)(n+2)}{2}, \end{aligned} \]
which is the formula for \(n + 1\).

By induction, the formula holds for every positive integer \(n\).`,
          steps: [
            String.raw`Check \(n = 1\).`,
            String.raw`Assume the formula for \(n\) and add \(n + 1\) to both sides.`,
            String.raw`Simplify to the formula for \(n + 1\).`
          ],
          features: { depth: 0, unity: 0, explanation: 0, unmotivated: 0, surprise: 0, symmetry: 0, bruteforce: 1, length: 1, generality: 0 }
        }
      ]
    },
    {
      id: "infinite-primes",
      field: "number-theory",
      tier: 1,
      theorem: String.raw`There are infinitely many prime numbers.`,
      proofs: [
        {
          id: "primes-euclid",
          full: String.raw`Let \(p_1, \ldots, p_k\) be any finite list of primes, and let \(N = p_1 p_2 \cdots p_k + 1\).

Since \(N > 1\), it has a prime factor \(q\). If \(q\) were one of the \(p_i\), it would divide both \(N\) and \(p_1 \cdots p_k\), and so it would divide their difference, \(1\), which is impossible.

So \(q\) is a prime missing from the list. No finite list contains every prime, so there are infinitely many.`,
          steps: [
            String.raw`Given finitely many primes, form \(N = p_1 \cdots p_k + 1\).`,
            String.raw`A prime factor of \(N\) on the list would divide \(1\).`,
            String.raw`So \(N\) has a prime factor missing from the list.`
          ],
          features: { depth: 1, unity: 0, explanation: 1, unmotivated: 1, surprise: 1, symmetry: 0, bruteforce: 0, length: 1, generality: 1 }
        },
        {
          id: "primes-fermat",
          full: String.raw`For \(n \ge 0\) let \(F_n = 2^{2^n} + 1\). We first show that \(F_0 F_1 \cdots F_{n-1} = F_n - 2\) for every \(n \ge 1\).

For \(n = 1\), both sides equal \(3\). If the identity holds for \(n\), then
\[ \begin{aligned} F_0 \cdots F_{n-1} F_n &= (F_n - 2) F_n \\ &= \left(2^{2^n} - 1\right)\left(2^{2^n} + 1\right) \\ &= 2^{2^{n+1}} - 1 = F_{n+1} - 2. \end{aligned} \]

Now suppose a prime \(p\) divides both \(F_m\) and \(F_n\) with \(m < n\). Then \(p\) divides \(F_0 \cdots F_{n-1} = F_n - 2\), so \(p\) divides \(2\), and \(p = 2\). But every \(F_n\) is odd, so this is impossible.

So the numbers \(F_n\) are pairwise coprime. Choosing a prime factor of each gives infinitely many distinct primes.`,
          steps: [
            String.raw`Let \(F_n = 2^{2^n} + 1\).`,
            String.raw`By induction, \(F_0 \cdots F_{n-1} = F_n - 2\).`,
            String.raw`A common prime factor of two \(F\)'s would divide \(2\), but every \(F_n\) is odd.`,
            String.raw`So the \(F_n\) are pairwise coprime, and their prime factors are all distinct.`
          ],
          features: { depth: 1, unity: 1, explanation: 0, unmotivated: 2, surprise: 2, symmetry: 0, bruteforce: 0, length: 2, generality: 1 }
        }
      ]
    },
    {
      id: "cassini",
      field: "combinatorics",
      tier: 2,
      theorem: String.raw`Let \(f_0 = 0\), \(f_1 = 1\) and \(f_{n+1} = f_n + f_{n-1}\). Then for every \(n \ge 1\), \(f_{n+1} f_{n-1} - f_n^2 = (-1)^n\).`,
      proofs: [
        {
          id: "cassini-determinant",
          full: String.raw`Let \(M = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}\). We claim that for every \(n \ge 1\),
\[ M^n = \begin{pmatrix} f_{n+1} & f_n \\ f_n & f_{n-1} \end{pmatrix}. \]
This holds for \(n = 1\), since \(f_2 = f_1 = 1\) and \(f_0 = 0\). If it holds for \(n\), then
\[ \begin{aligned} M^{n+1} &= M^n M \\ &= \begin{pmatrix} f_{n+1} + f_n & f_{n+1} \\ f_n + f_{n-1} & f_n \end{pmatrix} \\ &= \begin{pmatrix} f_{n+2} & f_{n+1} \\ f_{n+1} & f_n \end{pmatrix}. \end{aligned} \]

Now take determinants. Because the determinant is multiplicative, \(\det(M^n) = (\det M)^n = (-1)^n\). The determinant of the right-hand matrix is \(f_{n+1} f_{n-1} - f_n^2\).`,
          steps: [
            String.raw`Powers of \(M = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}\) hold consecutive Fibonacci numbers.`,
            String.raw`The determinant is multiplicative, so \(\det(M^n) = (\det M)^n = (-1)^n\).`,
            String.raw`The determinant of the entries is \(f_{n+1} f_{n-1} - f_n^2\).`
          ],
          features: { depth: 2, unity: 2, explanation: 2, unmotivated: 1, surprise: 2, symmetry: 0, bruteforce: 0, length: 1, generality: 2 }
        },
        {
          id: "cassini-induction",
          full: String.raw`We use induction on \(n\). For \(n = 1\), \(f_2 f_0 - f_1^2 = 0 - 1 = -1\).

Suppose \(f_{n+1} f_{n-1} - f_n^2 = (-1)^n\). Using the recurrence for \(f_{n+2}\) and for one factor of \(f_{n+1}^2\),
\[ \begin{aligned} &f_{n+2} f_n - f_{n+1}^2 \\ &\quad = (f_{n+1} + f_n) f_n - f_{n+1}(f_n + f_{n-1}) \\ &\quad = f_n^2 - f_{n+1} f_{n-1} = (-1)^{n+1}. \end{aligned} \]

By induction, the identity holds for every \(n \ge 1\).`,
          steps: [
            String.raw`Check \(n = 1\).`,
            String.raw`Expand \(f_{n+2}\) and one \(f_{n+1}\) using the recurrence.`,
            String.raw`The expression equals minus the previous one, so the sign alternates.`
          ],
          features: { depth: 0, unity: 0, explanation: 1, unmotivated: 0, surprise: 0, symmetry: 0, bruteforce: 1, length: 1, generality: 0 }
        }
      ]
    },
    {
      id: "sqrt2",
      field: "number-theory",
      tier: 1,
      theorem: String.raw`\(\sqrt{2}\) is irrational.`,
      proofs: [
        {
          id: "sqrt2-parity",
          full: String.raw`Suppose \(\sqrt{2} = a/b\), where \(a\) and \(b\) are positive integers and the fraction is in lowest terms.

Then \(a^2 = 2b^2\), so \(a^2\) is even, and therefore \(a\) is even. Write \(a = 2c\).

Then \(4c^2 = 2b^2\), so \(b^2 = 2c^2\), and \(b\) is even too. So \(a\) and \(b\) share the factor \(2\), contradicting lowest terms.`,
          steps: [
            String.raw`Suppose \(\sqrt{2} = a/b\) in lowest terms.`,
            String.raw`\(a^2 = 2b^2\) forces \(a\) to be even.`,
            String.raw`Then \(b\) is even too, a contradiction.`
          ],
          features: { depth: 1, unity: 0, explanation: 1, unmotivated: 0, surprise: 0, symmetry: 0, bruteforce: 0, length: 1, generality: 1 }
        },
        {
          id: "sqrt2-descent",
          full: String.raw`Suppose \(\sqrt{2}\) is rational. Then some positive integer \(k\) makes \(k\sqrt{2}\) an integer. Let \(k\) be the least such integer.

Put \(m = k(\sqrt{2} - 1) = k\sqrt{2} - k\). Then \(m\) is an integer; \(m > 0\) because \(\sqrt{2} > 1\); and \(m < k\) because \(\sqrt{2} - 1 < 1\).

But \(m\sqrt{2} = 2k - k\sqrt{2}\) is also an integer, so \(m\) is a smaller positive integer with the same property. This contradicts the choice of \(k\).`,
          steps: [
            String.raw`Take the least positive integer \(k\) with \(k\sqrt{2}\) an integer.`,
            String.raw`\(m = k(\sqrt{2} - 1)\) is a smaller positive integer with the same property.`,
            String.raw`This contradicts the minimality of \(k\).`
          ],
          features: { depth: 1, unity: 0, explanation: 0, unmotivated: 2, surprise: 2, symmetry: 0, bruteforce: 0, length: 1, generality: 2 }
        }
      ]
    },

    // ---------------- Level 1: needs no mathematics beyond high school ----------------

    {
      id: "four-consecutive",
      field: "algebra",
      tier: 1,
      theorem: String.raw`For every integer \(n\), the number \(n(n+1)(n+2)(n+3) + 1\) is a perfect square.`,
      proofs: [
        {
          id: "consecutive-expand",
          full: String.raw`Expanding the product,
\[ \begin{aligned} &n(n+1)(n+2)(n+3) \\ &\quad = n^4 + 6n^3 + 11n^2 + 6n. \end{aligned} \]
On the other hand,
\[ \begin{aligned} &(n^2 + 3n + 1)^2 \\ &\quad = n^4 + 6n^3 + 11n^2 + 6n + 1. \end{aligned} \]
So \(n(n+1)(n+2)(n+3) + 1 = (n^2 + 3n + 1)^2\), which is a perfect square.`,
          steps: [
            String.raw`Expand the product to \(n^4 + 6n^3 + 11n^2 + 6n\).`,
            String.raw`Expand \((n^2 + 3n + 1)^2\).`,
            String.raw`The two differ by exactly \(1\).`
          ],
          features: { depth: 0, unity: 0, explanation: 0, unmotivated: 2, surprise: 0, symmetry: 0, bruteforce: 2, length: 0, generality: 0 }
        },
        {
          id: "consecutive-pairing",
          full: String.raw`Multiply the outer factors and the inner factors separately: \(n(n+3) = n^2 + 3n\) and \((n+1)(n+2) = n^2 + 3n + 2\). Writing \(m = n^2 + 3n + 1\), these two products are \(m - 1\) and \(m + 1\). So
\[ \begin{aligned} &n(n+1)(n+2)(n+3) + 1 \\ &\quad = (m - 1)(m + 1) + 1 = m^2. \end{aligned} \]`,
          steps: [
            String.raw`Multiply the outer pair and the inner pair of factors.`,
            String.raw`The two products are \(m - 1\) and \(m + 1\), where \(m = n^2 + 3n + 1\).`,
            String.raw`So the number is \((m - 1)(m + 1) + 1 = m^2\).`
          ],
          features: { depth: 1, unity: 0, explanation: 2, unmotivated: 0, surprise: 1, symmetry: 2, bruteforce: 0, length: 0, generality: 1 }
        }
      ]
    },
    {
      id: "harmonic",
      field: "analysis",
      tier: 1,
      theorem: String.raw`The harmonic series \(1 + \tfrac12 + \tfrac13 + \tfrac14 + \cdots\) diverges.`,
      proofs: [
        {
          id: "harmonic-grouping",
          full: String.raw`Group the terms in blocks that end at powers of two:
\[ \begin{aligned} &1 + \tfrac12 + \left(\tfrac13 + \tfrac14\right) \\ &\quad + \left(\tfrac15 + \cdots + \tfrac18\right) \\ &\quad + \left(\tfrac19 + \cdots + \tfrac1{16}\right) + \cdots. \end{aligned} \]
The block from \(\tfrac{1}{2^k + 1}\) to \(\tfrac{1}{2^{k+1}}\) has \(2^k\) terms, each at least \(\tfrac{1}{2^{k+1}}\), so the block adds up to at least \(\tfrac12\). Hence the sum of the first \(2^m\) terms is at least \(1 + \tfrac{m}{2}\), which grows without bound. So the series diverges.`,
          steps: [
            String.raw`Group the terms into blocks ending at powers of two.`,
            String.raw`Each block adds up to at least \(\tfrac12\).`,
            String.raw`So the partial sums exceed \(1 + \tfrac m2\) and grow without bound.`
          ],
          features: { depth: 1, unity: 0, explanation: 2, unmotivated: 1, surprise: 1, symmetry: 0, bruteforce: 0, length: 0, generality: 2 }
        },
        {
          id: "harmonic-odd-even",
          full: String.raw`Suppose the series converged, with sum \(S\). Then the even-numbered terms would add up to
\[ \begin{aligned} &\tfrac12 + \tfrac14 + \tfrac16 + \cdots \\ &\quad = \tfrac12\left(1 + \tfrac12 + \tfrac13 + \cdots\right) = \tfrac{S}{2}, \end{aligned} \]
and so the odd-numbered terms \(1 + \tfrac13 + \tfrac15 + \cdots\) would add up to \(S - \tfrac S2 = \tfrac S2\) as well. But each odd-numbered term is larger than the even-numbered term after it, since \(\tfrac{1}{2k-1} > \tfrac{1}{2k}\). Subtracting the two series term by term gives
\[ \begin{aligned} 0 &= \tfrac S2 - \tfrac S2 \\ &= \left(1 - \tfrac12\right) + \left(\tfrac13 - \tfrac14\right) + \cdots \\ &\ge \tfrac12, \end{aligned} \]
which is impossible. So the series diverges.`,
          steps: [
            String.raw`If the sum were \(S\), the even-numbered terms would add up to \(\tfrac S2\).`,
            String.raw`Then the odd-numbered terms would also add up to \(\tfrac S2\).`,
            String.raw`But each odd term beats the next even term, so the odd terms win by at least \(\tfrac12\).`
          ],
          features: { depth: 1, unity: 0, explanation: 0, unmotivated: 1, surprise: 2, symmetry: 1, bruteforce: 0, length: 1, generality: 0 }
        }
      ]
    },
    {
      id: "subsets",
      field: "combinatorics",
      tier: 1,
      theorem: String.raw`For every positive integer \(n\), \(\binom{n}{0} + \binom{n}{1} + \cdots + \binom{n}{n} = 2^n\).`,
      proofs: [
        {
          id: "subsets-binomial",
          full: String.raw`By the binomial theorem,
\[ (x + y)^n = \sum_{k=0}^{n} \binom{n}{k} x^k y^{n-k} \]
for all numbers \(x\) and \(y\). Setting \(x = y = 1\) gives \(2^n = \sum_{k=0}^{n} \binom{n}{k}\).`,
          steps: [
            String.raw`Write down the binomial theorem for \((x + y)^n\).`,
            String.raw`Set \(x = y = 1\).`
          ],
          features: { depth: 1, unity: 1, explanation: 0, unmotivated: 0, surprise: 0, symmetry: 0, bruteforce: 0, length: 0, generality: 2 }
        },
        {
          id: "subsets-counting",
          full: String.raw`Count the subsets of a set with \(n\) elements in two ways. Each subset has some size \(k\) between \(0\) and \(n\), and there are \(\binom{n}{k}\) subsets of size \(k\), so the left-hand side counts every subset once. On the other hand, a subset is determined by deciding, for each of the \(n\) elements independently, whether to include it, which gives \(2^n\) subsets. So the two sides are equal.`,
          steps: [
            String.raw`Count the subsets of an \(n\)-element set.`,
            String.raw`Sorting them by size gives the left-hand side.`,
            String.raw`Deciding in or out for each element gives \(2^n\).`
          ],
          features: { depth: 1, unity: 0, explanation: 2, unmotivated: 0, surprise: 1, symmetry: 0, bruteforce: 0, length: 0, generality: 1 }
        }
      ]
    },
    {
      id: "pythagoras",
      field: "geometry-topology",
      tier: 1,
      theorem: String.raw`In a right triangle with legs \(a\) and \(b\) and hypotenuse \(c\), \(a^2 + b^2 = c^2\).`,
      proofs: [
        {
          id: "pythagoras-rearrangement",
          full: String.raw`Place four copies of the triangle inside a square of side \(a + b\), one in each corner, so that each side of the square is made of a leg \(a\) and a leg \(b\). The hypotenuses then bound a four-sided figure in the middle. Each of its sides has length \(c\), and each of its angles is \(180^\circ\) minus the two acute angles of the triangle, which is \(90^\circ\); so it is a square of area \(c^2\). Computing the area of the big square in two ways,
\[ (a + b)^2 = 4 \cdot \tfrac{ab}{2} + c^2, \]
so \(a^2 + 2ab + b^2 = 2ab + c^2\), and \(a^2 + b^2 = c^2\).`,
          steps: [
            String.raw`Arrange four copies of the triangle in the corners of a square of side \(a + b\).`,
            String.raw`The region left in the middle is a square of side \(c\).`,
            String.raw`Compute the big square's area in two ways.`
          ],
          features: { depth: 1, unity: 1, explanation: 1, unmotivated: 1, surprise: 1, symmetry: 1, bruteforce: 0, length: 0, generality: 0 }
        },
        {
          id: "pythagoras-similar",
          full: String.raw`Drop the altitude from the right angle to the hypotenuse. It divides the hypotenuse into two pieces, of length \(p\) next to the leg \(a\) and of length \(q\) next to the leg \(b\). Each of the two smaller triangles has a right angle and shares an acute angle with the original triangle, so both are similar to it. Similarity gives \(\tfrac{p}{a} = \tfrac{a}{c}\) and \(\tfrac{q}{b} = \tfrac{b}{c}\), that is, \(a^2 = cp\) and \(b^2 = cq\). Adding, \(a^2 + b^2 = c(p + q) = c^2\).`,
          steps: [
            String.raw`Drop the altitude from the right angle.`,
            String.raw`Both smaller triangles are similar to the original.`,
            String.raw`Similarity gives \(a^2 = cp\) and \(b^2 = cq\); add them.`
          ],
          features: { depth: 1, unity: 0, explanation: 1, unmotivated: 0, surprise: 1, symmetry: 1, bruteforce: 0, length: 1, generality: 1 }
        }
      ]
    },
    {
      id: "irrational-power",
      field: "logic",
      tier: 1,
      theorem: String.raw`There are irrational numbers \(a\) and \(b\) such that \(a^b\) is rational.`,
      proofs: [
        {
          id: "power-nonconstructive",
          full: String.raw`Consider the number \(\sqrt2^{\sqrt2}\). Either it is rational or it is irrational. If it is rational, take \(a = b = \sqrt2\). If it is irrational, take \(a = \sqrt2^{\sqrt2}\) and \(b = \sqrt2\); then
\[ \begin{aligned} a^b &= \left(\sqrt2^{\sqrt2}\right)^{\sqrt2} = \sqrt2^{\sqrt2 \cdot \sqrt2} \\ &= \sqrt2^{\,2} = 2. \end{aligned} \]
In either case the required pair exists.`,
          steps: [
            String.raw`Consider \(\sqrt2^{\sqrt2}\).`,
            String.raw`If it is rational, use \(a = b = \sqrt2\).`,
            String.raw`If it is irrational, raise it to the power \(\sqrt2\) to get \(2\).`
          ],
          features: { depth: 1, unity: 0, explanation: 0, unmotivated: 1, surprise: 2, symmetry: 0, bruteforce: 0, length: 1, generality: 0 }
        },
        {
          id: "power-constructive",
          full: String.raw`Take \(a = \sqrt2\) and \(b = \log_2 9\). Then
\[ a^b = 2^{\frac12 \log_2 9} = 2^{\log_2 3} = 3, \]
which is rational. The number \(\sqrt2\) is irrational. And \(b\) is irrational: if \(\log_2 9 = \tfrac pq\) with positive integers \(p\) and \(q\), then \(2^p = 9^q\), which is impossible because the left side is even and the right side is odd.`,
          steps: [
            String.raw`Take \(a = \sqrt2\) and \(b = \log_2 9\).`,
            String.raw`Then \(a^b = 3\).`,
            String.raw`\(b\) is irrational, since \(2^p = 9^q\) is impossible by parity.`
          ],
          features: { depth: 0, unity: 0, explanation: 1, unmotivated: 1, surprise: 1, symmetry: 0, bruteforce: 1, length: 0, generality: 1 }
        }
      ]
    },
    {
      id: "fixed-cards",
      field: "probability",
      tier: 1,
      theorem: String.raw`Shuffle a deck of \(n \ge 1\) cards so that all \(n!\) orders are equally likely. The expected number of cards that end up in their original position is \(1\).`,
      proofs: [
        {
          id: "cards-indicators",
          full: String.raw`For each card \(i\), let \(X_i\) be \(1\) if card \(i\) ends up in its original position and \(0\) otherwise. By symmetry each card is equally likely to land in each of the \(n\) positions, so \(\Pr(X_i = 1) = \tfrac1n\) and \(E[X_i] = \tfrac1n\). The number of cards in their original position is \(X_1 + \cdots + X_n\), and expectation is additive, so its expected value is \(n \cdot \tfrac1n = 1\).`,
          steps: [
            String.raw`Write the count as a sum of indicators, one for each card.`,
            String.raw`Each card stays put with probability \(\tfrac1n\).`,
            String.raw`Add the expectations: \(n \cdot \tfrac1n = 1\).`
          ],
          features: { depth: 2, unity: 0, explanation: 1, unmotivated: 0, surprise: 1, symmetry: 1, bruteforce: 0, length: 0, generality: 2 }
        },
        {
          id: "cards-double-counting",
          full: String.raw`Count the pairs \((\sigma, i)\) in which \(\sigma\) is an order of the deck and card \(i\) is in its original position in \(\sigma\). For a fixed card \(i\), the orders that leave it in place are the orders of the other \(n - 1\) cards, so there are \((n-1)!\) of them; with \(n\) choices of \(i\), the total is \(n \cdot (n-1)! = n!\). Counted order by order instead, the same total is the sum, over all \(n!\) orders, of the number of cards left in place. So the average number of cards left in place, over all orders, is \(\tfrac{n!}{n!} = 1\), and this average is the expected value.`,
          steps: [
            String.raw`Count the pairs (order of the deck, card left in place).`,
            String.raw`Card by card, there are \(n \cdot (n-1)! = n!\) such pairs.`,
            String.raw`Order by order, the count is the total number of cards left in place, so the average is \(1\).`
          ],
          features: { depth: 1, unity: 1, explanation: 1, unmotivated: 1, surprise: 1, symmetry: 0, bruteforce: 0, length: 0, generality: 1 }
        }
      ]
    },
    {
      id: "knockout",
      field: "applied",
      tier: 1,
      theorem: String.raw`A knockout tournament is played in rounds: in each round the remaining players are paired off, one player sits out if their number is odd, and the loser of each game is eliminated. With \(n \ge 1\) players, the tournament ends after exactly \(n - 1\) games.`,
      proofs: [
        {
          id: "knockout-rounds",
          full: String.raw`We show, by strong induction on \(k\), that a tournament starting from \(k\) players ends after exactly \(k - 1\) games. With one player no game is played. With \(k \ge 2\) players, the first round has \(\lfloor k/2 \rfloor\) games, after which \(\lceil k/2 \rceil\) players remain, and \(\lceil k/2 \rceil < k\). By the induction hypothesis the rest of the tournament has \(\lceil k/2 \rceil - 1\) games, so the total is
\[ \lfloor k/2 \rfloor + \lceil k/2 \rceil - 1 = k - 1. \]`,
          steps: [
            String.raw`Use induction on the number of players.`,
            String.raw`A round with \(k\) players has \(\lfloor k/2 \rfloor\) games and leaves \(\lceil k/2 \rceil\) players.`,
            String.raw`\(\lfloor k/2 \rfloor + \left(\lceil k/2 \rceil - 1\right) = k - 1\).`
          ],
          features: { depth: 0, unity: 0, explanation: 0, unmotivated: 0, surprise: 0, symmetry: 0, bruteforce: 1, length: 0, generality: 0 }
        },
        {
          id: "knockout-eliminations",
          full: String.raw`Every game eliminates exactly one player. Every player except the eventual winner is eliminated, and only once. So the games correspond one to one with the eliminated players, and there are \(n - 1\) of them.`,
          steps: [
            String.raw`Each game eliminates exactly one player.`,
            String.raw`Everyone but the winner is eliminated exactly once.`,
            String.raw`So there are \(n - 1\) games.`
          ],
          features: { depth: 2, unity: 0, explanation: 2, unmotivated: 0, surprise: 2, symmetry: 0, bruteforce: 0, length: 0, generality: 2 }
        }
      ]
    },

    // ---------------- Level 2: calculus, linear algebra, a first proofs course ----------------

    {
      id: "eigenvectors",
      field: "algebra",
      tier: 2,
      theorem: String.raw`Let \(A\) be an \(n \times n\) matrix, and let \(v_1, \ldots, v_k\) be eigenvectors of \(A\) with distinct eigenvalues \(\lambda_1, \ldots, \lambda_k\). Then \(v_1, \ldots, v_k\) are linearly independent.`,
      proofs: [
        {
          id: "eigen-minimal",
          full: String.raw`Suppose not. Among all nontrivial linear relations among the \(v_i\), choose one, \(c_1 v_1 + \cdots + c_k v_k = 0\), with as few nonzero coefficients as possible. Since eigenvectors are nonzero, at least two coefficients are nonzero; say \(c_j \neq 0\). Apply \(A - \lambda_j I\) to the relation. Since \((A - \lambda_j I)v_i = (\lambda_i - \lambda_j)v_i\), this gives
\[ \sum_{i=1}^{k} c_i (\lambda_i - \lambda_j) v_i = 0. \]
The \(j\)-th coefficient is now \(0\), and every other coefficient \(c_i(\lambda_i - \lambda_j)\) is zero exactly when \(c_i\) is, because the eigenvalues are distinct. So this is a nontrivial relation with fewer nonzero coefficients, which contradicts the choice.`,
          steps: [
            String.raw`Take a nontrivial relation with the fewest nonzero terms.`,
            String.raw`Apply \(A - \lambda_j I\), for some \(j\) with \(c_j \neq 0\).`,
            String.raw`This removes the \(j\)-th term and keeps the others, giving a shorter relation.`
          ],
          features: { depth: 1, unity: 0, explanation: 1, unmotivated: 1, surprise: 1, symmetry: 0, bruteforce: 0, length: 1, generality: 1 }
        },
        {
          id: "eigen-polynomial",
          full: String.raw`Suppose \(c_1 v_1 + \cdots + c_k v_k = 0\), and fix \(j\). Let
\[ p_j(t) = \prod_{i \neq j} (t - \lambda_i). \]
For any polynomial \(p\), \(p(A)v_i = p(\lambda_i)v_i\), since \(A^m v_i = \lambda_i^m v_i\) for every \(m\). Applying \(p_j(A)\) to the relation therefore gives \(c_j\, p_j(\lambda_j)\, v_j = 0\), because \(p_j(\lambda_i) = 0\) for \(i \neq j\). Since the eigenvalues are distinct, \(p_j(\lambda_j) \neq 0\), and \(v_j \neq 0\), so \(c_j = 0\). This holds for every \(j\).`,
          steps: [
            String.raw`Build a polynomial \(p_j\) that vanishes at every eigenvalue except \(\lambda_j\).`,
            String.raw`\(p_j(A)\) sends every \(v_i\) with \(i \neq j\) to \(0\), and \(v_j\) to a nonzero multiple of itself.`,
            String.raw`So \(c_j = 0\), for each \(j\).`
          ],
          features: { depth: 2, unity: 1, explanation: 2, unmotivated: 1, surprise: 2, symmetry: 1, bruteforce: 0, length: 1, generality: 2 }
        }
      ]
    },
    {
      id: "fermat-little",
      field: "number-theory",
      tier: 2,
      theorem: String.raw`If \(p\) is prime and \(a\) is an integer not divisible by \(p\), then \(a^{p-1} \equiv 1 \pmod p\).`,
      proofs: [
        {
          id: "fermat-binomial",
          full: String.raw`We first show that \(a^p \equiv a \pmod p\) for every integer \(a \ge 0\), by induction on \(a\). For \(a = 0\) it is clear. For the inductive step,
\[ (a + 1)^p = a^p + \sum_{k=1}^{p-1} \binom{p}{k} a^k + 1, \]
and each \(\binom pk\) with \(0 < k < p\) is divisible by \(p\), since \(p\) divides \(p!\) but not \(k!\,(p-k)!\). So \((a + 1)^p \equiv a^p + 1 \equiv a + 1\). Every integer is congruent to some \(a \ge 0\), so \(a^p \equiv a\) holds for all integers. Finally, if \(p \nmid a\), then \(a\) has an inverse modulo \(p\), and multiplying \(a^p \equiv a\) by it gives \(a^{p-1} \equiv 1\).`,
          steps: [
            String.raw`Prove \(a^p \equiv a\) by induction on \(a\).`,
            String.raw`The middle binomial coefficients \(\binom pk\) are divisible by \(p\).`,
            String.raw`Cancel one factor of \(a\), which is invertible modulo \(p\).`
          ],
          features: { depth: 1, unity: 0, explanation: 0, unmotivated: 1, surprise: 0, symmetry: 0, bruteforce: 1, length: 1, generality: 1 }
        },
        {
          id: "fermat-permutation",
          full: String.raw`Consider the numbers \(a, 2a, 3a, \ldots, (p-1)a\). None is divisible by \(p\), and no two are congruent modulo \(p\): if \(ia \equiv ja\), then \(p\) divides \((i - j)a\), so \(p\) divides \(i - j\), and \(i = j\). So modulo \(p\) they are \(1, 2, \ldots, p - 1\) in some order. Multiplying them all together,
\[ a^{p-1}\,(p-1)! \equiv (p-1)! \pmod p. \]
Since \(p\) does not divide \((p-1)!\), we may cancel it, which leaves \(a^{p-1} \equiv 1\).`,
          steps: [
            String.raw`Multiplying by \(a\) permutes the nonzero residues modulo \(p\).`,
            String.raw`So the product of \(a, 2a, \ldots, (p-1)a\) is \((p-1)!\) modulo \(p\).`,
            String.raw`Cancel \((p-1)!\).`
          ],
          features: { depth: 2, unity: 0, explanation: 2, unmotivated: 1, surprise: 2, symmetry: 2, bruteforce: 0, length: 1, generality: 2 }
        }
      ]
    },
    {
      id: "medians",
      field: "geometry-topology",
      tier: 2,
      theorem: String.raw`The three medians of any triangle meet at a single point.`,
      proofs: [
        {
          id: "medians-vectors",
          full: String.raw`Represent points by vectors, and let \(G = \tfrac13(A + B + C)\). The midpoint of \(BC\) is \(M = \tfrac12(B + C)\), and
\[ G = \tfrac13 A + \tfrac23 M, \]
so \(G\) lies on the segment from \(A\) to \(M\), two-thirds of the way along it. That segment is the median from \(A\). The formula for \(G\) does not change when \(A\), \(B\) and \(C\) are permuted, so the same argument puts \(G\) on the other two medians.`,
          steps: [
            String.raw`Let \(G\) be the average of the three vertices.`,
            String.raw`\(G\) lies two-thirds of the way from \(A\) to the midpoint of \(BC\).`,
            String.raw`The formula is symmetric in the vertices, so \(G\) is on every median.`
          ],
          features: { depth: 1, unity: 1, explanation: 1, unmotivated: 1, surprise: 1, symmetry: 2, bruteforce: 1, length: 0, generality: 1 }
        },
        {
          id: "medians-affine",
          full: String.raw`There is an affine map \(T(x) = Lx + v\), with \(L\) invertible, that sends the triangle to an equilateral triangle, since an affine map can send any three non-collinear points to any other three. Affine maps send lines to lines and midpoints to midpoints, so \(T\) sends each median of the triangle to a median of the equilateral triangle; and since \(T\) is a bijection, three lines meet at a point exactly when their images do. In the equilateral triangle, each median is a line of symmetry. The center of the triangle is fixed by every symmetry, and the points fixed by a reflection are exactly those on its line, so the center lies on all three medians. Hence the medians of the original triangle meet at a point too.`,
          steps: [
            String.raw`Map the triangle to an equilateral one by an affine map.`,
            String.raw`Affine maps preserve lines, midpoints, and whether lines meet at a point.`,
            String.raw`In the equilateral triangle the medians are lines of symmetry, and all pass through the center.`
          ],
          features: { depth: 2, unity: 1, explanation: 2, unmotivated: 1, surprise: 2, symmetry: 2, bruteforce: 0, length: 1, generality: 2 }
        }
      ]
    },
    {
      id: "uncountable",
      field: "logic",
      tier: 2,
      theorem: String.raw`The real numbers cannot be listed in a sequence: for every sequence \(x_1, x_2, x_3, \ldots\) of real numbers, some real number is not in it.`,
      proofs: [
        {
          id: "uncountable-diagonal",
          full: String.raw`We build a number \(y\) between \(0\) and \(1\) that differs from every \(x_n\). For each \(n\), let \(e_n\) be the \(n\)-th digit after the decimal point of \(x_n\) if \(0 < x_n < 1\), using the expansion that does not end in repeating \(9\)s, and let \(e_n = 0\) otherwise. Let the \(n\)-th digit of \(y\) be \(5\) if \(e_n \neq 5\), and \(4\) if \(e_n = 5\). Then \(y\) lies in \((0, 1)\), and since its digits are all \(4\) or \(5\), this is its only decimal expansion. If \(y = x_n\) for some \(n\), then \(x_n\) is in \((0, 1)\) and its expansion is that of \(y\), so \(e_n\) would equal the \(n\)-th digit of \(y\), which by construction it does not. So \(y\) is not in the sequence.`,
          steps: [
            String.raw`Read the \(n\)-th digit of the \(n\)-th number.`,
            String.raw`Make the \(n\)-th digit of \(y\) different from it, using only 4s and 5s.`,
            String.raw`Then \(y\) differs from every number in the list.`
          ],
          features: { depth: 2, unity: 0, explanation: 2, unmotivated: 1, surprise: 2, symmetry: 0, bruteforce: 0, length: 1, generality: 2 }
        },
        {
          id: "uncountable-intervals",
          full: String.raw`Start with \(I_0 = [0, 1]\). Given a closed interval \(I_{n-1}\) of positive length, divide it into three closed thirds; the first and last thirds do not overlap, so at least one of them does not contain \(x_n\), and we let \(I_n\) be such a third. This gives nested closed intervals \(I_0 \supseteq I_1 \supseteq I_2 \supseteq \cdots\) with \(x_n \notin I_n\) for every \(n \ge 1\). By the nested interval property of the real numbers, some \(y\) lies in every \(I_n\). Then \(y \neq x_n\) for every \(n\), since \(y \in I_n\) and \(x_n \notin I_n\).`,
          steps: [
            String.raw`Choose nested closed intervals, the \(n\)-th one avoiding \(x_n\).`,
            String.raw`By completeness, some \(y\) lies in all of them.`,
            String.raw`So \(y\) avoids every \(x_n\).`
          ],
          features: { depth: 2, unity: 1, explanation: 1, unmotivated: 0, surprise: 1, symmetry: 0, bruteforce: 0, length: 1, generality: 1 }
        }
      ]
    },
    {
      id: "markov",
      field: "probability",
      tier: 2,
      theorem: String.raw`Let \(X\) be a random variable that takes finitely many values, all nonnegative, and let \(a > 0\). Then \(\Pr(X \ge a) \le \dfrac{E[X]}{a}\).`,
      proofs: [
        {
          id: "markov-sum",
          full: String.raw`Let \(x_1, \ldots, x_m\) be the values of \(X\), with probabilities \(p_1, \ldots, p_m\). Then
\[ \begin{aligned} E[X] &= \sum_{i} x_i p_i \\ &\ge \sum_{i \,:\, x_i \ge a} x_i p_i \\ &\ge \sum_{i \,:\, x_i \ge a} a\, p_i = a \Pr(X \ge a). \end{aligned} \]
The first inequality drops terms, which are nonnegative because each \(x_i \ge 0\), and the second uses \(x_i \ge a\) in the terms that remain. Dividing by \(a\) gives the result.`,
          steps: [
            String.raw`Write \(E[X]\) as a sum over the values of \(X\).`,
            String.raw`Drop the values below \(a\), then replace each remaining value by \(a\).`,
            String.raw`Divide by \(a\).`
          ],
          features: { depth: 0, unity: 0, explanation: 1, unmotivated: 0, surprise: 0, symmetry: 0, bruteforce: 1, length: 0, generality: 1 }
        },
        {
          id: "markov-comparison",
          full: String.raw`Let \(Y\) be the random variable that equals \(a\) when \(X \ge a\) and \(0\) otherwise. Then \(Y \le X\) in every outcome: when \(X \ge a\), \(Y = a \le X\), and otherwise \(Y = 0 \le X\). Expectation preserves inequalities, so
\[ a \Pr(X \ge a) = E[Y] \le E[X]. \]
Dividing by \(a\) gives the result.`,
          steps: [
            String.raw`Compare \(X\) with the variable that is \(a\) when \(X \ge a\) and \(0\) otherwise.`,
            String.raw`That variable is at most \(X\) in every outcome.`,
            String.raw`Take expectations and divide by \(a\).`
          ],
          features: { depth: 2, unity: 0, explanation: 2, unmotivated: 1, surprise: 1, symmetry: 0, bruteforce: 0, length: 0, generality: 2 }
        }
      ]
    },
    {
      id: "reflection",
      field: "applied",
      tier: 2,
      theorem: String.raw`Let \(A\) and \(B\) be points on the same side of a line \(\ell\). Among all paths that go straight from \(A\) to a point \(P\) on \(\ell\) and then straight to \(B\), there is exactly one shortest, and for it the segments \(PA\) and \(PB\) make equal angles with \(\ell\).`,
      proofs: [
        {
          id: "reflection-mirror",
          full: String.raw`Let \(B'\) be the reflection of \(B\) across \(\ell\). For every point \(P\) on \(\ell\), \(PB = PB'\), so the length of the path is \(AP + PB'\). By the triangle inequality this is at least \(AB'\), with equality exactly when \(P\) lies on the segment \(AB'\), which crosses \(\ell\) at a single point \(P_0\) because \(A\) and \(B'\) are on opposite sides of \(\ell\). So the path through \(P_0\) is the unique shortest one. At \(P_0\), the angle between \(P_0A\) and \(\ell\) equals the angle between \(P_0B'\) and \(\ell\), because they are vertical angles, and that equals the angle between \(P_0B\) and \(\ell\), because reflection preserves angles.`,
          steps: [
            String.raw`Reflect \(B\) across \(\ell\) to \(B'\); a path to \(B\) and the matching path to \(B'\) have the same length.`,
            String.raw`The shortest path to \(B'\) is the straight segment \(AB'\).`,
            String.raw`Where \(AB'\) crosses \(\ell\), vertical angles make the two angles equal.`
          ],
          features: { depth: 1, unity: 0, explanation: 2, unmotivated: 1, surprise: 2, symmetry: 2, bruteforce: 0, length: 1, generality: 2 }
        },
        {
          id: "reflection-calculus",
          full: String.raw`Put \(\ell\) on the \(x\)-axis, with \(A = (0, a)\) and \(B = (d, b)\), where \(a, b > 0\), and let \(P = (x, 0)\). The length of the path is
\[ \begin{aligned} f(x) &= \sqrt{x^2 + a^2} \\ &\quad + \sqrt{(d - x)^2 + b^2}, \end{aligned} \]
with derivatives
\[ \begin{aligned} f'(x) &= \frac{x}{\sqrt{x^2 + a^2}} \\ &\quad - \frac{d - x}{\sqrt{(d - x)^2 + b^2}}, \\ f''(x) &= \frac{a^2}{(x^2 + a^2)^{3/2}} \\ &\quad + \frac{b^2}{\left((d - x)^2 + b^2\right)^{3/2}}. \end{aligned} \]
Since \(f'' > 0\), \(f'\) is strictly increasing, and it tends to \(-2\) as \(x \to -\infty\) and to \(2\) as \(x \to \infty\), so it has exactly one zero \(x_0\), where \(f\) has its unique minimum. At \(x_0\),
\[ \frac{x_0}{|PA|} = \frac{d - x_0}{|PB|}. \]
The left side is the cosine of the angle between \(PA\) and the negative \(x\)-direction, and the right side is the cosine of the angle between \(PB\) and the positive \(x\)-direction, so the two angles are equal.`,
          steps: [
            String.raw`Write the length of the path as a function of the position of \(P\).`,
            String.raw`Its derivative is increasing and changes sign once, so there is exactly one minimum.`,
            String.raw`Setting the derivative to zero says that the two angles have equal cosines.`
          ],
          features: { depth: 1, unity: 1, explanation: 0, unmotivated: 0, surprise: 0, symmetry: 0, bruteforce: 2, length: 1, generality: 1 }
        }
      ]
    },

    // ---------------- Level 3: advanced undergraduate ----------------

    {
      id: "finite-domain",
      field: "algebra",
      tier: 3,
      theorem: String.raw`Every finite integral domain (a finite commutative ring with \(1 \neq 0\) and no zero divisors) is a field.`,
      proofs: [
        {
          id: "domain-injective",
          full: String.raw`Let \(R\) be a finite integral domain and \(a \neq 0\) an element of \(R\). The map \(x \mapsto ax\) from \(R\) to itself is injective: if \(ax = ay\), then \(a(x - y) = 0\), and since \(R\) has no zero divisors, \(x = y\). An injective map from a finite set to itself is surjective, so \(ax = 1\) for some \(x\). So every nonzero element has an inverse.`,
          steps: [
            String.raw`Multiplication by \(a \neq 0\) is injective, since there are no zero divisors.`,
            String.raw`On a finite set, injective implies surjective.`,
            String.raw`So \(1\) is a multiple of \(a\).`
          ],
          features: { depth: 2, unity: 1, explanation: 2, unmotivated: 0, surprise: 1, symmetry: 0, bruteforce: 0, length: 0, generality: 2 }
        },
        {
          id: "domain-powers",
          full: String.raw`Let \(a \neq 0\). Since \(R\) is finite, the powers \(a, a^2, a^3, \ldots\) cannot all be different, so \(a^i = a^j\) for some \(i < j\), and then \(a^i(a^{j-i} - 1) = 0\). As \(R\) has no zero divisors, \(a^i \neq 0\), so \(a^{j-i} = 1\). Hence \(a \cdot a^{j-i-1} = 1\), where \(a^0 = 1\), and \(a\) has an inverse.`,
          steps: [
            String.raw`The powers of \(a\) must repeat: \(a^i = a^j\) with \(i < j\).`,
            String.raw`Cancel \(a^i\), which is allowed in an integral domain.`,
            String.raw`So \(a^{j-i} = 1\), and \(a^{j-i-1}\) is the inverse of \(a\).`
          ],
          features: { depth: 1, unity: 0, explanation: 1, unmotivated: 0, surprise: 1, symmetry: 0, bruteforce: 0, length: 0, generality: 1 }
        }
      ]
    },
    {
      id: "bounded",
      field: "analysis",
      tier: 3,
      theorem: String.raw`Every continuous function \(f\colon [a, b] \to \mathbb{R}\) is bounded.`,
      proofs: [
        {
          id: "bounded-sequences",
          full: String.raw`Suppose \(f\) is unbounded. Then for each \(n\) there is \(x_n \in [a, b]\) with \(|f(x_n)| > n\). The sequence \((x_n)\) is bounded, so by the Bolzano–Weierstrass theorem it has a subsequence \((x_{n_k})\) converging to some \(c\), and \(c \in [a, b]\) because the interval is closed. By continuity, \(f(x_{n_k}) \to f(c)\), so the values \(f(x_{n_k})\) are bounded. But \(|f(x_{n_k})| > n_k \ge k\), so they are unbounded, a contradiction.`,
          steps: [
            String.raw`If \(f\) were unbounded, choose \(x_n\) with \(|f(x_n)| > n\).`,
            String.raw`Bolzano–Weierstrass gives a subsequence converging to some \(c \in [a, b]\).`,
            String.raw`Continuity at \(c\) makes those values bounded, a contradiction.`
          ],
          features: { depth: 2, unity: 0, explanation: 1, unmotivated: 0, surprise: 0, symmetry: 0, bruteforce: 0, length: 1, generality: 2 }
        },
        {
          id: "bounded-supremum",
          full: String.raw`Let \(S\) be the set of points \(t \in [a, b]\) such that \(f\) is bounded on \([a, t]\). It contains \(a\) and is bounded above by \(b\), so it has a supremum \(s \in [a, b]\). By continuity at \(s\), there is \(\delta > 0\) with \(|f(x)| < |f(s)| + 1\) for every \(x \in [a, b]\) with \(|x - s| < \delta\). Choose \(t \in S\) with \(t > s - \delta\), and let \(u = \min(s + \delta/2,\, b)\). Then \(f\) is bounded on \([a, t]\) because \(t \in S\), and on \([t, u]\) because every point there is within \(\delta\) of \(s\); so \(u \in S\), and therefore \(u \le s\). If \(s < b\), this contradicts \(u > s\); so \(s = b = u\), and \(b \in S\), which says that \(f\) is bounded on \([a, b]\).`,
          steps: [
            String.raw`Let \(s\) be the supremum of the points \(t\) for which \(f\) is bounded on \([a, t]\).`,
            String.raw`Continuity at \(s\) lets the boundedness extend a little past \(s\).`,
            String.raw`So \(s\) must be \(b\), and \(f\) is bounded on all of \([a, b]\).`
          ],
          features: { depth: 1, unity: 0, explanation: 1, unmotivated: 1, surprise: 1, symmetry: 0, bruteforce: 0, length: 1, generality: 2 }
        }
      ]
    },
    {
      id: "wilson",
      field: "number-theory",
      tier: 3,
      theorem: String.raw`If \(p\) is prime, then \((p-1)! \equiv -1 \pmod p\).`,
      proofs: [
        {
          id: "wilson-pairing",
          full: String.raw`For \(p = 2\), \(1! = 1 \equiv -1 \pmod 2\). Let \(p\) be odd. Each \(x \in \{1, \ldots, p - 1\}\) has a unique inverse modulo \(p\) in the same set. An element is its own inverse when \(x^2 \equiv 1\), that is, when \(p\) divides \((x - 1)(x + 1)\), which happens only for \(x = 1\) and \(x = p - 1\). The other \(p - 3\) elements split into pairs \(\{x, x^{-1}\}\), each with product \(1\). So \((p-1)! \equiv 1 \cdot (p - 1) \equiv -1 \pmod p\).`,
          steps: [
            String.raw`Pair each residue with its inverse modulo \(p\).`,
            String.raw`Only \(1\) and \(p - 1\) are their own inverses.`,
            String.raw`Each pair multiplies to \(1\), leaving \(1 \cdot (p - 1) \equiv -1\).`
          ],
          features: { depth: 1, unity: 0, explanation: 2, unmotivated: 0, surprise: 1, symmetry: 2, bruteforce: 0, length: 1, generality: 1 }
        },
        {
          id: "wilson-polynomial",
          full: String.raw`Work in the field \(\mathbb{F}_p\) of integers modulo \(p\). By Fermat's little theorem, each of \(1, 2, \ldots, p - 1\) is a root of \(x^{p-1} - 1\). A monic polynomial of degree \(p - 1\) over a field with \(p - 1\) distinct roots is the product of the corresponding linear factors, so
\[ \begin{aligned} &x^{p-1} - 1 \\ &\quad = (x - 1)(x - 2) \cdots \bigl(x - (p - 1)\bigr). \end{aligned} \]
Comparing constant terms gives \(-1 = (-1)^{p-1} (p-1)!\). For odd \(p\), \((-1)^{p-1} = 1\), so \((p-1)! \equiv -1\); for \(p = 2\), \(1! = 1 \equiv -1 \pmod 2\).`,
          steps: [
            String.raw`By Fermat's little theorem, every nonzero residue is a root of \(x^{p-1} - 1\).`,
            String.raw`So \(x^{p-1} - 1\) factors as \(\prod_{k=1}^{p-1} (x - k)\) over \(\mathbb{F}_p\).`,
            String.raw`Compare constant terms.`
          ],
          features: { depth: 2, unity: 1, explanation: 1, unmotivated: 1, surprise: 2, symmetry: 0, bruteforce: 0, length: 1, generality: 2 }
        }
      ]
    },
    {
      id: "erdos-szekeres",
      field: "combinatorics",
      tier: 3,
      theorem: String.raw`Every sequence of \(n^2 + 1\) distinct real numbers has an increasing subsequence of length \(n + 1\) or a decreasing subsequence of length \(n + 1\).`,
      proofs: [
        {
          id: "es-pairs",
          full: String.raw`Label each term \(a_k\) with the pair \((i_k, d_k)\), where \(i_k\) is the length of the longest increasing subsequence ending at \(a_k\) and \(d_k\) is the length of the longest decreasing one ending there. If \(k < l\) and \(a_k < a_l\), then putting \(a_l\) after an increasing subsequence ending at \(a_k\) shows that \(i_l > i_k\); if \(a_k > a_l\), the same argument shows that \(d_l > d_k\). So no two terms have the same label. If every \(i_k\) and every \(d_k\) were at most \(n\), there would be at most \(n^2\) labels for \(n^2 + 1\) terms, which is impossible. So some \(i_k\) or \(d_k\) is at least \(n + 1\).`,
          steps: [
            String.raw`Label each term with the lengths of the longest increasing and decreasing subsequences ending there.`,
            String.raw`Any two terms get different labels.`,
            String.raw`If all lengths were at most \(n\), there would be only \(n^2\) labels, too few.`
          ],
          features: { depth: 1, unity: 0, explanation: 1, unmotivated: 1, surprise: 1, symmetry: 1, bruteforce: 0, length: 1, generality: 1 }
        },
        {
          id: "es-single-label",
          full: String.raw`For each term \(a_k\), let \(L_k\) be the length of the longest increasing subsequence that starts at \(a_k\). If some \(L_k \ge n + 1\), we are done. Otherwise each \(L_k\) is one of \(1, \ldots, n\), and since there are \(n^2 + 1\) terms, some value is shared by at least \(n + 1\) terms \(a_{k_1}, a_{k_2}, \ldots, a_{k_{n+1}}\), with \(k_1 < k_2 < \cdots < k_{n+1}\). These terms decrease: if \(a_{k_j} < a_{k_{j+1}}\), then putting \(a_{k_j}\) in front of the longest increasing subsequence starting at \(a_{k_{j+1}}\) would give \(L_{k_j} > L_{k_{j+1}}\). So they form a decreasing subsequence of length \(n + 1\).`,
          steps: [
            String.raw`Label each term by the length of the longest increasing subsequence starting there.`,
            String.raw`If no label exceeds \(n\), some \(n + 1\) terms share a label.`,
            String.raw`Terms with the same label must decrease.`
          ],
          features: { depth: 1, unity: 0, explanation: 1, unmotivated: 0, surprise: 2, symmetry: 0, bruteforce: 0, length: 1, generality: 1 }
        }
      ]
    },
    {
      id: "circle-interval",
      field: "geometry-topology",
      tier: 3,
      theorem: String.raw`The circle \(S^1 = \{(x, y) : x^2 + y^2 = 1\}\) is not homeomorphic to the interval \([0, 1]\).`,
      proofs: [
        {
          id: "circle-cut-point",
          full: String.raw`Suppose \(h\colon S^1 \to [0, 1]\) is a homeomorphism, and let \(q = h^{-1}(\tfrac12)\). Removing a point from the circle leaves a connected space, since \(S^1 \setminus \{q\}\) is the image of an open interval under \(t \mapsto (\cos t, \sin t)\). Its image under \(h\) is \([0, 1] \setminus \{\tfrac12\}\), which is disconnected, being the union of the disjoint nonempty open sets \([0, \tfrac12)\) and \((\tfrac12, 1]\). But a continuous image of a connected space is connected, a contradiction.`,
          steps: [
            String.raw`Removing any point leaves the circle connected.`,
            String.raw`Removing \(\tfrac12\) disconnects the interval.`,
            String.raw`A homeomorphism would carry the first fact to the opposite of the second.`
          ],
          features: { depth: 2, unity: 0, explanation: 2, unmotivated: 0, surprise: 1, symmetry: 0, bruteforce: 0, length: 0, generality: 2 }
        },
        {
          id: "circle-antipodes",
          full: String.raw`We show more: there is no continuous injective map \(h\colon S^1 \to \mathbb{R}\). Given such an \(h\), let \(g(z) = h(z) - h(-z)\), where \(-z\) is the point opposite \(z\); then \(g\) is continuous and \(g(-z) = -g(z)\). Pick any \(z_0\). Either \(g(z_0) = 0\), or \(g(z_0)\) and \(g(-z_0)\) have opposite signs, and then, by the intermediate value theorem applied along a half of the circle from \(z_0\) to \(-z_0\), \(g\) vanishes somewhere. In either case \(h(z) = h(-z)\) for some \(z\), although \(z \neq -z\), which contradicts injectivity. In particular, \(S^1\) is not homeomorphic to \([0, 1]\), or to any subset of \(\mathbb{R}\).`,
          steps: [
            String.raw`Compare \(h\) at opposite points: let \(g(z) = h(z) - h(-z)\).`,
            String.raw`\(g\) changes sign between \(z\) and \(-z\), so it vanishes somewhere.`,
            String.raw`So \(h\) takes the same value at two opposite points, and is not injective.`
          ],
          features: { depth: 2, unity: 1, explanation: 1, unmotivated: 1, surprise: 2, symmetry: 2, bruteforce: 0, length: 1, generality: 2 }
        }
      ]
    },
    {
      id: "schroeder-bernstein",
      field: "logic",
      tier: 3,
      theorem: String.raw`If there are injective maps \(f\colon A \to B\) and \(g\colon B \to A\), then there is a bijection between \(A\) and \(B\).`,
      proofs: [
        {
          id: "sb-iteration",
          full: String.raw`Let \(C_0 = A \setminus g(B)\), let \(C_{n+1} = g(f(C_n))\), and let \(C = C_0 \cup C_1 \cup C_2 \cup \cdots\). Define \(h\colon A \to B\) by \(h(x) = f(x)\) for \(x \in C\) and \(h(x) = g^{-1}(x)\) for \(x \notin C\); the second case makes sense because every \(x \notin C\) lies outside \(C_0\), hence in \(g(B)\). The map \(h\) is injective: \(f\) and \(g^{-1}\) are each injective, and if \(f(c) = g^{-1}(x)\) with \(c \in C_n\) and \(x \notin C\), then \(x = g(f(c)) \in C_{n+1} \subseteq C\), which is impossible. The map \(h\) is surjective: given \(y \in B\), if \(y \in f(C)\) we are done; otherwise \(g(y) \notin C\), because \(g(y) \notin C_0\), and \(g(y) \in C_{n+1} = g(f(C_n))\) would give \(y \in f(C_n)\) by injectivity of \(g\). So \(h(g(y)) = y\).`,
          steps: [
            String.raw`Build \(C\) from the points of \(A\) outside \(g(B)\) by repeatedly applying \(g \circ f\).`,
            String.raw`Use \(f\) on \(C\) and \(g^{-1}\) off \(C\).`,
            String.raw`Check that the two pieces fit together into a bijection.`
          ],
          features: { depth: 1, unity: 0, explanation: 1, unmotivated: 1, surprise: 1, symmetry: 0, bruteforce: 1, length: 1, generality: 1 }
        },
        {
          id: "sb-fixed-point",
          full: String.raw`For \(X \subseteq A\), let \(\Phi(X) = A \setminus g\bigl(B \setminus f(X)\bigr)\). If \(X \subseteq Y\), then \(B \setminus f(Y) \subseteq B \setminus f(X)\), so \(\Phi(X) \subseteq \Phi(Y)\). Let \(C\) be the union of all sets \(X\) with \(X \subseteq \Phi(X)\). Each such \(X\) satisfies \(X \subseteq \Phi(X) \subseteq \Phi(C)\), so \(C \subseteq \Phi(C)\); then \(\Phi(C) \subseteq \Phi(\Phi(C))\), so \(\Phi(C)\) is one of the sets in the union, and \(\Phi(C) \subseteq C\). Hence \(C = \Phi(C)\), which says that \(A \setminus C = g\bigl(B \setminus f(C)\bigr)\). So \(f\) maps \(C\) bijectively onto \(f(C)\), \(g\) maps \(B \setminus f(C)\) bijectively onto \(A \setminus C\), and these combine into a bijection \(A \to B\) equal to \(f\) on \(C\) and to \(g^{-1}\) on \(A \setminus C\).`,
          steps: [
            String.raw`Define a set operation \(\Phi\) on subsets of \(A\) that preserves inclusion.`,
            String.raw`The union of all \(X\) with \(X \subseteq \Phi(X)\) is a fixed point \(C = \Phi(C)\).`,
            String.raw`The fixed point splits \(A\) into a part handled by \(f\) and a part handled by \(g^{-1}\).`
          ],
          features: { depth: 2, unity: 1, explanation: 1, unmotivated: 2, surprise: 2, symmetry: 0, bruteforce: 0, length: 1, generality: 2 }
        }
      ]
    },
    {
      id: "poisson-sum",
      field: "probability",
      tier: 3,
      theorem: String.raw`If \(X\) and \(Y\) are independent Poisson random variables with means \(\lambda\) and \(\mu\), then \(X + Y\) is Poisson with mean \(\lambda + \mu\).`,
      proofs: [
        {
          id: "poisson-convolution",
          full: String.raw`For each integer \(n \ge 0\), independence gives
\[ \begin{aligned} &\Pr(X + Y = n) \\ &\quad = \sum_{k=0}^{n} \Pr(X = k)\Pr(Y = n - k) \\ &\quad = \sum_{k=0}^{n} \frac{e^{-\lambda}\lambda^k}{k!} \cdot \frac{e^{-\mu}\mu^{n-k}}{(n-k)!}. \end{aligned} \]
Multiplying and dividing by \(n!\), this is
\[ \frac{e^{-(\lambda + \mu)}}{n!} \sum_{k=0}^{n} \binom{n}{k} \lambda^k \mu^{n-k}, \]
which by the binomial theorem equals
\[ \frac{e^{-(\lambda + \mu)} (\lambda + \mu)^n}{n!}, \]
the Poisson probability of \(n\) with mean \(\lambda + \mu\).`,
          steps: [
            String.raw`Write \(\Pr(X + Y = n)\) as a sum over \(k\), using independence.`,
            String.raw`Pull out \(e^{-(\lambda + \mu)}/n!\).`,
            String.raw`The binomial theorem collapses the sum to \((\lambda + \mu)^n\).`
          ],
          features: { depth: 0, unity: 0, explanation: 0, unmotivated: 0, surprise: 1, symmetry: 0, bruteforce: 2, length: 0, generality: 0 }
        },
        {
          id: "poisson-generating",
          full: String.raw`The generating function of a Poisson variable with mean \(\lambda\) is
\[ \begin{aligned} E\bigl[s^X\bigr] &= \sum_{k \ge 0} \frac{e^{-\lambda}\lambda^k}{k!}\, s^k \\ &= e^{\lambda(s - 1)}. \end{aligned} \]
Because \(X\) and \(Y\) are independent, so are \(s^X\) and \(s^Y\), and
\[ \begin{aligned} E\bigl[s^{X + Y}\bigr] &= E\bigl[s^X\bigr]\, E\bigl[s^Y\bigr] \\ &= e^{\lambda(s - 1)}\, e^{\mu(s - 1)} \\ &= e^{(\lambda + \mu)(s - 1)}. \end{aligned} \]
This is the generating function of a Poisson variable with mean \(\lambda + \mu\), and a power series determines its coefficients, so \(X + Y\) has that distribution.`,
          steps: [
            String.raw`The Poisson generating function is \(e^{\lambda(s - 1)}\).`,
            String.raw`Independence turns the sum into a product of generating functions.`,
            String.raw`The product is the Poisson generating function with mean \(\lambda + \mu\).`
          ],
          features: { depth: 2, unity: 1, explanation: 2, unmotivated: 1, surprise: 1, symmetry: 0, bruteforce: 0, length: 0, generality: 2 }
        }
      ]
    },
    {
      id: "least-squares",
      field: "applied",
      tier: 3,
      theorem: String.raw`Let \(A\) be a real \(m \times n\) matrix and \(b \in \mathbb{R}^m\). A vector \(\hat x\) minimizes \(\lVert Ax - b \rVert\) over all \(x \in \mathbb{R}^n\) if and only if \(A^{\mathsf T} A \hat x = A^{\mathsf T} b\).`,
      proofs: [
        {
          id: "lsq-calculus",
          full: String.raw`Minimizing \(\lVert Ax - b \rVert\) is the same as minimizing
\[ \begin{aligned} f(x) &= \lVert Ax - b \rVert^2 \\ &= x^{\mathsf T} A^{\mathsf T} A x - 2\, b^{\mathsf T} A x + b^{\mathsf T} b. \end{aligned} \]
Its gradient is \(\nabla f(x) = 2A^{\mathsf T} A x - 2A^{\mathsf T} b\), and its Hessian is \(2A^{\mathsf T} A\), which is positive semidefinite because \(y^{\mathsf T} A^{\mathsf T} A y = \lVert Ay \rVert^2 \ge 0\). So \(f\) is convex, and a differentiable convex function attains its minimum exactly at the points where its gradient vanishes, that is, where \(A^{\mathsf T} A \hat x = A^{\mathsf T} b\).`,
          steps: [
            String.raw`Expand \(\lVert Ax - b \rVert^2\) as a quadratic in \(x\).`,
            String.raw`Its Hessian \(2A^{\mathsf T} A\) is positive semidefinite, so it is convex.`,
            String.raw`A convex function is minimized exactly where its gradient \(2A^{\mathsf T}(Ax - b)\) vanishes.`
          ],
          features: { depth: 1, unity: 1, explanation: 0, unmotivated: 0, surprise: 0, symmetry: 0, bruteforce: 1, length: 0, generality: 1 }
        },
        {
          id: "lsq-orthogonality",
          full: String.raw`Write \(r = A\hat x - b\). For any \(x\), \(Ax - b = A(x - \hat x) + r\), so
\[ \begin{aligned} \lVert Ax - b \rVert^2 &= \lVert A(x - \hat x) \rVert^2 \\ &\quad + 2\,\bigl(A(x - \hat x)\bigr) \cdot r \\ &\quad + \lVert r \rVert^2. \end{aligned} \]
If \(A^{\mathsf T} r = 0\), then \((Ay) \cdot r = y \cdot A^{\mathsf T} r = 0\) for every \(y\), the middle term vanishes, and \(\lVert Ax - b \rVert^2 \ge \lVert r \rVert^2\); so \(\hat x\) is a minimizer. Conversely, if \(\hat x\) is a minimizer, take \(x = \hat x + t y\): the quantity \(t^2 \lVert Ay \rVert^2 + 2t\,(Ay) \cdot r\) must be nonnegative for every real \(t\), which forces \((Ay) \cdot r = 0\), so \(y \cdot A^{\mathsf T} r = 0\) for every \(y\), and \(A^{\mathsf T} r = 0\). Since \(A^{\mathsf T} r = A^{\mathsf T} A \hat x - A^{\mathsf T} b\), this proves the claim.`,
          steps: [
            String.raw`Split \(Ax - b\) into \(A(x - \hat x)\) plus the residual \(r = A\hat x - b\).`,
            String.raw`The equation \(A^{\mathsf T} A \hat x = A^{\mathsf T} b\) says exactly that \(r\) is perpendicular to every \(Ay\).`,
            String.raw`Pythagoras then shows \(\hat x\) is best; moving \(\hat x\) along a line gives the converse.`
          ],
          features: { depth: 2, unity: 1, explanation: 2, unmotivated: 0, surprise: 1, symmetry: 0, bruteforce: 0, length: 1, generality: 2 }
        }
      ]
    }
  ]
};
