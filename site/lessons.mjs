export const goals = {
  balanced: 'Whole unit',
  equations: 'Solve equations',
  graphs: 'Read graphs',
  systems: 'Compare plans',
};

// Order is the syllabus order. Each tuple ends with an offline self-check.
const syllabus = [
  ['integers', 'Foundations', 'Signed numbers', [], 2, 'Add by moving along a number line. Positive numbers move right. Negative numbers move left.', 'Start at −3 and move 5 steps right. You land at 2. A negative number times a negative number is positive.', 'What is −4 + 11?', '7'],
  ['combine', 'Foundations', 'Like terms', ['integers'], 3, 'Only add coefficients when terms have the same variable and exponent.', '3x + 2x − 4 = 5x − 4. The constant −4 stays separate from the x terms.', 'Simplify 7x − 2x + 1.', '5x + 1'],
  ['distribute', 'Foundations', 'Distribute a factor', ['combine'], 3, 'Multiply every term inside the parentheses by the factor outside.', '−2(x − 3) = −2x + 6. The signs change because −2 multiplies both x and −3.', 'Expand 3(2x − 4).', '6x − 12'],
  ['balance', 'Equations', 'Keep equations balanced', ['integers'], 4, 'An equation stays true when you apply the same reversible operation to both sides.', 'For x + 8 = 12, subtract 8 from both sides to get x = 4. Substitute 4 into the original to check.', 'Solve x − 5 = 9.', 'x = 14'],
  ['multistep', 'Equations', 'Solve a multi-step equation', ['distribute', 'balance'], 6, 'Expand parentheses, collect like terms, and then isolate the variable using inverse operations.', '2(x + 3) = 14 becomes 2x + 6 = 14. Subtract 6, then divide by 2 to get x = 4.', 'Solve 3(x − 2) + 4 = 19.', 'x = 7'],
  ['inequalities', 'Equations', 'Solve an inequality', ['balance'], 3, 'Apply the same operation to both sides. Reverse the inequality when you multiply or divide by a negative.', '−2x < 6 becomes x > −3. Try x = 0 in both inequalities to check the direction.', 'Solve −4x ≥ 20.', 'x ≤ −5'],
  ['coordinates', 'Graphs', 'Read coordinate pairs', ['integers'], 3, 'Read a point as (x, y). Move horizontally by x, then vertically by y.', 'For (−2, 3), move two units left of the origin, then three units up. The point is in quadrant II.', 'Which quadrant contains (3, −2)?', 'Quadrant IV'],
  ['rate', 'Graphs', 'Calculate slope', ['coordinates'], 5, 'Slope measures vertical change divided by horizontal change. Subtract coordinates in the same order.', 'From (1, 2) to (4, 8), vertical change is 6 and horizontal change is 3. The slope is 2. If horizontal change is zero, slope is undefined.', 'Find the slope from (1, 8) to (4, 2).', '−2'],
  ['line', 'Graphs', 'Write an equation of a line', ['rate', 'balance'], 6, 'In y = mx + b, m is the slope and b is the y-intercept. Substitute a point to find b when you know m.', 'A line of slope 3 through (2, 9) gives 9 = 3(2) + b, so b = 3 and y = 3x + 3.', 'Find the line of slope 2 through (4, 11).', 'y = 2x + 3'],
  ['interpret', 'Graphs', 'Interpret rate and starting value', ['line'], 5, 'The slope gives change per unit of x. The intercept is the starting value when x = 0. Include units in both interpretations.', 'In C = 4h + 6, a machine costs $6 to start and $4 per hour. After 3 hours the total is $18.', 'In D = 2t + 10, with D in kilometers and t in hours, what does 2 represent?', '2 kilometers per hour'],
  ['substitute', 'Systems', 'Solve by substitution', ['multistep', 'line'], 6, 'If two formulas both equal y, set the right sides equal, solve for x, and substitute back to get y.', 'For y = 2x + 1 and y = x + 5, set 2x + 1 = x + 5. Then x = 4 and y = 9. Both equations give the same y.', 'Where do y = 3x and y = x + 8 meet?', '(4, 12)'],
  ['eliminate', 'Systems', 'Solve by elimination', ['multistep', 'coordinates'], 4, 'Add or subtract equations to cancel a variable. Multiply an entire equation first if the coefficients do not yet match.', 'For x + y = 9 and x − y = 1, add the rows to get 2x = 10, so x = 5 and y = 4.', 'Solve x + y = 10 and x − y = 4.', 'x = 7, y = 3'],
  ['parallel', 'Systems', 'Predict how many intersections', ['line'], 4, 'For lines written as y = mx + b, different slopes meet once. Equal slopes with different intercepts never meet. Identical lines overlap everywhere.', 'y = 3x + 2 and y = 3x − 7 both rise by three for each step right. Their vertical gap stays constant.', 'How many solutions do y = 4x + 2 and y = 4x − 1 have?', 'Zero'],
  ['plans', 'Systems', 'Find the break-even point', ['substitute', 'interpret'], 8, 'Write a line for each plan. Solve for the intersection, then compare a value on either side of it to decide which plan is cheaper.', 'Plan A costs $10 plus $2 per lesson. Plan B costs $4 plus $3 per lesson. Set 10 + 2x = 4 + 3x to find six lessons at $22. At seven lessons, A costs $24 and B costs $25.', 'Plan A costs 12 + 2x dollars. Plan B costs 4 + 4x dollars. When do they cost the same?', 'At 4 lessons, both cost $20'],
];

export const originalCount = syllabus.length;
syllabus.push(
  ['clear', 'Equations', 'Clear denominators', ['multistep'], 4, 'Multiply every term on both sides by a common denominator.', 'For x/3 + 1/2 = 5/6, multiply every term by 6. You get 2x + 3 = 5, so x = 1.', 'Solve x/4 + 1/2 = 2.', 'x = 6'],
  ['table', 'Graphs', 'Build a table of values', ['line'], 4, 'Choose x-values, substitute each into the equation, and record the matching y-values.', 'For y = 2x + 1, x-values −1, 0, and 1 give y-values −1, 1, and 3. Each row describes a point on the line.', 'For y = 3x − 2, find y when x is 2.', 'y = 4'],
  ['intercepts', 'Graphs', 'Find both intercepts', ['line', 'multistep'], 4, 'Set y = 0 to find x-intercepts and x = 0 to find the y-intercept. A horizontal line may have no x-intercepts or lie along the x-axis.', 'For y = 2x − 6, substitute x = 0 to get (0, −6). Set y = 0 and solve 2x = 6 to get (3, 0).', 'Find the intercepts of y = 4x − 8.', 'x-intercept (2, 0). y-intercept (0, −8).'],
  ['graph-system', 'Systems', 'Check an intersection from a table', ['table', 'parallel'], 5, 'A row where both equations give the same y shows a shared point. A short table can miss an intersection between rows.', 'At x = 2, y = 2x + 1 and y = 3x − 1 both give y = 5. Substitute (2, 5) to verify the intersection in both equations.', 'Check whether (3, 7) solves y = 2x + 1 and y = x + 4.', 'Yes. At x = 3, both formulas give 7.'],
  ['plan-choice', 'Systems', 'Account for a whole-number limit', ['plans', 'inequalities'], 5, 'A calculated threshold may be fractional. Read the inequality before deciding which whole number works.', 'A costs 12 + 2x. B costs 3 + 4x. A is cheaper when 12 + 2x < 3 + 4x, so x > 4.5. Five is the first qualifying whole number.', 'For A = 15 + 2x and B = 4 + 4x, how many whole visits are needed before A is cheaper?', 'Six visits. A is cheaper for x > 5.5.'],
);

export const lessons = syllabus.map(([id, unit, title, prerequisites, value, concept, example, question, answer]) => ({
  id, unit, title, prerequisites, value, concept, example, question, answer,
}));

const priority = { equations: 'Equations', graphs: 'Graphs', systems: 'Systems', rates: 'Rates', percent: 'Percents', applied: 'Applications', area: 'Area', apply: 'Apply', summarize: 'Summarize', compare: 'Compare', predict: 'Predict' };
export const scoreLesson = (lesson, goal, multiplier = 3) => lesson.value * (lesson.unit === priority[goal] ? multiplier : 1);
export const targets = { equations: 'multistep', graphs: 'line', systems: 'plans' };

export const rateTable = {
  caption: 'Cost of each plan in dollars',
  headers: ['Lessons', 'Plan A', 'Plan B'],
  rows: [[5, '$20', '$19'], [6, '$22', '$22'], [7, '$24', '$25']],
};

const proportionLessons = [
  ['fractions', 'Foundations', 'Find equivalent fractions', [], 3, 'Multiply or divide the numerator and denominator by the same nonzero number.', 'Multiply both parts of 2/3 by 4 to get 8/12. They represent the same share.', 'Which fraction equals 3/5?', '9/15. Multiply both parts by 3.', ['6/15', '9/15', '9/10'], 1],
  ['ratios', 'Foundations', 'Read a ratio in order', ['fractions'], 4, 'A ratio compares quantities in a stated order. Preserve the labels when writing a fraction or using a colon.', 'If there are 2 red tiles and 5 blue tiles, red to blue is 2:5. Red to all tiles is 2:7.', 'A mix uses 3 cups of oats and 2 cups of nuts. What is the oats-to-nuts ratio?', '3:2, because oats are listed first.', ['2:3', '3:5', '3:2'], 2],
  ['unit-rate', 'Rates', 'Calculate a unit rate', ['ratios'], 5, 'Divide the first quantity by the second to find how much goes with one unit.', 'Five notebooks cost $15, so the unit rate is $15 ÷ 5 = $3 per notebook.', 'Four granola bars cost $6. What is the price per bar?', '$1.50 per bar. Divide 6 by 4.', ['$1.50', '$2', '$2.50'], 0],
  ['scale', 'Rates', 'Scale a recipe', ['ratios'], 6, 'Find the scale factor by dividing the new serving count by the original. Multiply each ingredient by that same factor.', 'Going from 4 to 10 servings means multiplying by 2.5. If the original uses 2 cups of flour, use 5 cups.', 'A recipe serves 6 and uses 3 cups of rice. How much rice is needed for 15 servings?', '7.5 cups. Multiply 3 by 15 ÷ 6.', ['5 cups', '6 cups', '7.5 cups'], 2],
  ['best-buy', 'Rates', 'Compare two unit prices', ['unit-rate'], 8, 'Convert both offers to the same unit before comparing. A lower unit price means less cost for the same quantity.', 'An 8-ounce pack at $4 is $0.50 per ounce. An 18-ounce pack at $8.10 is $0.45 per ounce.', 'Which costs less per ounce, 10 ounces for $6 or 15 ounces for $8.25?', 'The 15-ounce pack costs $0.55 per ounce. The 10-ounce pack costs $0.60.', ['10 ounces for $6', '15 ounces for $8.25', 'Same unit price'], 1],
  ['hundred', 'Percents', 'Convert a percent to a decimal', ['fractions'], 4, 'Percent means per hundred. Divide the percent by 100 to get its decimal form.', '37% means 37/100, or 0.37. A percent above 100 becomes a decimal greater than one.', 'Write 8% as a decimal.', '0.08. Divide 8 by 100.', ['0.8', '0.08', '0.008'], 1],
  ['portion', 'Percents', 'Find a percent of an amount', ['hundred'], 5, 'Write the percent as a decimal and multiply by the whole amount.', 'Thirty percent of 80 is 0.30 × 80 = 24.', 'What is 15% of 60?', '9. Multiply 0.15 by 60.', ['4', '9', '15'], 1],
  ['discount', 'Percents', 'Calculate a sale price', ['portion'], 8, 'Find the discount amount and subtract it from the original price.', 'A 25% discount on $40 takes off $10, leaving a $30 sale price.', 'What is the sale price of a $36 item at 20% off?', '$28.80. The discount is $7.20.', ['$7.20', '$27.00', '$28.80'], 2],
  ['change', 'Percents', 'Calculate percent change', ['hundred', 'unit-rate'], 5, 'For a positive original amount, divide the absolute change by the original amount, then multiply by 100. State whether it increased or decreased.', 'A drop from 40 to 30 is a decrease of 10. The decrease is 10 ÷ 40 = 25%.', 'A cost rises from $20 to $26. What is the percent increase?', '30%. Divide the increase of 6 by the original 20.', ['6%', '23%', '30%'], 2],
  ['compare-sale', 'Applications', 'Compare sale prices per unit', ['best-buy', 'discount'], 9, 'Apply each discount before comparing the prices per unit.', 'Ten ounces reduced from $8 by 25% costs $6, or $0.60 per ounce. Twelve ounces for $6.60 costs $0.55 per ounce.', 'Which is cheaper per ounce, 8 ounces at $6 with 20% off or 12 ounces at $6.60?', 'The 12-ounce pack. It costs $0.55 per ounce, versus $0.60 after the discount on the 8-ounce pack.', ['8-ounce pack', '12-ounce pack', 'They have the same unit price'], 1],
].map(([id, unit, title, prerequisites, value, concept, example, question, answer, choices, correct]) => ({
  id, unit, title, prerequisites, value, concept, example, question, answer, quiz: { choices, correct },
}));

Object.assign(lessons.find(({ id }) => id === 'plans'), {
  quiz: { choices: ['3 lessons', '4 lessons', '6 lessons'], correct: 1 },
  table: rateTable,
});

const geometryLessons = [
  ['perimeter', 'Measure', 'Walk around a rectangle', [], 3, 'Perimeter is the distance around a shape. Add all four side lengths, or double the sum of length and width.', 'A 4 m by 3 m garden has perimeter 4 + 3 + 4 + 3 = 14 m.', 'What is the perimeter of a 6 m by 2 m rectangle?', '16 m. Add 6 + 2 + 6 + 2.', ['8 m', '12 m', '16 m'], 2],
  ['rect-area', 'Area', 'Cover a rectangle', ['perimeter'], 5, 'Area counts square units inside a shape. Multiply the rectangle’s length by its width.', 'A 4 m by 3 m garden covers 4 × 3 = 12 square meters. Perimeter and area measure different things.', 'What is the area of a 7 m by 5 m rectangle?', '35 square meters. Multiply 7 by 5.', ['12 square meters', '24 square meters', '35 square meters'], 2],
  ['cutout', 'Area', 'Subtract a cut-out', ['rect-area'], 6, 'For a rectangular region with a rectangular cut-out, subtract the missing area from the full rectangle.', 'A 6 m by 4 m floor is 24 square meters. A 2 m by 1 m cut-out removes 2, leaving 22 square meters.', 'An 8 m by 5 m floor has a 3 m by 2 m cut-out. What area remains?', '34 square meters. Compute 8 × 5 − 3 × 2 = 40 − 6.', ['34 square meters', '37 square meters', '46 square meters'], 0],
  ['triangle', 'Area', 'Find a triangle’s area', ['rect-area'], 5, 'A triangle’s area is half its base times its perpendicular height.', 'A triangle with base 8 cm and height 5 cm has area (8 × 5) ÷ 2 = 20 square centimeters.', 'What is the area when the base is 10 cm and the perpendicular height is 6 cm?', '30 square centimeters. Half of 10 × 6 is 30.', ['16 square centimeters', '30 square centimeters', '60 square centimeters'], 1],
  ['scale-plan', 'Apply', 'Read a scale drawing', ['rect-area'], 7, 'A scale tells you how much real distance one drawing unit represents. Multiply before finding real area.', 'At 1 cm = 2 m, a drawn 4 cm by 3 cm room is really 8 m by 6 m, so its floor area is 48 square meters.', 'At 1 cm = 2 m, how long is a wall drawn 3.5 cm long?', '7 m. Multiply 3.5 by 2.', ['1.75 m', '5.5 m', '7 m'], 2],
].map(([id, unit, title, prerequisites, value, concept, example, question, answer, choices, correct]) => ({ id, unit, title, prerequisites, value, concept, example, question, answer, quiz: { choices, correct } }));

const dataLessons = [
  ['frequency', 'Collect', 'Read a frequency table', [], 3, 'A frequency tells how many times a value or category appears. Add the frequencies to find the total.', 'A class records 2 cats, 5 dogs, and 3 fish. There are 10 responses in all.', 'What fraction of those 10 responses are dogs?', '5/10, or 1/2. Five of the ten responses are dogs.', ['2/10', '5/10', '7/10'], 1],
  ['mean', 'Summarize', 'Find the mean', ['frequency'], 5, 'The mean is the total of the values divided by the number of values.', 'For 4, 6, and 8, the total is 18. Divide by 3 to get a mean of 6.', 'What is the mean of 3, 7, and 8?', '6. The total is 18, and there are three values.', ['5', '6', '8'], 1],
  ['median', 'Summarize', 'Find the middle value', ['frequency'], 5, 'Order the values first. The median is the middle value, or the mean of the two middle values when there is an even count.', 'The ordered values 2, 4, 9 have median 4. For 2, 4, 8, 10, the median is (4 + 8) ÷ 2 = 6.', 'What is the median of 3, 5, 7, and 11?', '6. Average the two middle values: (5 + 7) ÷ 2.', ['5', '6', '7'], 1],
  ['range', 'Compare', 'Measure the spread', ['frequency'], 4, 'The range is the largest value minus the smallest value.', 'For 4, 6, and 8, the range is 8 − 4 = 4.', 'What is the range of 2, 9, and 12?', '10. Subtract the smallest value, 2, from the largest, 12.', ['7', '10', '14'], 1],
  ['two-sets', 'Compare', 'Compare two data sets', ['mean', 'median', 'range'], 7, 'Two sets can share a mean but differ in spread. Compare both the center and the range.', 'Set A is 4, 6, 8; set B is 1, 6, 11. Both have mean 6, but B has range 10 instead of 4.', 'Which set is more spread out: 4, 6, 8 or 1, 6, 11?', 'The set 1, 6, 11. Its range is 10, compared with 4.', ['4, 6, 8', '1, 6, 11', 'They have equal ranges'], 1],
].map(([id, unit, title, prerequisites, value, concept, example, question, answer, choices, correct]) => ({ id, unit, title, prerequisites, value, concept, example, question, answer, quiz: { choices, correct } }));

const chanceLessons = [
  ['outcomes', 'Explore', 'List possible outcomes', [], 3, 'A sample space lists every possible outcome. Count each distinct result once.', 'One coin flip has two outcomes: heads and tails. Two flips have HH, HT, TH, and TT.', 'How many possible ordered outcomes are there for two coin flips?', 'Four: HH, HT, TH, and TT.', ['2', '3', '4'], 2],
  ['simple-prob', 'Predict', 'Chance of an event', ['outcomes'], 5, 'For equally likely outcomes, probability is favorable outcomes divided by all outcomes.', 'A fair spinner with four equal sections and one blue section lands on blue with probability 1/4.', 'What is the probability of an even number on a fair six-sided die?', '1/2. Three of the six faces are even: 2, 4, and 6.', ['1/6', '1/3', '1/2'], 2],
  ['not-event', 'Predict', 'Chance of not happening', ['simple-prob'], 4, 'The chance that an event does not happen is one minus its chance of happening.', 'A bag has 3 red and 2 blue counters. The probability of not red is 2/5.', 'What is the probability of not rolling a six on a fair die?', '5/6. Five of the six faces are not six.', ['1/6', '5/6', '6/5'], 1],
  ['two-flips', 'Predict', 'Combine two coin flips', ['outcomes', 'simple-prob'], 6, 'For independent fair flips, each of the four ordered two-flip outcomes is equally likely.', 'The outcomes are HH, HT, TH, and TT. Only HH gives two heads, so its probability is 1/4.', 'What is the probability of heads then tails?', '1/4. HT is one of four equally likely ordered outcomes.', ['1/4', '1/2', '3/4'], 0],
  ['expected', 'Apply', 'Predict a frequency', ['simple-prob'], 6, 'Expected frequency is probability times the number of trials. Actual results may vary.', 'A spinner lands blue with probability 1/4. In 80 spins, the expected blue count is 80 × 1/4 = 20.', 'About how many even results would you expect in 60 fair die rolls?', '30. The probability of even is 1/2, and 60 × 1/2 = 30.', ['10', '30', '60'], 1],
].map(([id, unit, title, prerequisites, value, concept, example, question, answer, choices, correct]) => ({ id, unit, title, prerequisites, value, concept, example, question, answer, quiz: { choices, correct } }));

export const curricula = {
  algebra: { title: 'Linear relationships', label: 'Algebra I', lessons, defaultGoal: 'systems', goals, targets },
  proportion: { title: 'Ratios and percents', label: 'Pre-algebra', lessons: proportionLessons, defaultGoal: 'percent',
    goals: { balanced: 'Whole unit', rates: 'Compare unit prices', percent: 'Calculate a sale price', applied: 'Find the better deal' },
    targets: { rates: 'best-buy', percent: 'discount', applied: 'compare-sale' } },
  geometry: { title: 'Shapes and space', label: 'Geometry', lessons: geometryLessons, defaultGoal: 'apply',
    goals: { balanced: 'Whole unit', area: 'Find area', apply: 'Use a scale drawing' }, targets: { area: 'cutout', apply: 'scale-plan' } },
  data: { title: 'Data detectives', label: 'Statistics', lessons: dataLessons, defaultGoal: 'compare',
    goals: { balanced: 'Whole unit', summarize: 'Summarize data', compare: 'Compare data sets' }, targets: { summarize: 'mean', compare: 'two-sets' } },
  chance: { title: 'Chance and probability', label: 'Probability', lessons: chanceLessons, defaultGoal: 'predict',
    goals: { balanced: 'Whole unit', predict: 'Predict an event', apply: 'Expected frequency' }, targets: { predict: 'two-flips', apply: 'expected' } },
};
