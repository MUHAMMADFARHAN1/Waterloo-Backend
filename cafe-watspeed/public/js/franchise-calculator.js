/**
 * Franchise Profit Calculator
 *
 * Calculates the estimated annual profit for a Café WatSPEED franchise
 * using the formula: Profit = (nCustomers × 365 × 5) − (size × 2 × cost)
 *
 * Where:
 * - nCustomers: Average number of customers per day
 * - size: Store size in square feet
 * - cost: Rental cost per square foot per year
 * - 365 × 5: 365 days × $5 average customer spend
 * - 2 × cost: Overhead is approximately equal to rental cost
 */
document.getElementById('calculate').addEventListener('click', function () {
  const nCustomers = parseFloat(document.getElementById('nCustomers').value) || 0;
  const size = parseFloat(document.getElementById('size').value) || 0;
  const cost = parseFloat(document.getElementById('cost').value) || 0;

  const revenue = nCustomers * 365 * 5;
  const expenses = size * 2 * cost;
  const profit = revenue - expenses;

  const formatter = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  /**
   * Formats a number as currency with a leading $ sign.
   * Negative values are displayed as -$amount (e.g., -$100.00).
   * @param {number} value - The numeric value to format.
   * @returns {string} The formatted currency string.
   */
  const formatCurrency = (value) => {
    const sign = value < 0 ? '-' : '';
    return sign + '$' + formatter.format(Math.abs(value));
  };

  document.getElementById('revenue').textContent = formatCurrency(revenue);
  document.getElementById('expenses').textContent = formatCurrency(expenses);
  document.getElementById('profit').textContent = formatCurrency(profit);
  document.getElementById('result').style.display = 'block';
});
