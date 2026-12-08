export function formatINR(priceInr: number): string {
  const crore = priceInr / 1e7;
  if (crore < 1) {
    const lakhs = priceInr / 1e5;
    const formatted = Number(lakhs.toFixed(2)).toString();
    return `₹${formatted} Lakh`;
  }
  return `₹${crore.toFixed(2)} Cr`;
}

export function calculateMonthlyEMI(
  priceInr: number,
  downPaymentPercent: number,
  tenureMonths: number,
  annualRatePercent: number
): { monthlyEMI: number; loanAmountLakhs: number; totalInterestLakhs: number } {
  const principalINR = priceInr * (1 - downPaymentPercent / 100);
  const monthlyRate = annualRatePercent / 12 / 100;

  if (monthlyRate === 0) {
    const monthly = principalINR / tenureMonths;
    return {
      monthlyEMI: Math.round(monthly),
      loanAmountLakhs: +(principalINR / 1e5).toFixed(1),
      totalInterestLakhs: 0,
    };
  }

  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  const emi = (principalINR * monthlyRate * factor) / (factor - 1);
  const totalPayment = emi * tenureMonths;
  const totalInterest = totalPayment - principalINR;

  return {
    monthlyEMI: Math.round(emi),
    loanAmountLakhs: +(principalINR / 1e5).toFixed(1),
    totalInterestLakhs: +(totalInterest / 1e5).toFixed(1),
  };
}

export function formatRupeesCompact(amountINR: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amountINR);
}
