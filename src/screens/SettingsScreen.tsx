import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';

import { Palette } from '../theme';
import { AppState, Action } from '../state';
import { ChevronLeft, ChevronRight } from '../components/icons';

type Props = {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  openScreen: (s: string) => void;
  palette: Palette;
};

export function SettingsScreen({ state, dispatch, openScreen, palette }: Props) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.bg }]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        <View style={[styles.header, { paddingTop: 62 }]}>
          <Pressable
            onPress={() => openScreen('home')}
            style={[styles.backBtn, { backgroundColor: palette.chipBg }]}
          >
            <ChevronLeft color={palette.ink} />
          </Pressable>
          <Text style={[styles.title, { color: palette.ink }]}>Settings</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* Profile */}
        <View style={styles.profile}>
          <View style={[styles.avatar, { backgroundColor: palette.blue }]}>
            <Text style={styles.avatarText}>SK</Text>
          </View>
          <View>
            <Text style={[styles.name, { color: palette.ink }]}>Sara Kowalski</Text>
            <Text style={[styles.profileSub, { color: palette.inkSoft }]}>
              {state.weight} kg · {state.activity}
            </Text>
          </View>
        </View>

        <Group label="Daily target" palette={palette}>
          <Row palette={palette} label="Calculated target" detail={`${(state.targetMl / 1000).toFixed(1)} L`} />
          <Row palette={palette} label="Weight" detail={`${state.weight} kg`} />
          <Row palette={palette} label="Activity" detail={state.activity} />
          <Row palette={palette} label="Climate" detail={state.climate} last />
        </Group>

        <Group label="Creatine" palette={palette}>
          <Row palette={palette} label="Daily dose" detail={`${state.creatineDose} g`} />
          <Row palette={palette} label="Reminder" detail="9:00 AM" last />
        </Group>

        <Group label="Units" palette={palette}>
          <SegmentedRow palette={palette}
            value={state.units}
            options={[{ value: 'ml', label: 'Millilitres' }, { value: 'oz', label: 'Ounces' }]}
            onChange={(v) => dispatch({ type: 'set', key: 'units', value: v })}
          />
        </Group>

        <Group label="Reminders" palette={palette}>
          <Row palette={palette} label="Morning" detail={state.notify.wake} />
          <Row palette={palette} label="Midday" detail={state.notify.midday} />
          <Row palette={palette} label="Evening" detail={state.notify.evening} last />
        </Group>

        <Group label="" palette={palette}>
          <Row palette={palette}
            label="Reset today" detail="" last
            onPress={() => dispatch({ type: 'reset' })} />
        </Group>
      </ScrollView>
    </View>
  );
}

function Group({ label, children, palette }: { label: string; children: React.ReactNode; palette: Palette }) {
  return (
    <View style={{ marginTop: 24 }}>
      {label.length > 0 && (
        <Text style={[styles.groupLbl, { color: palette.inkMute }]}>{label}</Text>
      )}
      <View
        style={[
          styles.groupBox,
          { backgroundColor: palette.bgCard, borderColor: palette.hairline },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

function Row({
  label, detail, last, onPress, palette,
}: {
  label: string; detail?: string; last?: boolean; onPress?: () => void; palette: Palette;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.row,
        !last ? { borderBottomColor: palette.hairline, borderBottomWidth: StyleSheet.hairlineWidth } : null,
      ]}
    >
      <Text style={[styles.rowLabel, { color: palette.ink }]}>{label}</Text>
      {!!detail && <Text style={[styles.rowDetail, { color: palette.inkSoft }]}>{detail}</Text>}
      <ChevronRight color={palette.inkMute} />
    </Pressable>
  );
}

function SegmentedRow({
  value, options, onChange, palette,
}: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
  palette: Palette;
}) {
  return (
    <View style={{ padding: 8 }}>
      <View style={[styles.segTrack, { backgroundColor: palette.chipBg }]}>
        {options.map((o) => {
          const active = o.value === value;
          return (
            <Pressable
              key={o.value}
              onPress={() => onChange(o.value)}
              style={[
                styles.segBtn,
                active && { backgroundColor: palette.bgCard },
              ]}
            >
              <Text
                style={[
                  styles.segText,
                  { color: active ? palette.ink : palette.inkSoft },
                ]}
              >
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 36, height: 36, borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
  },
  title: { fontWeight: '700', fontSize: 15 },
  profile: {
    paddingVertical: 20, paddingHorizontal: 24,
    flexDirection: 'row', alignItems: 'center', gap: 14,
  },
  avatar: {
    width: 56, height: 56, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 22, letterSpacing: -0.4 },
  name: { fontWeight: '700', fontSize: 18, letterSpacing: -0.3 },
  profileSub: { fontWeight: '500', fontSize: 13 },
  groupLbl: {
    paddingLeft: 32, paddingBottom: 8,
    fontWeight: '700', fontSize: 11,
    letterSpacing: 0.6, textTransform: 'uppercase',
  },
  groupBox: {
    marginHorizontal: 16,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  row: {
    minHeight: 50,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowLabel: { flex: 1, fontWeight: '500', fontSize: 15, letterSpacing: -0.1 },
  rowDetail: { fontWeight: '500', fontSize: 14, marginRight: 8 },
  segTrack: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 10,
  },
  segBtn: {
    flex: 1,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segText: { fontWeight: '700', fontSize: 13 },
});
