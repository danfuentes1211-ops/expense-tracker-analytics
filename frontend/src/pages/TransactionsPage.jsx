import { useEffect, useState } from 'react'
import {
  listTransactions,
  createTransaction,
  deleteTransaction,
} from '../api/transactions.api.js'
import { listCategories } from '../api/categories.api.js'
import { money } from '../utils/format.js'

function today() {
  return new Date().toISOString().slice(0, 10)
}

const emptyForm = {
  category_id: '',
  amount: '',
  type: 'expense',
  description: '',
  transaction_date: today(),
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function load() {
    const [tx, cats] = await Promise.all([listTransactions(), listCategories()])
    setTransactions(tx.transactions)
    setCategories(cats.categories)
  }

  useEffect(() => {
    load()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  function handleCategoryChange(value) {
    const category = categories.find((item) => String(item.id) === String(value))
    setForm((prev) => ({ ...prev, category_id: value, type: category?.type ?? prev.type }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await createTransaction({
        category_id: Number(form.category_id),
        amount: Number(form.amount),
        type: form.type,
        description: form.description || null,
        transaction_date: form.transaction_date,
      })
      setForm({
        ...emptyForm,
        category_id: form.category_id,
        type: form.type,
        transaction_date: form.transaction_date,
      })
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Eliminar esta transaccion?')) return
    setError('')
    try {
      await deleteTransaction(id)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  const expenseTotal = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + Number(item.amount), 0)
  const incomeTotal = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + Number(item.amount), 0)

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Transacciones</h1>
          <p className="muted">
            Ingresos {money(incomeTotal)} · Gastos {money(expenseTotal)}
          </p>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      <section className="card">
        <h2>Nueva transaccion</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Categoria
            <select
              value={form.category_id}
              onChange={(event) => handleCategoryChange(event.target.value)}
              required
            >
              <option value="">Selecciona...</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.type === 'income' ? 'ingreso' : 'gasto'})
                </option>
              ))}
            </select>
          </label>
          <label>
            Monto
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={form.amount}
              onChange={(event) => setForm({ ...form, amount: event.target.value })}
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
            Fecha
            <input
              type="date"
              value={form.transaction_date}
              onChange={(event) => setForm({ ...form, transaction_date: event.target.value })}
              required
            />
          </label>
          <label className="span-2">
            Descripcion
            <input
              type="text"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Opcional"
            />
          </label>
          <div className="form-actions span-2">
            <button className="btn primary" disabled={saving}>
              {saving ? 'Guardando...' : 'Agregar'}
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Historial</h2>
          <span className="muted small">{transactions.length} movimientos</span>
        </div>

        {loading ? (
          <p className="muted">Cargando...</p>
        ) : transactions.length === 0 ? (
          <p className="muted">Aun no hay transacciones.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Categoria</th>
                  <th>Descripcion</th>
                  <th>Tipo</th>
                  <th>Monto</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {transactions.map((item) => (
                  <tr key={item.id}>
                    <td>{String(item.transaction_date).slice(0, 10)}</td>
                    <td>{item.category_name}</td>
                    <td className="muted">{item.description || '-'}</td>
                    <td>
                      <span className={`badge ${item.type === 'income' ? 'success' : 'danger'}`}>
                        {item.type === 'income' ? 'Ingreso' : 'Gasto'}
                      </span>
                    </td>
                    <td className={`amount ${item.type === 'income' ? 'pos' : 'neg'}`}>
                      {money(item.amount)}
                    </td>
                    <td className="row-actions">
                      <button
                        type="button"
                        className="btn tiny danger"
                        onClick={() => handleDelete(item.id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
