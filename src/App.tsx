import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import defaultProfilePhoto from './assets/Man.png'

type Biomarker = {
  name: Record<Lang, string>
  value: string
  status: 'good' | 'watch' | 'risk'
  history: Array<{ date: string; value: number }>
  normal: [number, number]
}

type BodySystem = {
  id: string
  icon: string
  name: Record<Lang, string>
  shortName: Record<Lang, string>
  age: number
  delta: number
  note: Record<Lang, string>
  biomarkers: Biomarker[]
}

type Lang = 'en' | 'ru'
type View = 'overview' | 'analyses'
type LifestyleFactor = 'alcohol' | 'smoking' | 'sport'

type RadarTickProps = {
  x?: number | string
  y?: number | string
  textAnchor?: string
  payload?: {
    value?: string
    index?: number
  }
}

const copy: Record<Lang, {
  notebook: string
  title: string
  biologicalYears: string
  profileAlt: string
  uploadPhoto: string
  profileName: string
  calendarAge: string
  lifestyleFactors: Record<LifestyleFactor, string>
  stats: Array<[string, string]>
  systemsOverview: string
  analyses: string
  lowerIsYounger: string
  notesTitle: string
  notes: string[]
  yearsShort: string
  recommendationTitle: string
  recommendations: {
    normal: string
    low: string
    high: string
  }
  status: Record<Biomarker['status'], string>
  footerNotebook: string
  lastSample: string
  language: string
}> = {
  en: {
    notebook: 'Personal field notebook',
    title: 'Health Capital',
    biologicalYears: 'biological years',
    profileAlt: 'Profile',
    uploadPhoto: 'Upload photo',
    profileName: 'Name Sourname',
    calendarAge: '39 calendar years',
    lifestyleFactors: {
      alcohol: 'Alcohol',
      smoking: 'Smoking',
      sport: 'Sport',
    },
    stats: [
      ['-4', 'age gap'],
      ['16', 'markers'],
      ['4', 'measurements'],
    ],
    systemsOverview: 'Systems Overview',
    analyses: 'Analyses',
    lowerIsYounger: 'lower is younger',
    notesTitle: "Today's Notes",
    notes: [
      'Best leverage: keep sleep rhythm stable and retest inflammation after a calmer week.',
      'Cardio and metabolic systems are ahead of calendar age.',
      'Next check-in: add blood pressure and waist trend to the notebook.',
    ],
    yearsShort: 'yrs',
    recommendationTitle: 'Recommendation',
    recommendations: {
      normal: 'Within the reference range. Keep the current routine and monitor the trend.',
      low: 'Below the reference range. Review recovery, nutrition, and retest if the trend continues.',
      high: 'Above the reference range. Reduce load where relevant and retest after a calmer period.',
    },
    status: {
      good: 'good',
      watch: 'watch',
      risk: 'risk',
    },
    footerNotebook: 'Health Capital notebook',
    lastSample: 'Last sample: Apr 2026',
    language: 'Language',
  },
  ru: {
    notebook: 'Личный полевой дневник',
    title: 'Капитал Здоровья',
    biologicalYears: 'биологических лет',
    profileAlt: 'Профиль',
    uploadPhoto: 'Загрузить фото',
    profileName: 'Имя Фамилия',
    calendarAge: '39 календарных лет',
    lifestyleFactors: {
      alcohol: 'Алкоголь',
      smoking: 'Курение',
      sport: 'Спорт',
    },
    stats: [
      ['-4', 'разница возраста'],
      ['16', 'маркеров'],
      ['4', 'измерения'],
    ],
    systemsOverview: 'Обзор систем',
    analyses: 'Анализы',
    lowerIsYounger: 'меньше значит моложе',
    notesTitle: 'Заметки на сегодня',
    notes: [
      'Главный рычаг: сохранить стабильный сон и повторить воспалительные маркеры после более спокойной недели.',
      'Кардио и метаболическая системы сейчас моложе календарного возраста.',
      'Следующая проверка: добавить давление и динамику талии в дневник.',
    ],
    yearsShort: 'лет',
    recommendationTitle: 'Рекомендация',
    recommendations: {
      normal: 'Показатель в зоне нормы. Сохраняйте текущий режим и следите за динамикой.',
      low: 'Показатель ниже зоны нормы. Проверьте восстановление, питание и повторите замер при сохранении тренда.',
      high: 'Показатель выше зоны нормы. Снизьте релевантную нагрузку и повторите замер после более спокойного периода.',
    },
    status: {
      good: 'норма',
      watch: 'наблюдать',
      risk: 'риск',
    },
    footerNotebook: 'Дневник Капитал Здоровья',
    lastSample: 'Последний замер: апрель 2026',
    language: 'Язык',
  },
}

const systems: BodySystem[] = [
  {
    id: 'endocrine',
    icon: '∆',
    name: { en: 'Endocrine system', ru: 'Эндокринная система' },
    shortName: { en: 'Endocrine', ru: 'Эндокринная' },
    age: 43,
    delta: 4,
    note: {
      en: 'Glucose and thyroid rhythm are in a steady range.',
      ru: 'Глюкоза и тиреоидный ритм держатся в устойчивом диапазоне.',
    },
    biomarkers: [
      {
        name: { en: 'Fasting glucose', ru: 'Глюкоза натощак' },
        value: '5.9 mmol/L',
        status: 'good',
        normal: [3.9, 5.5],
        history: [
          { date: 'Jan', value: 5.4 },
          { date: 'Feb', value: 5.7 },
          { date: 'Mar', value: 5.8 },
          { date: 'Apr', value: 5.9 },
        ],
      },
      {
        name: { en: 'TSH rhythm', ru: 'Ритм ТТГ' },
        value: '1.7 mIU/L',
        status: 'good',
        normal: [0.4, 4],
        history: [
          { date: 'Jan', value: 1.4 },
          { date: 'Feb', value: 1.6 },
          { date: 'Mar', value: 1.8 },
          { date: 'Apr', value: 1.7 },
        ],
      },
    ],
  },
  {
    id: 'cardiovascular',
    icon: '♡',
    name: { en: 'Cardiovascular system', ru: 'Сердечно-сосудистая система' },
    shortName: { en: 'Cardio', ru: 'Сердечно-сосуд.' },
    age: 45,
    delta: 6,
    note: {
      en: 'Pulse recovery and lipid rhythm look steady.',
      ru: 'Восстановление пульса и липидный ритм выглядят устойчиво.',
    },
    biomarkers: [
      {
        name: { en: 'Resting pulse', ru: 'Пульс покоя' },
        value: '68 bpm',
        status: 'good',
        normal: [50, 70],
        history: [
          { date: 'Jan', value: 62 },
          { date: 'Feb', value: 64 },
          { date: 'Mar', value: 66 },
          { date: 'Apr', value: 68 },
        ],
      },
      {
        name: { en: 'LDL balance', ru: 'Баланс ЛПНП' },
        value: '3.2 mmol/L',
        status: 'watch',
        normal: [1.4, 3],
        history: [
          { date: 'Jan', value: 2.6 },
          { date: 'Feb', value: 2.8 },
          { date: 'Mar', value: 3.1 },
          { date: 'Apr', value: 3.2 },
        ],
      },
    ],
  },
  {
    id: 'digestive',
    icon: '◌',
    name: { en: 'Digestive system', ru: 'Пищеварительная система' },
    shortName: { en: 'Digestive', ru: 'Пищеварит.' },
    age: 42,
    delta: 3,
    note: {
      en: 'Liver enzymes and digestion markers are balanced.',
      ru: 'Печеночные ферменты и маркеры пищеварения в балансе.',
    },
    biomarkers: [
      {
        name: { en: 'ALT', ru: 'АЛТ' },
        value: '24 U/L',
        status: 'good',
        normal: [0, 40],
        history: [
          { date: 'Jan', value: 22 },
          { date: 'Feb', value: 28 },
          { date: 'Mar', value: 31 },
          { date: 'Apr', value: 34 },
        ],
      },
      {
        name: { en: 'Digestive comfort', ru: 'Комфорт ЖКТ' },
        value: '7/10',
        status: 'good',
        normal: [7, 10],
        history: [
          { date: 'Jan', value: 8 },
          { date: 'Feb', value: 7.5 },
          { date: 'Mar', value: 7.2 },
          { date: 'Apr', value: 7 },
        ],
      },
    ],
  },
  {
    id: 'respiratory',
    icon: '⌁',
    name: { en: 'Respiratory system', ru: 'Дыхательная система' },
    shortName: { en: 'Respiratory', ru: 'Дыхательная' },
    age: 38,
    delta: -1,
    note: {
      en: 'Oxygen saturation and breath reserve look strong.',
      ru: 'Сатурация и дыхательный резерв выглядят сильными.',
    },
    biomarkers: [
      {
        name: { en: 'SpO2 average', ru: 'Средняя SpO2' },
        value: '98%',
        status: 'good',
        normal: [95, 100],
        history: [
          { date: 'Jan', value: 98 },
          { date: 'Feb', value: 98 },
          { date: 'Mar', value: 97 },
          { date: 'Apr', value: 98 },
        ],
      },
      {
        name: { en: 'Breath reserve', ru: 'Дыхательный резерв' },
        value: '42 sec',
        status: 'good',
        normal: [35, 60],
        history: [
          { date: 'Jan', value: 38 },
          { date: 'Feb', value: 40 },
          { date: 'Mar', value: 42 },
          { date: 'Apr', value: 42 },
        ],
      },
    ],
  },
  {
    id: 'immune',
    icon: '✦',
    name: { en: 'Immune system', ru: 'Иммунная система' },
    shortName: { en: 'Immune', ru: 'Иммунная' },
    age: 47,
    delta: 8,
    note: {
      en: 'CRP trend deserves another measurement after recovery week.',
      ru: 'Динамику CRP стоит повторно проверить после недели восстановления.',
    },
    biomarkers: [
      {
        name: { en: 'hs-CRP', ru: 'hs-CRP' },
        value: '2.1 mg/L',
        status: 'watch',
        normal: [0, 1],
        history: [
          { date: 'Jan', value: 1.1 },
          { date: 'Feb', value: 1.4 },
          { date: 'Mar', value: 1.8 },
          { date: 'Apr', value: 2.1 },
        ],
      },
      {
        name: { en: 'Neutrophil ratio', ru: 'Доля нейтрофилов' },
        value: '61%',
        status: 'good',
        normal: [40, 60],
        history: [
          { date: 'Jan', value: 51 },
          { date: 'Feb', value: 54 },
          { date: 'Mar', value: 58 },
          { date: 'Apr', value: 61 },
        ],
      },
    ],
  },
  {
    id: 'nervous',
    icon: '☾',
    name: { en: 'Nervous system', ru: 'Нервная система' },
    shortName: { en: 'Nervous', ru: 'Нервная' },
    age: 44,
    delta: 5,
    note: {
      en: 'HRV and sleep depth are carrying the biological age down.',
      ru: 'HRV и глубина сна заметно снижают биологический возраст.',
    },
    biomarkers: [
      {
        name: { en: 'HRV overnight', ru: 'HRV ночью' },
        value: '49 ms',
        status: 'good',
        normal: [55, 90],
        history: [
          { date: 'Jan', value: 62 },
          { date: 'Feb', value: 58 },
          { date: 'Mar', value: 54 },
          { date: 'Apr', value: 49 },
        ],
      },
      {
        name: { en: 'Sleep debt', ru: 'Дефицит сна' },
        value: '56 min',
        status: 'good',
        normal: [0, 30],
        history: [
          { date: 'Jan', value: 22 },
          { date: 'Feb', value: 34 },
          { date: 'Mar', value: 48 },
          { date: 'Apr', value: 56 },
        ],
      },
    ],
  },
  {
    id: 'musculoskeletal',
    icon: '◇',
    name: { en: 'Musculoskeletal system', ru: 'Опорно-двигательная система' },
    shortName: { en: 'Muscle-skeletal', ru: 'Опорно-двиг.' },
    age: 41,
    delta: 2,
    note: {
      en: 'Strength cadence and joint load are trending younger.',
      ru: 'Силовой ритм и нагрузка суставов идут в сторону омоложения.',
    },
    biomarkers: [
      {
        name: { en: 'Grip strength', ru: 'Сила хвата' },
        value: '52 kg',
        status: 'good',
        normal: [45, 65],
        history: [
          { date: 'Jan', value: 56 },
          { date: 'Feb', value: 54 },
          { date: 'Mar', value: 53 },
          { date: 'Apr', value: 52 },
        ],
      },
      {
        name: { en: 'Mobility score', ru: 'Мобильность' },
        value: '6.8/10',
        status: 'good',
        normal: [7, 10],
        history: [
          { date: 'Jan', value: 7.8 },
          { date: 'Feb', value: 7.4 },
          { date: 'Mar', value: 7 },
          { date: 'Apr', value: 6.8 },
        ],
      },
    ],
  },
  {
    id: 'metabolic',
    icon: '⊙',
    name: { en: 'Metabolic system', ru: 'Метаболическая система' },
    shortName: { en: 'Metabolic', ru: 'Метаболич.' },
    age: 40,
    delta: 1,
    note: {
      en: 'Triglycerides and insulin sensitivity are the strongest signals.',
      ru: 'Триглицериды и чувствительность к инсулину дают сильный сигнал.',
    },
    biomarkers: [
      {
        name: { en: 'Triglycerides', ru: 'Триглицериды' },
        value: '1.8 mmol/L',
        status: 'good',
        normal: [0.4, 1.7],
        history: [
          { date: 'Jan', value: 1.1 },
          { date: 'Feb', value: 1.3 },
          { date: 'Mar', value: 1.6 },
          { date: 'Apr', value: 1.8 },
        ],
      },
      {
        name: { en: 'Insulin sensitivity', ru: 'Чувствительность к инсулину' },
        value: '1.6 HOMA-IR',
        status: 'good',
        normal: [0.5, 1.4],
        history: [
          { date: 'Jan', value: 1.1 },
          { date: 'Feb', value: 1.2 },
          { date: 'Mar', value: 1.4 },
          { date: 'Apr', value: 1.6 },
        ],
      },
    ],
  },
]

const chronologicalAge = 39
const profilePhotoStorageKey = 'bioage-profile-photo'
const lifestyleFactorDeltas: Record<LifestyleFactor, number> = {
  alcohol: 2,
  smoking: 5,
  sport: -3,
}
const lifestyleFactorOrder: LifestyleFactor[] = ['alcohol', 'smoking', 'sport']

function statusClass(status: Biomarker['status']) {
  if (status === 'good') return 'border-[var(--accent-green-border)] bg-[var(--accent-green-bg)] text-[var(--accent-green)]'
  if (status === 'risk') return 'border-[var(--accent-red-border)] bg-[var(--accent-red-bg)] text-[var(--accent-red)]'
  return 'border-[var(--accent-amber-border)] bg-[var(--accent-amber-bg)] text-[var(--accent-amber)]'
}

function markerDomain(marker: Biomarker): [number, number] {
  const values = marker.history.map((point) => point.value)
  const min = Math.min(marker.normal[0], ...values)
  const max = Math.max(marker.normal[1], ...values)
  const normalSpan = marker.normal[1] - marker.normal[0]
  const valueSpan = max - min
  const padding = Math.max(normalSpan * 0.16, valueSpan * 0.18, 0.2)

  return [
    Number(Math.max(0, min - padding).toFixed(2)),
    Number((max + padding).toFixed(2)),
  ]
}

function formatMarkerValue(value: number | string) {
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return String(value)
  return numericValue.toFixed(1)
}

function markerRecommendation(marker: Biomarker, t: (typeof copy)[Lang]) {
  const currentValue = marker.history.at(-1)?.value ?? 0
  if (currentValue < marker.normal[0]) return t.recommendations.low
  if (currentValue > marker.normal[1]) return t.recommendations.high
  return t.recommendations.normal
}

function MarkerTrendChart({ marker, lang }: { marker: Biomarker; lang: Lang }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={marker.history} className="pencil-chart marker-chart" margin={{ left: 4, right: 8, top: 6, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <ReferenceArea
          y1={marker.normal[0]}
          y2={marker.normal[1]}
          fill="rgba(74, 124, 89, 0.18)"
          stroke="rgba(74, 124, 89, 0.42)"
          strokeDasharray="4 3"
        />
        <ReferenceLine y={marker.normal[0]} stroke="rgba(74, 124, 89, 0.65)" strokeDasharray="3 3" />
        <ReferenceLine y={marker.normal[1]} stroke="rgba(74, 124, 89, 0.65)" strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis domain={markerDomain(marker)} tickFormatter={formatMarkerValue} width={42} />
        <Tooltip formatter={(value) => formatMarkerValue(value as number | string)} />
        <Line
          className="sketch-filter"
          dataKey="value"
          name={marker.name[lang]}
          dot={{ r: 3, fill: '#5a4a3a', strokeWidth: 0 }}
          stroke="#5a4a3a"
          strokeDasharray="7 4"
          strokeWidth={2}
          type="monotone"
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

function App() {
  const [lang, setLang] = useState<Lang>('ru')
  const t = copy[lang]
  const [profilePhoto, setProfilePhoto] = useState(defaultProfilePhoto)
  const [openSystems, setOpenSystems] = useState(() => new Set(systems.map((system) => system.id)))
  const [selectedSystemId, setSelectedSystemId] = useState(systems[0].id)
  const [hoveredSystemId, setHoveredSystemId] = useState<string | null>(null)
  const [view, setView] = useState<View>('overview')
  const [selectedFactors, setSelectedFactors] = useState(() => new Set<LifestyleFactor>())
  const lifestyleDelta = useMemo(
    () => Array.from(selectedFactors).reduce((sum, factor) => sum + lifestyleFactorDeltas[factor], 0),
    [selectedFactors],
  )
  const adjustedSystemAge = (system: BodySystem) => system.age + lifestyleDelta
  const adjustedSystemDelta = (system: BodySystem) => adjustedSystemAge(system) - chronologicalAge
  const averageAge = useMemo(
    () => Math.round(systems.reduce((sum, system) => sum + system.age + lifestyleDelta, 0) / systems.length),
    [lifestyleDelta],
  )
  const chartData = systems.map((system) => ({
    id: system.id,
    name: system.shortName[lang],
    age: adjustedSystemAge(system),
    chronologicalAge,
  }))
  const profileStats = [
    [`${averageAge - chronologicalAge > 0 ? '+' : ''}${averageAge - chronologicalAge}`, t.stats[0][1]],
    t.stats[1],
    t.stats[2],
  ]
  const activeSystemId = hoveredSystemId ?? selectedSystemId

  useEffect(() => {
    document.title = t.title
  }, [t.title])

  useEffect(() => {
    localStorage.removeItem(profilePhotoStorageKey)
    setProfilePhoto(defaultProfilePhoto)
  }, [])

  function toggleSystem(id: string) {
    setSelectedSystemId(id)
    setOpenSystems((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectSystem(id: string) {
    setSelectedSystemId(id)
    setOpenSystems((current) => {
      const next = new Set(current)
      next.add(id)
      return next
    })
  }

  function toggleLifestyleFactor(factor: LifestyleFactor) {
    setSelectedFactors((current) => {
      const next = new Set(current)
      if (next.has(factor)) next.delete(factor)
      else next.add(factor)
      return next
    })
  }

  function agePosition(age: number) {
    const min = 28
    const max = 55
    return `${Math.min(100, Math.max(0, ((age - min) / (max - min)) * 100))}%`
  }

  function renderRadarTick({ x = 0, y = 0, textAnchor, payload }: RadarTickProps) {
    const system = chartData[payload?.index ?? -1]
    const isSelected = system?.id === selectedSystemId
    const anchor = textAnchor === 'start' || textAnchor === 'middle' || textAnchor === 'end' || textAnchor === 'inherit'
      ? textAnchor
      : undefined

    return (
      <text
        className="cursor-pointer select-none outline-none focus:outline-none"
        fill={system?.id === activeSystemId ? 'var(--ink)' : 'var(--ink-muted)'}
        fontSize={isSelected ? 12 : 11}
        fontWeight={system?.id === activeSystemId ? 800 : 700}
        onClick={() => {
          if (system) selectSystem(system.id)
          if (document.activeElement instanceof HTMLElement || document.activeElement instanceof SVGElement) {
            document.activeElement.blur()
          }
        }}
        onMouseEnter={() => {
          if (system) setHoveredSystemId(system.id)
        }}
        onMouseLeave={() => setHoveredSystemId(null)}
        textAnchor={anchor}
        tabIndex={-1}
        x={x}
        y={y}
      >
        {payload?.value}
      </text>
    )
  }

  function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') return
      setProfilePhoto(reader.result)
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  return (
    <>
      <div className="parchment-bg" />
      <svg width="0" height="0" aria-hidden="true" focusable="false">
        <filter id="pencil-sketch">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="0.45" />
        </filter>
      </svg>

      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-5 px-4 py-4 sm:px-5 lg:px-7">
        <header className="flex flex-col gap-3 border-b border-[var(--card-border)] pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">{t.notebook}</p>
            <h1 className="font-display text-5xl leading-none text-[var(--ink)] sm:text-6xl">{t.title}</h1>
          </div>
          <div className="flex flex-col gap-3 sm:items-end">
            <div className="flex items-end gap-3">
              <span className="font-display text-6xl font-bold leading-none">{averageAge}</span>
              <span className="pb-1.5 text-base font-medium text-[var(--ink-muted)]">{t.biologicalYears}</span>
            </div>
            <div className="flex items-center gap-2" aria-label={t.language}>
              {(['ru', 'en'] as const).map((nextLang) => (
                <button
                  key={nextLang}
                  className={`rounded border px-2.5 py-1 text-xs font-semibold leading-none transition ${
                    lang === nextLang
                      ? 'border-[var(--ink-muted)] bg-[var(--card-bg)] text-[var(--ink)] shadow-[var(--card-shadow)]'
                      : 'border-[var(--card-border)] text-[var(--ink-muted)]'
                  }`}
                  onClick={() => setLang(nextLang)}
                  type="button"
                >
                  {nextLang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </header>

        <section className="grid gap-4 md:grid-cols-[160px_1fr_auto] md:items-center">
          <div className="flex flex-col items-start gap-2">
            <div className="relative h-36 w-36">
            <img
              className="h-full w-full rounded-md border border-[var(--card-border)] object-cover shadow-[var(--card-shadow)]"
              src={profilePhoto}
              alt={t.profileAlt}
            />
              <label
                className="absolute bottom-2 right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--card-border)] bg-[var(--card-bg)] text-2xl font-semibold leading-none text-[var(--ink)] shadow-[var(--card-shadow)]"
                title={t.uploadPhoto}
              >
                +
                <input className="hidden" type="file" accept="image/*" onChange={handlePhotoUpload} />
              </label>
            </div>
          </div>
          <div>
            <h2 className="font-display text-4xl leading-none">{t.profileName}</h2>
            <p className="mt-1 text-base font-semibold text-[var(--ink-light)]">{t.calendarAge}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {lifestyleFactorOrder.map((factor) => {
                const isSelected = selectedFactors.has(factor)
                const delta = lifestyleFactorDeltas[factor]

                return (
                  <button
                    key={factor}
                    className={`rounded border px-3 py-1.5 text-sm font-semibold leading-none transition ${
                      isSelected
                        ? 'border-[var(--ink-muted)] bg-[var(--card-bg)] text-[var(--ink)] shadow-[var(--card-shadow)]'
                        : 'border-[var(--card-border)] text-[var(--ink-muted)]'
                    }`}
                    onClick={() => toggleLifestyleFactor(factor)}
                    type="button"
                  >
                    {t.lifestyleFactors[factor]} {delta > 0 ? '+' : ''}
                    {delta}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center md:min-w-72">
            {profileStats.map(([value, label]) => (
              <div key={label} className="rounded-md border border-[var(--card-border)] bg-[var(--card-bg)] p-2.5 shadow-[var(--card-shadow)]">
                <div className="font-display text-4xl font-bold leading-none">{value}</div>
                <div className="mt-1 text-xs font-medium text-[var(--ink-muted)]">{label}</div>
              </div>
            ))}
          </div>
        </section>

        <nav className="flex items-center gap-2 border-b border-[var(--card-border)] pb-3" aria-label="Views">
          {([
            ['overview', t.systemsOverview],
            ['analyses', t.analyses],
          ] as const).map(([nextView, label]) => (
            <button
              key={nextView}
              className={`rounded border px-3 py-1.5 text-sm font-semibold leading-none transition ${
                view === nextView
                  ? 'border-[var(--ink-muted)] bg-[var(--card-bg)] text-[var(--ink)] shadow-[var(--card-shadow)]'
                  : 'border-[var(--card-border)] text-[var(--ink-muted)]'
              }`}
              onClick={() => setView(nextView)}
              type="button"
            >
              {label}
            </button>
          ))}
        </nav>

        {view === 'overview' ? (
          <>
        <section className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr] lg:items-stretch">
          <div className="flex h-full flex-col rounded-md border border-[var(--card-border)] bg-[var(--card-bg)] p-3.5 shadow-[var(--card-shadow)]">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-display text-3xl leading-none">{t.systemsOverview}</h2>
              <span className="text-xs font-medium text-[var(--ink-muted)]">{t.lowerIsYounger}</span>
            </div>
            <div className="h-[480px] flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart
                  data={chartData}
                  className="pencil-chart"
                  onMouseLeave={() => setHoveredSystemId(null)}
                  outerRadius="88%"
                >
                  <PolarGrid gridType="polygon" stroke="var(--ink-ghost)" strokeDasharray="5 4" />
                  <PolarAngleAxis
                    dataKey="name"
                    tick={renderRadarTick}
                  />
                  <PolarRadiusAxis angle={90} domain={[28, 55]} tick={{ fill: 'var(--ink-faint)', fontSize: 10 }} />
                  <Tooltip cursor={{ stroke: 'var(--ink-faint)' }} />
                  <Radar
                    dataKey="age"
                    fill="rgba(74, 124, 89, 0.22)"
                    stroke="var(--accent-green)"
                    strokeWidth={2}
                  />
                  <Radar
                    dataKey="chronologicalAge"
                    fill="transparent"
                    stroke="var(--accent-red)"
                    strokeDasharray="6 4"
                    strokeWidth={1.5}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <aside className="flex h-full flex-col rounded-md border border-[var(--card-border)] bg-[var(--card-bg)] p-3.5 shadow-[var(--card-shadow)]">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-3xl leading-none">{t.systemsOverview}</h2>
              <span className="text-xs font-semibold text-[var(--ink-muted)]">
                {chronologicalAge} {t.yearsShort}
              </span>
            </div>

            <div className="mt-4 grid flex-1 content-between gap-2">
              {systems.map((system) => {
                const isActive = system.id === activeSystemId
                const systemAge = adjustedSystemAge(system)
                const systemDelta = adjustedSystemDelta(system)

                return (
                  <button
                    key={system.id}
                    className={`rounded-md border border-[var(--card-border)] bg-[rgba(255,250,240,0.5)] p-2 text-left transition ${
                      isActive ? 'opacity-100 shadow-[var(--card-shadow)]' : 'opacity-45'
                    }`}
                    onClick={() => selectSystem(system.id)}
                    onMouseEnter={() => setHoveredSystemId(system.id)}
                    onMouseLeave={() => setHoveredSystemId(null)}
                    type="button"
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-3">
                      <span className="font-display text-lg font-bold leading-none">{system.name[lang]}</span>
                      <span className={`text-xs font-semibold ${systemDelta <= 0 ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
                        {systemAge} {t.yearsShort}
                      </span>
                    </div>

                    <div className="relative h-3 rounded-full bg-[rgba(139,115,85,0.16)]">
                      <div
                        className={`h-full rounded-full ${systemDelta <= 0 ? 'bg-[var(--accent-green)]' : 'bg-[var(--accent-red)]'}`}
                        style={{ width: agePosition(systemAge) }}
                      />
                      <span
                        className="absolute top-1/2 h-5 w-px -translate-y-1/2 bg-[var(--ink)]"
                        style={{ left: agePosition(chronologicalAge) }}
                      />
                    </div>
                  </button>
                )
              })}
            </div>
          </aside>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          {systems.map((system) => {
            const isSelected = system.id === selectedSystemId
            const isOpen = isSelected || openSystems.has(system.id)
            const systemAge = adjustedSystemAge(system)
            const systemDelta = adjustedSystemDelta(system)

            return (
              <article
                key={system.id}
                aria-hidden={!isSelected}
                className={`rounded-md border border-[var(--card-border)] bg-[var(--card-bg)] shadow-[var(--card-shadow)] lg:col-span-2 ${
                  isSelected ? 'block' : 'hidden'
                }`}
              >
                <button
                  className="flex w-full items-center justify-between gap-4 px-3.5 py-3 text-left"
                  onClick={() => toggleSystem(system.id)}
                  type="button"
                >
                  <span className="flex items-center gap-3">
                    <span className="text-2xl leading-none">{system.icon}</span>
                    <span>
                      <span className="block font-display text-3xl font-bold leading-none">{system.name[lang]}</span>
                      <span className="text-xs font-medium text-[var(--ink-muted)]">{system.note[lang]}</span>
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-display text-5xl font-bold leading-none">{systemAge}</span>
                    <span className={`text-xs font-semibold ${systemDelta <= 0 ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
                      {systemDelta > 0 ? '+' : ''}
                      {systemDelta} {t.yearsShort}
                    </span>
                  </span>
                </button>

                <div className={`accordion-content ${isOpen ? 'max-h-[900px] opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="grid gap-2 px-3.5 pb-3.5">
                    {system.biomarkers.map((marker) => (
                      <div
                        key={marker.name.en}
                        className="grid gap-3 rounded-md border border-[var(--card-border)] bg-[rgba(255,250,240,0.5)] p-2.5 lg:grid-cols-[0.85fr_1.2fr_1fr] lg:items-center"
                      >
                        <div className="flex items-start justify-between gap-3 lg:block">
                          <div>
                            <h3 className="font-display text-2xl font-bold leading-none">{marker.name[lang]}</h3>
                            <p className="text-xs font-medium text-[var(--ink-muted)]">{marker.value}</p>
                          </div>
                          <span className={`rounded border px-2 py-1 text-xs font-semibold leading-none lg:mt-2 lg:inline-block ${statusClass(marker.status)}`}>
                            {t.status[marker.status]}
                          </span>
                        </div>

                        <div className="h-36">
                          <MarkerTrendChart marker={marker} lang={lang} />
                        </div>

                        <div className="rounded-md border border-[var(--card-border)] bg-[rgba(255,250,240,0.55)] p-2.5">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">{t.recommendationTitle}</p>
                          <p className="mt-1 text-sm text-[var(--ink-light)]">{markerRecommendation(marker, t)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            )
          })}
        </section>
          </>
        ) : (
          <section className="grid gap-3">
            {systems.map((system) => (
              <article key={system.id} className="rounded-md border border-[var(--card-border)] bg-[var(--card-bg)] shadow-[var(--card-shadow)]">
                <button
                  className="flex w-full items-center justify-between gap-4 px-3.5 py-3 text-left"
                  onClick={() => toggleSystem(system.id)}
                  type="button"
                >
                  <span className="flex items-center gap-3">
                    <span className="text-2xl leading-none">{system.icon}</span>
                    <span className="font-display text-3xl font-bold leading-none">{system.name[lang]}</span>
                  </span>
                  <span className={`text-xs font-semibold ${adjustedSystemDelta(system) <= 0 ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
                    {adjustedSystemAge(system)} {t.yearsShort}
                  </span>
                </button>

                <div className={`accordion-content ${openSystems.has(system.id) ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                  <div className="grid gap-2 px-3.5 pb-3.5 sm:grid-cols-2">
                    {system.biomarkers.map((marker) => (
                      <div key={marker.name.en} className="rounded-md border border-[var(--card-border)] bg-[rgba(255,250,240,0.5)] p-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-2xl font-bold leading-none">{marker.name[lang]}</h3>
                            <p className="text-xs font-medium text-[var(--ink-muted)]">{marker.value}</p>
                          </div>
                          <span className={`rounded border px-2 py-1 text-xs font-semibold leading-none ${statusClass(marker.status)}`}>
                            {t.status[marker.status]}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        <footer className="flex flex-col justify-between gap-2 border-t border-[var(--card-border)] py-5 text-sm font-medium text-[var(--ink-muted)] sm:flex-row">
          <span>{t.footerNotebook}</span>
          <span>{t.lastSample}</span>
        </footer>
      </main>
    </>
  )
}

export default App
