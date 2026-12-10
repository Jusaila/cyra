import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Export, FilePdf, LockSimple, NotePencil, Smiley } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeroBackground } from '../components/HeroBackground';
import { Stat } from '../components/Stat';
import { BackHeader, Button, Card, List, Row, Segmented, Switch, useText } from '../components/ui';
import { addDays, daysBetween } from '../lib/cycle';
import { fromKey, MONTHS_LONG } from '../lib/dates';
import { summarize, topSymptoms } from '../lib/insights';
import type { CycleModel } from '../lib/model';
import { useStore, type Data } from '../lib/store';
import { space, useTheme } from '../theme';

type Range = '3' | '6' | '12';

const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
const mon = (d: Date) => `${MONTHS_LONG[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;

export default function DoctorReport() {
  const { c } = useTheme();
  const t = useText();
  const insets = useSafeAreaInsets();
  const { model, data, setPrefs } = useStore();
  const [range, setRange] = useState<Range>('6');
  const [busy, setBusy] = useState(false);
  const today = new Date();
  const since = new Date(today.getFullYear(), today.getMonth() - Number(range), today.getDate());
  const sum = summarize(model, since);
  const top = topSymptoms(data.logs, since);
  const dash = '–';

  const exportPdf = async () => {
    setBusy(true);
    try {
      const { uri } = await Print.printToFileAsync({ html: reportHtml(data, model, since, today, Number(range)) });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share your report', UTI: 'com.adobe.pdf' });
      } else {
        Alert.alert('PDF saved', 'Sharing is not available on this device.');
      }
    } catch {
      Alert.alert('Could not make the PDF', 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.surface100 }}>
      <HeroBackground />
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: space.s5 }}>
        <BackHeader title="Doctor report" />
        <View style={styles.title}>
          <Text accessibilityRole="header" style={t.h1}>Report for your doctor</Text>
          <Text style={t.sub}>A one-page PDF of your cycles and symptoms</Text>
        </View>

        <View style={styles.pad}>
          <Segmented<Range>
            label="Time range"
            value={range}
            onChange={setRange}
            options={[{ value: '3', label: '3 months' }, { value: '6', label: '6 months' }, { value: '12', label: '12 months' }]}
          />
        </View>

        <View style={styles.pad}>
          <Card style={{ padding: 14 }}>
            <View style={styles.between}>
              <Text style={t.t1}>{mon(since)} – {mon(today)}</Text>
              <View style={styles.inline}>
                <FilePdf size={14} color={c.inkMuted} />
                <Text style={t.t2}>Preview</Text>
              </View>
            </View>
            <View style={styles.stats}>
              <Stat flat bg={c.periodSoft} value={sum.avgCycle ? String(sum.avgCycle) : dash} unit={sum.avgCycle ? 'd' : undefined} label="Avg cycle" />
              <Stat flat bg={c.lutealSoft} value={sum.minCycle ? `${sum.minCycle}${dash}${sum.maxCycle}` : dash} label="Range" />
              <Stat flat bg={c.follicularSoft} value={sum.avgPeriod ? String(sum.avgPeriod) : dash} unit={sum.avgPeriod ? 'd' : undefined} label="Avg period" />
            </View>
            <Text style={[t.t1, { paddingTop: 12, paddingBottom: 8 }]}>Most logged symptoms</Text>
            {top.length ? (
              <View style={{ gap: 8 }}>
                {top.map((s) => (
                  <View key={s.name} style={styles.hrow}>
                    <Text style={[t.t2, { width: 84, color: c.ink }]}>{s.name}</Text>
                    <View style={[styles.hbar, { backgroundColor: c.surface200 }]}>
                      <View style={{ width: `${s.pct}%`, height: '100%', borderRadius: 4, backgroundColor: c.period }} />
                    </View>
                    <Text style={[t.t2, { width: 34, textAlign: 'right' }]}>{s.pct}%</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={t.t2}>No symptoms logged in this time.</Text>
            )}
          </Card>
        </View>

        <View style={styles.pad}>
          <List>
            <Row first icon={Smiley} tone="luteal" title="Include moods" sub="Daily mood log"
              right={<Switch label="Include moods" value={data.prefs.reportMoods} onChange={(v) => setPrefs({ reportMoods: v })} />} />
            <Row icon={NotePencil} title="Include notes" sub="Your written notes"
              right={<Switch label="Include notes" value={data.prefs.reportNotes} onChange={(v) => setPrefs({ reportNotes: v })} />} />
          </List>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <View style={[styles.inline, { justifyContent: 'center' }]}>
          <LockSimple size={14} color={c.inkMuted} weight="fill" />
          <Text style={t.privacy}>Made on your phone. Nothing is uploaded.</Text>
        </View>
        <Button icon={Export} label={busy ? 'Making PDF…' : 'Export PDF'} disabled={busy} onPress={exportPdf} />
      </View>
    </View>
  );
}

function reportHtml(data: Data, model: CycleModel, since: Date, today: Date, months: number): string {
  const sum = summarize(model, since);
  const top = topSymptoms(data.logs, since, 6);
  const fmt = (d: Date) => `${MONTHS_LONG[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}`;
  const days = Object.entries(data.logs)
    .filter(([k]) => daysBetween(since, fromKey(k)) >= 0)
    .sort(([a], [b]) => a.localeCompare(b));
  const rows = sum.cycles
    .map((cy) => `<tr><td>${fmt(cy.start)}</td><td>${fmt(addDays(cy.start, cy.length - 1))}</td><td class="n">${cy.length}</td></tr>`)
    .join('');
  const periods = sum.periods.map((p) => `<tr><td>${fmt(p.start)}</td><td class="n">${p.length}</td></tr>`).join('');
  const sym = top.map((s) => `<tr><td>${esc(s.name)}</td><td class="n">${s.pct}%</td></tr>`).join('');
  const moods = data.prefs.reportMoods
    ? days.filter(([, l]) => l.moods.length).map(([k, l]) => `<tr><td>${fmt(fromKey(k))}</td><td>${esc(l.moods.join(', '))}</td></tr>`).join('')
    : '';
  const notes = data.prefs.reportNotes
    ? days.filter(([, l]) => l.notes).map(([k, l]) => `<tr><td>${fmt(fromKey(k))}</td><td>${esc(l.notes)}</td></tr>`).join('')
    : '';
  const v = (n: number | null, u = ' days') => (n == null ? '–' : `${n}${u}`);

  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#3b1a28;margin:32px;font-size:12px}
    h1{font-size:22px;margin:0 0 2px} h2{font-size:14px;margin:20px 0 6px;color:#a0204f}
    .sub{color:#6b4052;margin:0 0 14px} .stats{display:flex;gap:10px}
    .stat{flex:1;background:#fff0f5;border-radius:10px;padding:10px} .stat b{display:block;font-size:18px}
    table{width:100%;border-collapse:collapse} td,th{text-align:left;padding:5px 6px;border-bottom:1px solid #f3cdd9}
    th{font-size:11px;color:#6b4052} .n{text-align:right} .foot{margin-top:24px;color:#6b4052;font-size:10px}
  </style></head><body>
    <h1>Cycle report</h1>
    <p class="sub">${fmt(since)} to ${fmt(today)} (${months} months). Made with Cyra from the person's own logs.</p>
    <div class="stats">
      <div class="stat"><b>${v(sum.avgCycle)}</b>Average cycle</div>
      <div class="stat"><b>${sum.minCycle == null ? '–' : `${sum.minCycle}–${sum.maxCycle} days`}</b>Cycle range</div>
      <div class="stat"><b>${v(sum.avgPeriod)}</b>Average period</div>
    </div>
    <h2>Cycles</h2>${rows ? `<table><tr><th>Start</th><th>End</th><th class="n">Days</th></tr>${rows}</table>` : '<p>Not enough periods logged.</p>'}
    <h2>Periods</h2>${periods ? `<table><tr><th>Start</th><th class="n">Days</th></tr>${periods}</table>` : '<p>No finished periods logged.</p>'}
    <h2>Most logged symptoms</h2>${sym ? `<table><tr><th>Symptom</th><th class="n">Share of logged days</th></tr>${sym}</table>` : '<p>No symptoms logged.</p>'}
    ${moods ? `<h2>Moods</h2><table>${moods}</table>` : ''}
    ${notes ? `<h2>Notes</h2><table>${notes}</table>` : ''}
    <p class="foot">Cycle dates are as logged; ovulation and future periods are estimates. Not a diagnosis.</p>
  </body></html>`;
}

const styles = StyleSheet.create({
  title: { paddingHorizontal: space.s5, paddingTop: 12 },
  pad: { paddingHorizontal: space.s4, paddingTop: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stats: { flexDirection: 'row', gap: space.s3, paddingTop: 10 },
  hrow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  hbar: { flex: 1, height: 8, borderRadius: 4, overflow: 'hidden' },
  footer: { paddingHorizontal: space.s5, gap: 10, paddingTop: 8 },
});
