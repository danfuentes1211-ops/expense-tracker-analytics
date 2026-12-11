import { useEffect, useMemo, useState } from 'react'
import { listCategories, createCategory, deleteCategory } from '../api/categories.api.js'
import { listTransactions } from '../api/transactions.api.js'
import { money, currentMonthPrefix } from '../utils/format.js'

const emptyForm = { name: '', type: 'expense', monthly_limit: '' }

export default function BudgetsPage() {
  const [categories, setCategories] = useState([])
  const [transactions, setTransactions] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    const [cats, tx] = await Promise.all([listCategories(), listTransactions()])
    setCategories(cats.categories)
    setTransactions(tx.transactions)
  }

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const month = currentMonthPrefix()

  const spentByCategory = useMemo(() => {
    const map = {}
    transactions.forEach((item) => {
      if (item.type !== 'expense' || !String(item.transaction_date).startsWith(month)) return
      map[item.category_id] = (map[item.category_id] || 0) + Number(item.amount)
    })
    return map
  }, [transactions, month])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await createCategory({
        name: form.name,
        type: form.type,
        monthly_limit: form.monthly_limit === '' ? null : Number(form.monthly_limit),
      })
      setForm(emptyForm)
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Eliminar categoria? Si tiene transacciones fallara.')) return
    setError('')
    try {
      await deleteCategory(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Presupuestos</h1>
          <p className="muted">Limites mensuales por categoria · {month}</p>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      <section className="card">
        <h2>Nueva categoria</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Nombre
            <input
              type="text"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              required
            />
          </label>
          <label>
            Tipo
            <select
              value={form.type}
              onChange={(event) => setForm({ ...form, type: event.target.value })}
            >
              <option value="expense">Gasto</option>
              <option value="income">Ingreso</option>
            </select>
          </label>
          <label>
            Limite mensual
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.monthly_limit}
              onChange={(event) => setForm({ ...form, monthly_limit: event.target.value })}
              placeholder="Opcional"
            />
          </label>
          <div className="form-actions">
            <button className="btn primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Crear'}
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Categorias y limites</h2>
          <span className="muted small">{categories.length}</span>
        </div>

        {loading ? (
          <p className="muted">Cargando...</p>
        ) : categories.length === 0 ? (
          <p className="muted">Aun no hay categorias.</p>
        ) : (
          <ul className="budget-list">
            {categories.map((category) => {
              const spent = spentByCategory[category.id] || 0
              const limit = category.monthly_limit != null ? Number(category.monthly_limit) : null
              const pct = limit ? Math.min((spent / limit) * 100, 100) : 0
              const over = limit != null && spent > limit

              return (
                <li key={category.id} className="budget-item">
                  <div className="budget-row">
                    <div className="budget-name">
                      <strong>{category.name}</strong>
                      <span
                        className={`badge ${category.type === 'income' ? 'success' : 'neutral'}`}
                      >
                        {category.type === 'income' ? 'Ingreso' : 'Gasto'}
                      </span>
                    </div>
                    <div className="budget-numbers">
                      <span>
                        {money(spent)}
                        {limit != null ? ` / ${money(limit)}` : ''}
                      </span>
                      <button
                        type="button"
                        className="btn tiny danger"
                        onClick={() => handleDelete(category.id)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                  {limit != null && (
                    <div className={`progress ${over ? 'over' : ''}`}>
                      <span style={{ width: `${pct}%` }} />
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
