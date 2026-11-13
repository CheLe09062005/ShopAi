// src/screens/FlexboxDemo.tsx
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

type AlignValue = 'flex-start' | 'center' | 'flex-end' | 'stretch';

const Box = ({ label, color = '#4F46E5' }: { label: string | number; color?: string }) => (
  <View style={[styles.box, { backgroundColor: color }]}>
    <Text style={styles.boxText}>{label}</Text>
  </View>
);

const JUSTIFY_OPTIONS = [
  'flex-start',
  'center',
  'flex-end',
  'space-between',
  'space-around',
] as const;

const ALIGN_OPTIONS: AlignValue[] = ['flex-start', 'center', 'flex-end', 'stretch'];

export default function FlexboxDemo() {
  const [justify, setJustify] = useState<(typeof JUSTIFY_OPTIONS)[number]>('flex-start');

  const [align, setAlign] = useState<AlignValue>('stretch');

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      {/* ===== DEMO 1: flexDirection column ===== */}
      <Text style={styles.sectionTitle}>1. flexDirection: 'column' (mặc định)</Text>

      <View style={[styles.demoFrame, styles.columnFrame]}>
        <Box label={1} />
        <Box label={2} />
        <Box label={3} />
      </View>

      {/* ===== DEMO 2: flexDirection row ===== */}
      <Text style={styles.sectionTitle}>2. flexDirection: 'row'</Text>

      <View style={[styles.demoFrame, styles.rowFrame]}>
        <Box label={1} />
        <Box label={2} />
        <Box label={3} />
      </View>

      {/* ===== DEMO 3: justifyContent ===== */}
      <Text style={styles.sectionTitle}>3. justifyContent (Trục Chính) — đang là: {justify}</Text>

      <View style={styles.toggleRow}>
        {JUSTIFY_OPTIONS.map(option => (
          <TouchableOpacity
            key={option}
            style={styles.toggleBtn}
            onPress={() => setJustify(option)}
          >
            <Text style={styles.toggleText}>{option}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.demoFrame, styles.justifyFrame]}>
        <View style={styles.justifyContentWrapper}>
          <Box label={1} />
          <Box label={2} />
          <Box label={3} />
        </View>
      </View>

      {/* ===== DEMO 4: alignItems ===== */}
      <Text style={styles.sectionTitle}>4. alignItems (Trục Phụ) — đang là: {align}</Text>

      <View style={styles.toggleRow}>
        {ALIGN_OPTIONS.map(option => (
          <TouchableOpacity key={option} style={styles.toggleBtn} onPress={() => setAlign(option)}>
            <Text style={styles.toggleText}>{option}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={[styles.demoFrame, styles.tallFrame]}>
        <View style={[styles.alignFrame, styles[align]]}>
          <Box label={1} />
          <Box label={2} />
          <Box label={3} />
        </View>
      </View>

      {/* ===== DEMO 5: flex 1 vs flex 2 ===== */}
      <Text style={styles.sectionTitle}>5. flex: 1 vs flex: 2 (chia tỉ lệ)</Text>

      <View style={styles.flexDemoRow}>
        <View style={[styles.flexBox, styles.flexOne]}>
          <Text style={styles.boxText}>flex: 1</Text>
        </View>

        <View style={[styles.flexBox, styles.flexTwo]}>
          <Text style={styles.boxText}>flex: 2</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 8,
    color: '#111827',
  },

  demoFrame: {
    minHeight: 90,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    padding: 8,
  },

  columnFrame: {
    flexDirection: 'column',
  },

  rowFrame: {
    flexDirection: 'row',
  },

  justifyFrame: {
    flexDirection: 'row',
  },

  justifyContentWrapper: {
    flexDirection: 'row',
    width: '100%',
  },

  tallFrame: {
    minHeight: 140,
  },

  alignFrame: {
    flexDirection: 'row',
    flex: 1,
  },

  'flex-start': {
    alignItems: 'flex-start',
  },

  center: {
    alignItems: 'center',
  },

  'flex-end': {
    alignItems: 'flex-end',
  },

  stretch: {
    alignItems: 'stretch',
  },

  box: {
    width: 56,
    height: 56,
    marginRight: 6,
    marginBottom: 6,
    borderRadius: 6,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
  },

  boxText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  flexDemoRow: {
    flexDirection: 'row',
    height: 80,
  },

  flexBox: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 4,
    borderRadius: 6,
  },

  flexOne: {
    flex: 1,
    backgroundColor: '#F59E0B',
  },

  flexTwo: {
    flex: 2,
    backgroundColor: '#EF4444',
  },

  toggleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },

  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    marginRight: 6,
    marginBottom: 6,
  },

  toggleText: {
    fontSize: 12,
    color: '#374151',
  },
});
