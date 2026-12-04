import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Employee, RosterStaffFilter } from '../types';
import { C, DAYS14, SHIFT_PRESETS, fmt, initials, roleColor } from '../constants';
import { DOW, MONTHS } from '../i18n';
import { useI18n } from '../context/AppContext';

export type RepeatedSchedule = { employeeIds: string[]; dayKeys: string[]; start: string; end: string };

export function RepeatScheduleModal({
  employees, staffFilter, preselectedEmployeeId, siteName, onClose, onApply,
}: {
  employees: Employee[];
  staffFilter: RosterStaffFilter;
  preselectedEmployeeId?: string;
  siteName: string;
  onClose: () => void;
  onApply: (schedule: RepeatedSchedule) => void;
}) {
  const { lang, t } = useI18n();
  const [query, setQuery] = useState('');
  const [employeeIds, setEmployeeIds] = useState<string[]>(preselectedEmployeeId ? [preselectedEmployeeId] : []);
  const [dayKeys, setDayKeys] = useState<string[]>(DAYS14.map(fmt));
  const [start, setStart] = useState(SHIFT_PRESETS[0]!.start);
  const [end, setEnd] = useState(SHIFT_PRESETS[0]!.end);
  const visibleEmployees = useMemo(() => employees.filter(employee =>
    employee.active
    && ['cleaner', 'security', 'supervisor'].includes(employee.role)
    && (staffFilter === 'all' || employee.role === staffFilter)
    && employee.name.toLowerCase().includes(query.trim().toLowerCase()),
  ), [employees, query, staffFilter]);

  const toggleEmployee = (employeeId: string) => setEmployeeIds(current =>
    current.includes(employeeId) ? current.filter(id => id !== employeeId) : [...current, employeeId],
  );
  const toggleDay = (dayKey: string) => setDayKeys(current =>
    current.includes(dayKey) ? current.filter(key => key !== dayKey) : [...current, dayKey],
  );
  const chooseWeekdays = () => setDayKeys(DAYS14.filter(date => ![0, 6].includes(date.getDay())).map(fmt));
  const chooseWeekends = () => setDayKeys(DAYS14.filter(date => [0, 6].includes(date.getDay())).map(fmt));
  const selectVisible = () => setEmployeeIds(current => [...new Set([...current, ...visibleEmployees.map(employee => employee.id)])]);

  const buttonStyle = (active: boolean) => ({
    display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, minHeight: 44, padding: '7px 9px',
    borderRadius: 8, border: `1px solid ${active ? C.gold : C.border}`,
    background: active ? `${C.gold}12` : C.card, color: C.text, cursor: 'pointer', textAlign: 'left' as const,
    fontFamily: 'inherit', touchAction: 'manipulation' as const,
  });

  return createPortal(
    <div role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }} style={{ position: 'fixed', inset: 0, zIndex: 1400, background: 'rgba(15,27,45,.62)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
      <section role="dialog" aria-modal="true" aria-labelledby="repeat-schedule-title" style={{ width: 'min(720px, 100%)', maxHeight: '94dvh', display: 'flex', flexDirection: 'column', overflow: 'hidden', background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,.28)' }}>
        <header style={{ padding: '14px 18px', background: C.surface, borderBottom: `1px solid ${C.border}`, flexShrink: 0 }}>
          <div id="repeat-schedule-title" style={{ fontSize: 17, fontWeight: 850, color: C.text }}>{t('Build repeating roster')}</div>
          <div style={{ marginTop: 3, fontSize: 12, color: C.muted }}>{siteName} · {t('Choose employees, days, and one shift time.')}</div>
        </header>

        <div style={{ overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              <strong style={{ fontSize: 12, color: C.text }}>{t('Select employees for the same shift')} · {employeeIds.length}</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" onClick={selectVisible} style={{ border: `1px solid ${C.border}`, borderRadius: 7, background: C.card, padding: '6px 9px', color: C.text, font: 'inherit', fontSize: 11, cursor: 'pointer' }}>{t('Select all filtered')}</button>
                <button type="button" onClick={() => setEmployeeIds([])} style={{ border: `1px solid ${C.border}`, borderRadius: 7, background: C.card, padding: '6px 9px', color: C.text, font: 'inherit', fontSize: 11, cursor: 'pointer' }}>{t('Clear selection')}</button>
              </div>
            </div>
            <input value={query} onChange={event => setQuery(event.target.value)} aria-label={t('Filter employees...')} placeholder={t('Filter employees...')} style={{ width: '100%', height: 40, boxSizing: 'border-box', marginBottom: 8, padding: '0 10px', border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, background: C.card, font: 'inherit', fontSize: 14 }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: 6, maxHeight: 176, overflowY: 'auto', padding: 2 }}>
              {visibleEmployees.map(employee => {
                const checked = employeeIds.includes(employee.id);
                const color = roleColor(employee.role, employee.id);
                return <button key={employee.id} type="button" onClick={() => toggleEmployee(employee.id)} aria-pressed={checked} style={buttonStyle(checked)}>
                  <span style={{ width: 28, height: 28, display: 'grid', placeItems: 'center', flexShrink: 0, borderRadius: '50%', background: color, color: '#fff', fontSize: 10, fontWeight: 800 }}>{initials(employee.name)}</span>
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12, fontWeight: 750 }}>{employee.name}</span>
                    <span style={{ display: 'block', marginTop: 2, color, fontSize: 10, fontWeight: 700 }}>{t(employee.role === 'cleaner' ? 'Cleaner' : employee.role === 'security' ? 'Security' : 'Supervisor')}</span>
                  </span>
                  <span aria-hidden="true" style={{ width: 18, height: 18, display: 'grid', placeItems: 'center', borderRadius: 5, border: `1px solid ${checked ? C.gold : C.border}`, background: checked ? C.gold : C.card, color: '#fff', fontSize: 12, fontWeight: 900 }}>{checked ? '✓' : ''}</span>
                </button>;
              })}
              {visibleEmployees.length === 0 && <div style={{ gridColumn: '1 / -1', padding: 12, color: C.muted, fontSize: 12 }}>{t('No employees found')}</div>}
            </div>
          </section>

          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              <strong style={{ fontSize: 12, color: C.text }}>{t('Choose days in the 14-day roster')} · {dayKeys.length}</strong>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button type="button" onClick={() => setDayKeys(DAYS14.map(fmt))} style={{ border: `1px solid ${C.border}`, borderRadius: 7, background: C.card, padding: '6px 9px', color: C.text, font: 'inherit', fontSize: 11, cursor: 'pointer' }}>{t('All days')}</button>
                <button type="button" onClick={chooseWeekdays} style={{ border: `1px solid ${C.border}`, borderRadius: 7, background: C.card, padding: '6px 9px', color: C.text, font: 'inherit', fontSize: 11, cursor: 'pointer' }}>{t('Weekdays')}</button>
                <button type="button" onClick={chooseWeekends} style={{ border: `1px solid ${C.border}`, borderRadius: 7, background: C.card, padding: '6px 9px', color: C.text, font: 'inherit', fontSize: 11, cursor: 'pointer' }}>{t('Weekends')}</button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 6 }}>
              {DAYS14.map(date => {
                const dayKey = fmt(date);
                const active = dayKeys.includes(dayKey);
                return <button key={dayKey} type="button" onClick={() => toggleDay(dayKey)} aria-pressed={active} style={{ minHeight: 44, padding: '5px 4px', borderRadius: 8, border: `1px solid ${active ? C.gold : C.border}`, background: active ? `${C.gold}12` : C.card, color: active ? C.gold : C.muted, fontFamily: 'inherit', cursor: 'pointer', textAlign: 'center' }}>
                  <span style={{ display: 'block', fontSize: 9, fontWeight: 800, textTransform: 'uppercase' }}>{DOW[lang][date.getDay()]}</span>
                  <span style={{ fontSize: 12, fontWeight: 800 }}>{date.getDate()} {MONTHS[lang][date.getMonth()]}</span>
                </button>;
              })}
            </div>
          </section>

          <section>
            <strong style={{ display: 'block', marginBottom: 8, fontSize: 12, color: C.text }}>{t('Shift time')}</strong>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 6, marginBottom: 10 }}>
              {SHIFT_PRESETS.map(preset => {
                const active = start === preset.start && end === preset.end;
                return <button key={preset.start} type="button" onClick={() => { setStart(preset.start); setEnd(preset.end); }} aria-pressed={active} style={{ padding: '8px 10px', borderRadius: 8, border: `1px solid ${active ? preset.color : C.border}`, background: active ? `${preset.bg}88` : C.card, color: active ? preset.color : C.text, fontFamily: 'inherit', cursor: 'pointer', textAlign: 'left' }}>
                  <span style={{ display: 'block', fontSize: 11, fontWeight: 800 }}>{t(preset.label)}</span>
                  <span style={{ fontSize: 10 }}>{preset.start}–{preset.end}</span>
                </button>;
              })}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <label style={{ fontSize: 10, color: C.muted, fontWeight: 700 }}>{t('START')}<input type="time" value={start} onChange={event => setStart(event.target.value)} style={{ width: '100%', height: 40, boxSizing: 'border-box', display: 'block', marginTop: 4, padding: '0 8px', border: `1px solid ${C.border}`, borderRadius: 7, background: C.card, color: C.text, font: 'inherit', fontSize: 13 }} /></label>
              <label style={{ fontSize: 10, color: C.muted, fontWeight: 700 }}>{t('END')}<input type="time" value={end} onChange={event => setEnd(event.target.value)} style={{ width: '100%', height: 40, boxSizing: 'border-box', display: 'block', marginTop: 4, padding: '0 8px', border: `1px solid ${C.border}`, borderRadius: 7, background: C.card, color: C.text, font: 'inherit', fontSize: 13 }} /></label>
            </div>
          </section>
        </div>

        <footer style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', padding: '12px 16px', background: C.surface, borderTop: `1px solid ${C.border}`, flexShrink: 0 }}>
          <div style={{ fontSize: 11, color: C.muted }}>{employeeIds.length && dayKeys.length ? t('This will add up to {count} shifts; existing assignments and full days are skipped.', { count: employeeIds.length * dayKeys.length }) : t('Select at least one employee and one day.')}</div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginLeft: 'auto' }}>
            <button type="button" onClick={onClose} style={{ minHeight: 40, padding: '8px 13px', borderRadius: 8, border: `1px solid ${C.border}`, background: C.card, color: C.text, fontFamily: 'inherit', fontSize: 12, cursor: 'pointer' }}>{t('Cancel')}</button>
            <button type="button" disabled={!employeeIds.length || !dayKeys.length} onClick={() => onApply({ employeeIds, dayKeys, start, end })} style={{ minHeight: 40, padding: '8px 14px', borderRadius: 8, border: 0, background: employeeIds.length && dayKeys.length ? C.gold : C.border, color: employeeIds.length && dayKeys.length ? '#fff' : C.muted, fontFamily: 'inherit', fontSize: 12, fontWeight: 800, cursor: employeeIds.length && dayKeys.length ? 'pointer' : 'not-allowed' }}>{t('Apply repeating shifts')}</button>
          </div>
        </footer>
      </section>
    </div>, document.body,
  );
}
