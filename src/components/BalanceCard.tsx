import type { Member } from "../types/expense";
import { formatMoney } from "../utils/money";

interface BalanceCardProps {
  member: Member;
  balance: number;
}

export default function BalanceCard({
  member,
  balance,
}: BalanceCardProps) {
  let message = "Settled up";

  if (balance > 0) {
    message = `Gets back ${formatMoney(balance)}`;
  } else if (balance < 0) {
    message = `Owes ${formatMoney(Math.abs(balance))}`;
  }

  return (
    <article className="balance-card">
      <h3>{member.name}</h3>
      <p>{message}</p>
    </article>
  );
}