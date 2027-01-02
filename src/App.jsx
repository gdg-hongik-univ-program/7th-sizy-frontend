import { useEffect, useState } from 'react'
import Home from './Home.jsx'
import Logo from './Logo.jsx'
import './App.css'

const STORAGE_KEY = 'sizy-body'

const GENDERS = [
  { value: 'f', label: '여자' },
  { value: 'm', label: '남자' },
]

const SHOULDER_TYPES = [
  { value: 'narrow', label: '좁은 편' },
  { value: 'normal', label: '보통' },
  { value: 'wide', label: '넓은 편' },
]

// 입력할 수 있는 범위
const LIMITS = {
  height: { min: 120, max: 220 },
  weight: { min: 30, max: 200 },
  chest: { min: 50, max: 180 },
}

const EMPTY_FORM = {
  gender: '',
  height: '',
  weight: '',
  chest: '',
  shoulderType: '',
}

// 저장된 값을 불러온다. 값이 없거나 형식이 다르면 빈 값을 쓴다.
function loadForm() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? {}
    const pick = (options, value) =>
      options.some((option) => option.value === value) ? value : ''
    const text = (value) => (typeof value === 'string' ? value : '')
    return {
      gender: pick(GENDERS, saved.gender),
      height: text(saved.height),
      weight: text(saved.weight),
      chest: text(saved.chest),
      shoulderType: pick(SHOULDER_TYPES, saved.shoulderType),
    }
  } catch {
    return EMPTY_FORM
  }
}

function saveForm(form) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form))
  } catch {
    // 저장이 막힌 브라우저에서도 입력은 계속할 수 있게 둔다.
  }
}

function checkNumber(value, { min, max }, name, unit) {
  const text = value.trim()
  if (text === '') return `${name} 입력해 주세요`
  if (!/^\d+(\.\d+)?$/.test(text)) return '숫자만 입력해 주세요'
  const number = Number(text)
  if (number < min || number > max) {
    return `${min}~${max}${unit} 사이로 입력해 주세요`
  }
  return ''
}

// 가슴둘레는 여자를 선택했을 때만 쓰고, 비워 둘 수 있다.
const hasChest = (form) => form.gender === 'f' && form.chest.trim() !== ''

function validate(form) {
  // 화면에 보이는 순서와 같아야 첫 번째 오류 칸으로 이동한다.
  return {
    height: checkNumber(form.height, LIMITS.height, '키를', 'cm'),
    weight: checkNumber(form.weight, LIMITS.weight, '몸무게를', 'kg'),
    gender: form.gender ? '' : '성별을 선택해 주세요',
    chest: hasChest(form)
      ? checkNumber(form.chest, LIMITS.chest, '가슴둘레를', 'cm')
      : '',
    shoulderType: form.shoulderType ? '' : '어깨 체형을 선택해 주세요',
  }
}

function NumberField({
  name,
  label,
  hint,
  placeholder,
  value,
  error,
  onChange,
  onBlur,
}) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {hint && (
        <p className="hint" id={`${name}-hint`}>
          {hint}
        </p>
      )}
      <input
        id={name}
        name={name}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        maxLength={5}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(name, event.target.value)}
        onBlur={() => onBlur(name)}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
      />
      {error && (
        <p className="error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

function ChoiceField({ name, label, hint, options, value, error, onChange }) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`]
    .filter(Boolean)
    .join(' ')

  return (
    <fieldset className="field" aria-describedby={describedBy || undefined}>
      <legend>{label}</legend>
      {hint && (
        <p className="hint" id={`${name}-hint`}>
          {hint}
        </p>
      )}
      <div className="choices">
        {options.map((option) => (
          <label key={option.value} className="choice">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(name, option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p className="error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </fieldset>
  )
}

function BodyForm({ saved, onSubmit, onEdit }) {
  const [form, setForm] = useState(loadForm)
  // 아직 건드리지 않은 칸에는 오류를 보여주지 않는다.
  const [touched, setTouched] = useState(() => ({
    height: form.height !== '',
    weight: form.weight !== '',
    chest: form.chest !== '',
  }))

  useEffect(() => saveForm(form), [form])

  const errors = validate(form)
  const shownError = (name) => (touched[name] ? errors[name] : '')

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    onEdit()
  }

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const firstInvalid = Object.keys(errors).find((name) => errors[name])

    if (firstInvalid) {
      setTouched({
        height: true,
        weight: true,
        gender: true,
        chest: true,
        shoulderType: true,
      })
      event.currentTarget.querySelector(`[name="${firstInvalid}"]`).focus()
      return
    }

    onSubmit({
      gender: form.gender,
      height: Number(form.height),
      weight: Number(form.weight),
      chest: hasChest(form) ? Number(form.chest) : null,
      shoulderType: form.shoulderType,
    })
  }

  return (
    <form className="body-form" onSubmit={handleSubmit} noValidate>
      <div className="row">
        <NumberField
          name="height"
          label="키 (cm)"
          placeholder="175"
          value={form.height}
          error={shownError('height')}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        <NumberField
          name="weight"
          label="몸무게 (kg)"
          placeholder="60"
          value={form.weight}
          error={shownError('weight')}
          onChange={handleChange}
          onBlur={handleBlur}
        />
      </div>
      <ChoiceField
        name="gender"
        label="성별"
        options={GENDERS}
        value={form.gender}
        error={shownError('gender')}
        onChange={handleChange}
      />
      {form.gender === 'f' && (
        <NumberField
          name="chest"
          label="가슴둘레 (cm)"
          hint="가슴의 가장 넓은 부분을 한 바퀴 잰 길이예요. 모르면 비워 두세요."
          placeholder="82"
          value={form.chest}
          error={shownError('chest')}
          onChange={handleChange}
          onBlur={handleBlur}
        />
      )}
      <ChoiceField
        name="shoulderType"
        label="어깨"
        hint="키와 몸무게가 비슷한 사람과 비교해 골라 주세요"
        options={SHOULDER_TYPES}
        value={form.shoulderType}
        error={shownError('shoulderType')}
        onChange={handleChange}
      />
      <div className="actions">
        <button type="submit" className="button">
          저장하고 다음
        </button>
        <span className="saved" role="status">
          {saved && '저장했어요'}
        </span>
      </div>
    </form>
  )
}

// 주소의 # 뒷부분으로 화면을 고른다. 새로고침과 뒤로 가기에도 화면이 유지된다.
function useHash() {
  const [hash, setHash] = useState(window.location.hash)

  useEffect(() => {
    const handleHashChange = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  return hash
}

function App() {
  const hash = useHash()
  // 다음 화면(체형 계산)에 넘길 값: { gender, height, weight, chest, shoulderType }
  // chest는 가슴둘레(cm)이고, 남자이거나 비워 두면 null이다.
  const [body, setBody] = useState(null)

  if (hash !== '#/body') return <Home />

  return (
    <>
      <header className="header">
        <a href="#/" aria-label="SIZY 홈">
          <Logo className="logo" />
        </a>
      </header>
      <main className="body-page">
        <div>
          <h1>Size information</h1>
          <p className="lead">한 번 저장하면 다음부터는 다시 묻지 않아요.</p>
        </div>
        <BodyForm
          saved={body !== null}
          onSubmit={setBody}
          onEdit={() => setBody(null)}
        />
      </main>
    </>
  )
}

export default App
