"use client";

import { useCurrentDate } from "@/lib/use-current-date";
import { calculateAge } from "../lib/age";
import { formatContractTimeRemaining } from "../lib/contract-duration";

type Props = { date: Date; renderedAt: number };

export function PlayerAge({ date, renderedAt }: Props) {
  return calculateAge(date, useCurrentDate(renderedAt));
}

export function ContractRemaining({ date, renderedAt }: Props) {
  return formatContractTimeRemaining(date, useCurrentDate(renderedAt));
}
