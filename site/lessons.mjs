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
  ['parallel', 'Systems', 'Predict how many intersections', ['line'], 4, 'Different slopes meet once. Equal slopes with different intercepts never meet. Identical lines overlap everywhere.', 'y = 3x + 2 and y = 3x − 7 both rise by three for each step right. Their vertical gap stays constant.', 'How many solutions do y = 4x + 2 and y = 4x − 1 have?', 'Zero'],
  ['plans', 'Systems', 'Find the break-even point', ['substitute', 'interpret'], 8, 'Write a line for each plan. Solve for the intersection, then compare a value on either side of it to decide which plan is cheaper.', 'Plan A costs $10 plus $2 per lesson. Plan B costs $4 plus $3 per lesson. Set 10 + 2x = 4 + 3x to find six lessons at $22. At seven lessons, A costs $24 and B costs $25.', 'Plan A costs 12 + 2x dollars. Plan B costs 4 + 4x dollars. When do they cost the same?', 'At 4 lessons, both cost $20'],
];

export const lessons = syllabus.map(([id, unit, title, prerequisites, value, concept, example, question, answer]) => ({
  id, unit, title, prerequisites, value, concept, example, question, answer,
}));

const priority = { equations: 'Equations', graphs: 'Graphs', systems: 'Systems' };
export const scoreLesson = (lesson, goal) => lesson.value * (lesson.unit === priority[goal] ? 3 : 1);
