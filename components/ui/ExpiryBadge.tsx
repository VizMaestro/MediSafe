import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSize, BorderRadius, Spacing } from '../../constants/theme';

interface ExpiryBadgeProps {
  expiryDate: string | null;
}

function getDaysUntilExpiry(expiryDate: string): number {
  const expiry = new Date(expiryDate);
  const now = new Date();
  const diffMs = expiry.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export default function ExpiryBadge({ expiryDate }: ExpiryBadgeProps): React.JSX.Element {
  if (expiryDate === null) {
    return (
      <View style={[styles.badge, styles.noBadge]}>
        <Text style={styles.noText}>No expiry</Text>
      </View>
    );
  }

  const days = getDaysUntilExpiry(expiryDate);

  if (days < 0) {
    return (
      <View style={[styles.badge, styles.expiredBadge]}>
        <Text style={styles.expiredText}>Expired {Math.abs(days)}d ago</Text>
      </View>
    );
  }

  if (days <= 30) {
    return (
      <View style={[styles.badge, styles.redBadge]}>
        <Text style={styles.redText}>Expires in {days}d</Text>
      </View>
    );
  }

  if (days <= 90) {
    return (
      <View style={[styles.badge, styles.orangeBadge]}>
        <Text style={styles.orangeText}>Expires in {days}d</Text>
      </View>
    );
  }

  return (
    <View style={[styles.badge, styles.greenBadge]}>
      <Text style={styles.greenText}>Valid</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    alignSelf: 'flex-start',
  },
  noBadge: {
    backgroundColor: '#EEEEEE',
  },
  noText: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  expiredBadge: {
    backgroundColor: '#FFEBEE',
  },
  expiredText: {
    fontSize: FontSize.xs,
    color: Colors.expiryRed,
    fontWeight: '600',
  },
  redBadge: {
    backgroundColor: '#FFEBEE',
  },
  redText: {
    fontSize: FontSize.xs,
    color: Colors.expiryRed,
    fontWeight: '600',
  },
  orangeBadge: {
    backgroundColor: '#FFF3E0',
  },
  orangeText: {
    fontSize: FontSize.xs,
    color: Colors.expiryOrange,
    fontWeight: '600',
  },
  greenBadge: {
    backgroundColor: '#E8F5E9',
  },
  greenText: {
    fontSize: FontSize.xs,
    color: Colors.inventoryGreen,
    fontWeight: '600',
  },
});
