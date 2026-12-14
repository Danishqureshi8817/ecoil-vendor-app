import {Colors} from '@/constants/colors';
import type {ScratchCard, ScratchIssueType} from '@/api/scratchApi';
import {translate} from '@/i18n/useTranslation';
import {useLanguageStore} from '@/states/languageStore';

export const ISSUE_LABEL_KEYS: Record<ScratchIssueType, string> = {
  FESTIVAL: 'scratch.issue.festival',
  GENERAL: 'scratch.issue.general',
  OTHERS: 'scratch.issue.others',
  COLLECTION_REQUEST: 'scratch.issue.collection',
  BACKTEAM: 'scratch.issue.backteam',
  MILESTONE: 'scratch.issue.milestone',
};

function currentLanguage() {
  return useLanguageStore.getState().language;
}

/** Localized issue-type label (falls back to the raw type when unknown). */
export function issueLabel(issueType: ScratchIssueType): string {
  const key = ISSUE_LABEL_KEYS[issueType];
  return key ? translate(currentLanguage(), key) : String(issueType);
}

export type IssueTone = 'green' | 'gold' | 'blue' | 'purple' | 'orange' | 'slate';

export const ISSUE_TONE: Record<ScratchIssueType, IssueTone> = {
  FESTIVAL: 'gold',
  GENERAL: 'blue',
  OTHERS: 'slate',
  COLLECTION_REQUEST: 'green',
  BACKTEAM: 'purple',
  MILESTONE: 'orange',
};

export const TONE_COLORS: Record<
  IssueTone,
  {bg: string; border: string; banner: string[]}
> = {
  green: {
    bg: '#ecfdf5',
    border: '#a7f3d0',
    banner: [Colors.brandDark, Colors.brandMid],
  },
  gold: {
    bg: '#fffbeb',
    border: '#fcd34d',
    banner: ['#b45309', '#f59e0b'],
  },
  blue: {
    bg: '#eff6ff',
    border: '#93c5fd',
    banner: ['#0369a1', '#0ea5e9'],
  },
  purple: {
    bg: '#f5f3ff',
    border: '#c4b5fd',
    banner: ['#5b21b6', '#8b5cf6'],
  },
  orange: {
    bg: '#fff7ed',
    border: '#fdba74',
    banner: ['#c2410c', '#fb923c'],
  },
  slate: {
    bg: '#f8fafc',
    border: '#cbd5e1',
    banner: ['#334155', '#64748b'],
  },
};

export function formatScratchDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function rewardLabel(card: ScratchCard) {
  if (card.rewardType === 'PERCENT') {
    return translate(currentLanguage(), 'scratch.percentOff', {n: card.coinAmount});
  }
  return translate(currentLanguage(), 'scratch.coinsN', {n: card.coinAmount});
}

export function isScratchExpired(card: ScratchCard) {
  return new Date(card.expiryDate) < new Date();
}

export function formatRedeemMinimumMessage(
  minRedeemAmount: number,
  coinTotal: number,
): string {
  const needed = Math.max(0, minRedeemAmount - coinTotal);
  if (needed <= 0.0001) return '';
  return translate(currentLanguage(), 'rewards.minRedeem', {
    min: minRedeemAmount,
    total: coinTotal,
    needed,
  });
}

export function getRedeemRequiredAmount(minRedeemAmount = 0): number {
  return minRedeemAmount > 0 ? minRedeemAmount : 1;
}

/** Message when Redeem should be blocked (no form). Null = redeem form may open. */
export function getRedeemBlockedMessage(
  coinTotal: number | null | undefined,
  minRedeemAmount = 0,
): string | null {
  if (coinTotal == null) return null;
  const required = getRedeemRequiredAmount(minRedeemAmount);
  if (coinTotal + 0.0001 < required) {
    return formatRedeemMinimumMessage(required, coinTotal);
  }
  return null;
}
