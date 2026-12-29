export type SplitInput = { userId: string; amount: number };

export function equalSplit(total: number, userIds: string[]): SplitInput[] {
  if (userIds.length === 0) return [];
  const base = Math.floor(total / userIds.length);
  let remainder = total - base * userIds.length;
  return userIds.map((userId) => {
    const extra = remainder > 0 ? 1 : 0;
    remainder -= extra;
    return { userId, amount: base + extra };
  });
}

export function customSplit(total: number, splits: SplitInput[]) {
  const sum = splits.reduce((acc, item) => acc + item.amount, 0);
  return { sum, difference: total - sum, valid: sum === total && splits.every((item) => item.amount >= 0) };
}

export function billStatus(details: { status: 'UNPAID' | 'PAID' }[]) {
  if (details.length === 0) return 'NO_DEBT';
  const paid = details.filter((item) => item.status === 'PAID').length;
  if (paid === 0) return 'UNPAID';
  if (paid === details.length) return 'PAID';
  return 'PARTIAL';
}

