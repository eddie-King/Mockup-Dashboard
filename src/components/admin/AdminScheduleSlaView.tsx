import { useState } from 'react';
import {
  Calendar,
  Info,
  Pencil,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  INITIAL_SCHEDULES,
  INITIAL_SLA_POLICIES,
  type SlaPolicy,
  type WorkingSchedule,
} from '../../data/adminConfigData';
import {
  ADMIN_BTN_OUTLINE,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD,
  ADMIN_INPUT,
  ADMIN_LABEL,
  ADMIN_SECTION_TITLE,
  AdminPagination,
  ConfirmDeleteModal,
  WorkcodePickerModal,
} from './AdminShared';

export function AdminWorkingHoursView({ onNotify }: { onNotify: (msg: string) => void }) {
  const [schedules, setSchedules] = useState<WorkingSchedule[]>(INITIAL_SCHEDULES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_SCHEDULES[0].id);
  const [holidayDate, setHolidayDate] = useState('');
  const [holidayEndDate, setHolidayEndDate] = useState('');
  const [holidayName, setHolidayName] = useState('');
  const [holidayIsRange, setHolidayIsRange] = useState(false);
  const [makeupDate, setMakeupDate] = useState('');
  const [makeupForDate, setMakeupForDate] = useState('');
  const [makeupStart, setMakeupStart] = useState('08:00');
  const [makeupEnd, setMakeupEnd] = useState('12:00');
  const [deleting, setDeleting] = useState<WorkingSchedule | null>(null);

  const selected = schedules.find((s) => s.id === selectedId) ?? schedules[0] ?? null;

  const updateSelected = (updater: (s: WorkingSchedule) => WorkingSchedule) => {
    if (!selected) return;
    setSchedules((prev) => prev.map((s) => (s.id === selected.id ? updater(s) : s)));
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex shrink-0 items-center justify-between">
        <div>
          <p className="text-[11.5px] text-slate-500">Cấu hình / Chất lượng dịch vụ</p>
          <h1 className="text-[18px] font-bold text-[#152836]">Lịch làm việc</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            const created: WorkingSchedule = {
              id: `sch-${Date.now()}`,
              name: `Lịch mới ${schedules.length + 1}`,
              usedByLabel: 'Dùng bởi Chưa dùng',
              days: INITIAL_SCHEDULES[0].days.map((d) => ({
                ...d,
                shifts: d.shifts.map((sh) => ({ ...sh })),
              })),
              holidays: [],
              makeupDays: [],
            };
            setSchedules((prev) => [...prev, created]);
            setSelectedId(created.id);
            onNotify(`Đã tạo "${created.name}".`);
          }}
          className={ADMIN_BTN_PRIMARY}
        >
          <Plus size={14} /> Tạo lịch
        </button>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col gap-2 overflow-y-auto">
          {schedules.map((sch) => {
            const active = selected?.id === sch.id;
            return (
              <div
                key={sch.id}
                onClick={() => setSelectedId(sch.id)}
                className={`cursor-pointer rounded-lg border px-3.5 py-2.5 transition-colors ${
                  active
                    ? 'border-[#F76522] bg-[#FFF8F4]'
                    : 'border-[#E1E8EE] bg-white hover:bg-[#F7FAFC]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-[#1E3B50]">{sch.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{sch.usedByLabel}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 text-slate-400">
                    <Pencil size={13} className="hover:text-[#F76522]" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleting(sch);
                      }}
                      className="hover:text-rose-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </aside>

        <section className={`${ADMIN_CARD} flex min-h-0 flex-col overflow-y-auto p-5`}>
          {selected ? (
            <div className="space-y-5">
              <div className="flex items-center gap-2 border-b border-[#E5ECF1] pb-3">
                <input
                  type="text"
                  value={selected.name}
                  onChange={(e) => updateSelected((s) => ({ ...s, name: e.target.value }))}
                  className="rounded border border-transparent px-1 text-[16px] font-bold text-[#152836] hover:border-[#DCE4EB] focus:border-[#F76522] focus:outline-none"
                />
                <Pencil size={14} className="text-slate-400" />
              </div>

              {/* Weekly Schedule */}
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-[12.5px]">
                  <thead className="text-left text-[11.5px] font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="w-[110px] pb-2">Ngày</th>
                      <th className="w-[90px] pb-2">Làm việc</th>
                      <th className="pb-2">Ca làm việc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEF3F6]">
                    {selected.days.map((dayItem, dayIdx) => (
                      <tr key={dayItem.day}>
                        <td className="py-2.5 font-semibold text-[#1E3B50]">{dayItem.day}</td>
                        <td className="py-2.5">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={dayItem.enabled}
                            onClick={() =>
                              updateSelected((s) => ({
                                ...s,
                                days: s.days.map((d, i) =>
                                  i === dayIdx
                                    ? {
                                        ...d,
                                        enabled: !d.enabled,
                                        shifts:
                                          !d.enabled && d.shifts.length === 0
                                            ? [{ id: `sh-${Date.now()}`, start: '08:00', end: '12:00' }]
                                            : d.shifts,
                                      }
                                    : d
                                ),
                              }))
                            }
                            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                              dayItem.enabled ? 'bg-[#F76522]' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`inline-block size-3.5 transform rounded-full bg-white transition-transform ${
                                dayItem.enabled ? 'translate-x-4.5' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </td>
                        <td className="py-2.5">
                          {dayItem.enabled ? (
                            <div className="flex flex-wrap items-center gap-2">
                              {dayItem.shifts.map((sh, sIdx) => (
                                <div
                                  key={sh.id}
                                  className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#DCE4EB] bg-[#FAFBFD] px-2 py-1"
                                >
                                  <span className="text-[11px] font-semibold text-slate-500">
                                    CA {sIdx + 1}:
                                  </span>
                                  <input
                                    type="time"
                                    value={sh.start}
                                    onChange={(e) =>
                                      updateSelected((s) => ({
                                        ...s,
                                        days: s.days.map((d, i) =>
                                          i === dayIdx
                                            ? {
                                                ...d,
                                                shifts: d.shifts.map((x, j) =>
                                                  j === sIdx ? { ...x, start: e.target.value } : x
                                                ),
                                              }
                                            : d
                                        ),
                                      }))
                                    }
                                    className="rounded border border-[#CFD9E0] bg-white px-1.5 py-0.5 text-[11.5px]"
                                  />
                                  <span>–</span>
                                  <input
                                    type="time"
                                    value={sh.end}
                                    onChange={(e) =>
                                      updateSelected((s) => ({
                                        ...s,
                                        days: s.days.map((d, i) =>
                                          i === dayIdx
                                            ? {
                                                ...d,
                                                shifts: d.shifts.map((x, j) =>
                                                  j === sIdx ? { ...x, end: e.target.value } : x
                                                ),
                                              }
                                            : d
                                        ),
                                      }))
                                    }
                                    className="rounded border border-[#CFD9E0] bg-white px-1.5 py-0.5 text-[11.5px]"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateSelected((s) => ({
                                        ...s,
                                        days: s.days.map((d, i) =>
                                          i === dayIdx
                                            ? { ...d, shifts: d.shifts.filter((_, j) => j !== sIdx) }
                                            : d
                                        ),
                                      }))
                                    }
                                    className="text-slate-400 hover:text-rose-600"
                                  >
                                    <X size={13} />
                                  </button>
                                </div>
                              ))}
                              {dayItem.shifts.length < 2 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateSelected((s) => ({
                                      ...s,
                                      days: s.days.map((d, i) =>
                                        i === dayIdx
                                          ? {
                                              ...d,
                                              shifts: [
                                                ...d.shifts,
                                                { id: `sh-${Date.now()}`, start: '13:30', end: '17:30' },
                                              ],
                                            }
                                          : d
                                      ),
                                    }))
                                  }
                                  className="inline-flex h-8 items-center gap-1 rounded-[5px] bg-[#FFF0E6] px-2.5 text-[11.5px] font-semibold text-[#E25A1E] hover:bg-[#FFE3D0]"
                                >
                                  + Thêm ca
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-[12px] italic text-slate-400">Nghỉ</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Holidays & Makeup Days */}
              <div className="grid grid-cols-1 gap-5 border-t border-[#E5ECF1] pt-5 xl:grid-cols-2">
                <div className="space-y-3">
                  <h3 className="flex items-center gap-1.5 text-[12.5px] font-bold uppercase text-[#1E3B50]">
                    <Calendar size={14} className="text-[#F76522]" /> Ngày nghỉ lễ
                  </h3>
                  <div className="space-y-2.5 rounded-lg border border-[#E1E8EE] bg-[#FAFBFD] p-3">
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="font-semibold text-[#315C7C]">Chọn ngày nghỉ lễ mới:</span>
                      <label className="inline-flex items-center gap-1.5 text-slate-600">
                        <input
                          type="checkbox"
                          checked={holidayIsRange}
                          onChange={(e) => setHolidayIsRange(e.target.checked)}
                          className="accent-[#F76522]"
                        />
                        Nghỉ nhiều ngày (Khoảng ngày)
                      </label>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="date"
                        value={holidayDate}
                        onChange={(e) => setHolidayDate(e.target.value)}
                        className={ADMIN_INPUT}
                      />
                      {holidayIsRange && (
                        <input
                          type="date"
                          value={holidayEndDate}
                          onChange={(e) => setHolidayEndDate(e.target.value)}
                          className={ADMIN_INPUT}
                        />
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={holidayName}
                        onChange={(e) => setHolidayName(e.target.value)}
                        placeholder="Tên ngày lễ (VD: Tết Dương lịch, Quốc khánh...)"
                        className={ADMIN_INPUT}
                      />
                      <button
                        type="button"
                        disabled={!holidayDate || !holidayName.trim()}
                        onClick={() => {
                          updateSelected((s) => ({
                            ...s,
                            holidays: [
                              ...s.holidays,
                              {
                                id: `hol-${Date.now()}`,
                                date: holidayDate,
                                endDate: holidayIsRange ? holidayEndDate : undefined,
                                name: holidayName.trim(),
                                isRange: holidayIsRange,
                              },
                            ],
                          }));
                          setHolidayDate('');
                          setHolidayEndDate('');
                          setHolidayName('');
                        }}
                        className={ADMIN_BTN_PRIMARY}
                      >
                        + Thêm ngày lễ
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {selected.holidays.map((hol) => (
                      <div
                        key={hol.id}
                        className="flex items-center justify-between rounded-md border border-[#E6EDF2] bg-white px-3 py-2 text-[12.5px]"
                      >
                        <span className="font-medium text-[#28485F]">
                          {hol.date}
                          {hol.isRange && hol.endDate ? ` – ${hol.endDate}` : ''} · {hol.name}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateSelected((s) => ({
                              ...s,
                              holidays: s.holidays.filter((x) => x.id !== hol.id),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="flex items-center gap-1.5 text-[12.5px] font-bold uppercase text-[#1E3B50]">
                    <Calendar size={14} className="text-[#F76522]" /> Ngày làm bù
                  </h3>
                  <div className="space-y-2.5 rounded-lg border border-[#E1E8EE] bg-[#FAFBFD] p-3">
                    <p className="text-[12px] font-semibold text-[#315C7C]">
                      Chọn ngày làm bù mới:
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-600">
                          Ngày đi làm bù <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="date"
                          value={makeupDate}
                          onChange={(e) => setMakeupDate(e.target.value)}
                          className={ADMIN_INPUT}
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] text-slate-600">
                          Làm bù cho ngày <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="date"
                          value={makeupForDate}
                          onChange={(e) => setMakeupForDate(e.target.value)}
                          className={ADMIN_INPUT}
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-slate-500">CA 1:</span>
                      <input
                        type="time"
                        value={makeupStart}
                        onChange={(e) => setMakeupStart(e.target.value)}
                        className="rounded border border-[#CFD9E0] bg-white px-2 py-1 text-[12px]"
                      />
                      <span>–</span>
                      <input
                        type="time"
                        value={makeupEnd}
                        onChange={(e) => setMakeupEnd(e.target.value)}
                        className="rounded border border-[#CFD9E0] bg-white px-2 py-1 text-[12px]"
                      />
                      <button
                        type="button"
                        disabled={!makeupDate || !makeupForDate}
                        onClick={() => {
                          updateSelected((s) => ({
                            ...s,
                            makeupDays: [
                              ...s.makeupDays,
                              {
                                id: `mk-${Date.now()}`,
                                date: makeupDate,
                                forDate: makeupForDate,
                                shifts: [{ id: `ms-${Date.now()}`, start: makeupStart, end: makeupEnd }],
                              },
                            ],
                          }));
                          setMakeupDate('');
                          setMakeupForDate('');
                        }}
                        className={`ml-auto ${ADMIN_BTN_PRIMARY}`}
                      >
                        + Thêm ngày làm bù
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {selected.makeupDays.map((mk) => (
                      <div
                        key={mk.id}
                        className="flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-[12.5px]"
                      >
                        <div>
                          <p className="font-semibold text-[#1E3B50]">
                            {mk.date} · Làm bù ngày {mk.forDate}
                          </p>
                          <p className="text-[11px] text-slate-600">
                            Giờ làm bù:{' '}
                            {mk.shifts.map((s) => `${s.start} – ${s.end}`).join(', ')}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            updateSelected((s) => ({
                              ...s,
                              makeupDays: s.makeupDays.filter((x) => x.id !== mk.id),
                            }))
                          }
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#E5ECF1] pt-3">
                <button
                  type="button"
                  onClick={() => setSchedules(INITIAL_SCHEDULES)}
                  className={ADMIN_BTN_SECONDARY}
                >
                  Hủy thay đổi
                </button>
                <button
                  type="button"
                  onClick={() => onNotify(`Đã lưu lịch làm việc "${selected.name}".`)}
                  className={ADMIN_BTN_PRIMARY}
                >
                  <Save size={14} /> Lưu
                </button>
              </div>
            </div>
          ) : (
            <p className="py-12 text-center text-slate-400">Chọn một lịch làm việc.</p>
          )}
        </section>
      </div>

      {deleting && (
        <ConfirmDeleteModal
          message={`Bạn có chắc muốn xóa lịch làm việc "${deleting.name}"?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            setSchedules((prev) => prev.filter((s) => s.id !== deleting.id));
            onNotify(`Đã xóa lịch "${deleting.name}".`);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function formatDuration(days: number, hours: number, minutes: number): string {
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} ngày`);
  if (hours > 0) parts.push(`${hours} giờ`);
  if (minutes > 0) parts.push(`${minutes} phút`);
  return parts.length ? parts.join(' ') : '0 phút';
}

export function AdminSlaView({
  onNotify,
  onNavigateWorkingHours,
}: {
  onNotify: (msg: string) => void;
  onNavigateWorkingHours: () => void;
}) {
  const [policies, setPolicies] = useState<SlaPolicy[]>(INITIAL_SLA_POLICIES);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(INITIAL_SLA_POLICIES[0].id);
  const [wcPickerOpen, setWcPickerOpen] = useState(false);
  const [deleting, setDeleting] = useState<SlaPolicy | null>(null);

  const filtered = policies.filter((p) =>
    p.name.toLowerCase().includes(query.trim().toLowerCase())
  );
  const selected = policies.find((p) => p.id === selectedId) ?? filtered[0] ?? null;

  const updateSelected = (updater: (p: SlaPolicy) => SlaPolicy) => {
    if (!selected) return;
    setPolicies((prev) => prev.map((p) => (p.id === selected.id ? updater(p) : p)));
  };

  const scheduleName = (id: string) =>
    INITIAL_SCHEDULES.find((s) => s.id === id)?.name ?? '24/7';

  const totalMinutes = selected
    ? selected.days * 24 * 60 + selected.hours * 60 + selected.minutes
    : 0;
  const warnMinutes = Math.round((totalMinutes * (selected?.warnPercent ?? 0)) / 100);
  const warnH = Math.floor(warnMinutes / 60);
  const warnM = warnMinutes % 60;

  return (
    <div className="grid h-full min-h-0 grid-cols-1 gap-3 lg:grid-cols-[310px_minmax(0,1fr)]">
      <aside className={`${ADMIN_CARD} flex min-h-0 flex-col`}>
        <div className="flex items-center justify-between gap-2 px-3.5 pt-3.5 pb-2.5">
          <h2 className="text-[14px] font-bold text-[#152836]">Chính sách thời hạn xử lý</h2>
          <button
            type="button"
            onClick={() => {
              const created: SlaPolicy = {
                id: `sla-${Date.now()}`,
                name: `Chính sách SLA mới ${policies.length + 1}`,
                days: 1,
                hours: 0,
                minutes: 0,
                scheduleId: 'sch-hn',
                warnPercent: 70,
                workcodes: [],
              };
              setPolicies((prev) => [created, ...prev]);
              setSelectedId(created.id);
              onNotify(`Đã tạo "${created.name}".`);
            }}
            className={ADMIN_BTN_OUTLINE}
          >
            + Thêm mới
          </button>
        </div>
        <div className="px-3.5 pb-2.5">
          <div className="relative">
            <Search size={14} className="pointer-events-none absolute top-2.5 left-2.5 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm SLA..."
              className={`${ADMIN_INPUT} pl-8`}
            />
          </div>
        </div>
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3.5 pb-3">
          {filtered.map((pol) => {
            const active = selected?.id === pol.id;
            return (
              <div
                key={pol.id}
                onClick={() => setSelectedId(pol.id)}
                className={`cursor-pointer rounded-lg border px-3 py-2.5 transition-colors ${
                  active
                    ? 'border-[#F76522] bg-[#FFF4EC]'
                    : 'border-[#E1E8EE] bg-white hover:bg-[#F7FAFC]'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-bold text-[#1E3B50]">{pol.name}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {formatDuration(pol.days, pol.hours, pol.minutes)} ·{' '}
                      {scheduleName(pol.scheduleId)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 text-slate-400">
                    <Pencil size={13} className="hover:text-[#F76522]" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleting(pol);
                      }}
                      className="hover:text-rose-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <AdminPagination
          total={filtered.length}
          page={1}
          pageSize={10}
          onPageChange={() => {}}
          compact
        />
      </aside>

      <section className={`${ADMIN_CARD} flex min-h-0 flex-col overflow-y-auto p-5`}>
        {selected ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5ECF1] pb-3.5">
              <input
                type="text"
                value={selected.name}
                onChange={(e) => updateSelected((p) => ({ ...p, name: e.target.value }))}
                className="min-w-[260px] flex-1 rounded border border-transparent px-1 text-[17px] font-bold text-[#152836] hover:border-[#DCE4EB] focus:border-[#F76522] focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDeleting(selected)}
                  className="grid size-8 place-items-center rounded text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Xóa chính sách"
                >
                  <Trash2 size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => onNotify('Đã hủy các thay đổi chưa lưu.')}
                  className={ADMIN_BTN_SECONDARY}
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={() => onNotify(`Đã lưu cấu hình SLA "${selected.name}".`)}
                  className={ADMIN_BTN_PRIMARY}
                >
                  ✓ Lưu cấu hình
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label className={ADMIN_LABEL}>
                  Thời hạn xử lý <span className="text-rose-500">*</span>
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    value={selected.days}
                    onChange={(e) =>
                      updateSelected((p) => ({ ...p, days: Math.max(0, Number(e.target.value)) }))
                    }
                    className="h-9 w-16 rounded-[5px] border border-[#CFD9E0] px-2 text-center text-[13px] font-semibold"
                  />
                  <span className="text-[12.5px] text-slate-600">ngày</span>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={selected.hours}
                    onChange={(e) =>
                      updateSelected((p) => ({ ...p, hours: Math.max(0, Number(e.target.value)) }))
                    }
                    className="h-9 w-16 rounded-[5px] border border-[#CFD9E0] px-2 text-center text-[13px] font-semibold"
                  />
                  <span className="text-[12.5px] text-slate-600">giờ</span>
                  <input
                    type="number"
                    min={0}
                    max={59}
                    value={selected.minutes}
                    onChange={(e) =>
                      updateSelected((p) => ({
                        ...p,
                        minutes: Math.max(0, Number(e.target.value)),
                      }))
                    }
                    className="h-9 w-16 rounded-[5px] border border-[#CFD9E0] px-2 text-center text-[13px] font-semibold"
                  />
                  <span className="text-[12.5px] text-slate-600">phút</span>
                </div>
                <p className="mt-1.5 text-[11.5px] text-slate-500">
                  Tổng thời hạn cam kết xử lý:{' '}
                  <strong className="text-[#152836]">
                    {formatDuration(selected.days, selected.hours, selected.minutes)}
                  </strong>
                </p>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className="text-[12px] font-semibold text-[#315C7C]">
                    Lịch áp dụng <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={onNavigateWorkingHours}
                    className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#F76522] hover:underline"
                  >
                    <Calendar size={12} /> Quản lý lịch làm việc
                  </button>
                </div>
                <select
                  value={selected.scheduleId}
                  onChange={(e) => updateSelected((p) => ({ ...p, scheduleId: e.target.value }))}
                  className={ADMIN_INPUT}
                >
                  {INITIAL_SCHEDULES.map((sch) => (
                    <option key={sch.id} value={sch.id}>
                      {sch.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11.5px] text-slate-500">
                  Lấy tự động từ danh mục lịch làm việc đã cấu hình.
                </p>
              </div>
            </div>

            <div className="border-t border-[#E5ECF1] pt-4">
              <label className={ADMIN_LABEL}>Cảnh báo sắp quá hạn</label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="range"
                  min={10}
                  max={95}
                  value={selected.warnPercent}
                  onChange={(e) =>
                    updateSelected((p) => ({ ...p, warnPercent: Number(e.target.value) }))
                  }
                  className="w-60 accent-[#F76522]"
                />
                <span className="text-[13px] font-bold text-[#152836]">{selected.warnPercent}%</span>
                <span className="text-[12.5px] text-slate-600">
                  — cảnh báo agent &amp; supervisor sau{' '}
                  <strong>
                    {warnH} giờ {warnM} phút
                  </strong>{' '}
                  làm việc
                </span>
              </div>
            </div>

            <div className="border-t border-[#E5ECF1] pt-4">
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className={ADMIN_SECTION_TITLE}>Danh sách Workcode</h3>
                <button
                  type="button"
                  onClick={() => setWcPickerOpen(true)}
                  className={ADMIN_BTN_PRIMARY}
                >
                  <Plus size={14} /> Chọn
                </button>
              </div>
              <div className="overflow-hidden rounded border border-[#E1E8EE]">
                <table className="w-full border-collapse text-[12.5px]">
                  <thead className="bg-[#E6EEF3] text-left text-[#315C7C]">
                    <tr>
                      <th className="w-[82px] border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                        Hành động
                      </th>
                      <th className="w-[64px] border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                        STT
                      </th>
                      <th className="border-b border-[#D6E0E8] px-3 py-2 font-semibold">
                        Tên Workcode ↑
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EDF2F6]">
                    {selected.workcodes.map((wc, idx) => (
                      <tr key={wc}>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateSelected((p) => ({
                                ...p,
                                workcodes: p.workcodes.filter((x) => x !== wc),
                              }))
                            }
                            className="text-slate-400 hover:text-rose-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                        <td className="px-3 py-2 text-[#52718A]">{idx + 1}</td>
                        <td className="px-3 py-2 text-[#28485F]">{wc}</td>
                      </tr>
                    ))}
                    {selected.workcodes.length === 0 && (
                      <tr>
                        <td colSpan={3} className="px-3 py-5 text-center text-slate-400">
                          Chưa gắn Workcode nào cho chính sách này.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <AdminPagination
                  total={selected.workcodes.length}
                  page={1}
                  pageSize={10}
                  onPageChange={() => {}}
                  compact
                />
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-[#DCE6EE] bg-[#F7FAFC] px-3.5 py-2.5 text-[12px] text-[#456379]">
              <Info size={15} className="mt-0.5 shrink-0 text-[#315C7C]" />
              <span>
                Ví dụ: ticket tạo lúc 16:00 Thứ Sáu → hạn sau{' '}
                <strong>{formatDuration(selected.days, selected.hours, selected.minutes)}</strong>{' '}
                làm việc theo lịch <strong>&ldquo;{scheduleName(selected.scheduleId)}&rdquo;</strong>,
                hệ thống tự động bỏ qua giờ ngoài ca làm việc, ngày nghỉ và ngày lễ theo cấu hình.
              </span>
            </div>
          </div>
        ) : (
          <p className="py-12 text-center text-slate-400">Chọn một chính sách SLA.</p>
        )}
      </section>

      {wcPickerOpen && selected && (
        <WorkcodePickerModal
          selected={selected.workcodes}
          onClose={() => setWcPickerOpen(false)}
          onConfirm={(workcodes) => {
            updateSelected((p) => ({ ...p, workcodes }));
            onNotify(`Đã cập nhật ${workcodes.length} Workcode cho "${selected.name}".`);
            setWcPickerOpen(false);
          }}
        />
      )}

      {deleting && (
        <ConfirmDeleteModal
          message={`Bạn có chắc muốn xóa chính sách SLA "${deleting.name}"?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            setPolicies((prev) => prev.filter((p) => p.id !== deleting.id));
            onNotify(`Đã xóa SLA "${deleting.name}".`);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}
