const small = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']

/** 32 as "thirty-two". */
export function say(n: number): string {
  if (n < 20) return small[n]
  return tens[Math.floor(n / 10)] + (n % 10 ? `-${small[n % 10]}` : '')
}

/** The same with a capital, to start a sentence. */
export const Say = (n: number) => say(n)[0].toUpperCase() + say(n).slice(1)
