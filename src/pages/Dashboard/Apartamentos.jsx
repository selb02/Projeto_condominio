import { useState, useEffect } from 'react';
import './Apartamentos.css';

function Apartamentos() {
  const [apartamentos, setApartamentos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    Numero_AP: '',
    Ocupado: false,
    Alugado: false,
    Venda: false,
  });

  const API_BASE_URL = 'https://frameworks-sistemadetransportadora.onrender.com/api/apartamento';

  const carregar = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) throw new Error('Erro ao carregar apartamentos');
      setApartamentos(await response.json());
    } catch (err) {
      setError('Erro ao carregar apartamentos: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregar(); }, []);

  const adicionar = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!response.ok) throw new Error((await response.json()).mensagem || 'Erro ao adicionar apartamento');
      const novo = await response.json();
      setApartamentos([...apartamentos, novo]);
      setForm({ Numero_AP: '', Ocupado: false, Alugado: false, Venda: false });
    } catch (err) {
      setError('Erro ao adicionar apartamento: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const atualizar = async (numero_AP, dados) => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/${numero_AP}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      });
      if (!response.ok) throw new Error((await response.json()).mensagem || 'Erro ao atualizar apartamento');
      await carregar();
    } catch (err) {
      setError('Erro ao atualizar apartamento: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const remover = async (numero_AP) => {
    if (!window.confirm('Deseja remover este apartamento?')) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API_BASE_URL}/${numero_AP}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Erro ao remover apartamento');
      setApartamentos(apartamentos.filter((a) => a.Numero_AP !== numero_AP));
    } catch (err) {
      setError('Erro ao remover apartamento: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const alternar = async (apartamento, campo) => {
    const atualizado = { ...apartamento, [campo]: !apartamento[campo] };
    await atualizar(apartamento.Numero_AP, atualizado);
  };

  return (
    <div className="apartamentos-container">
      <h2>Gerenciamento de Apartamentos</h2>
      {error && <div className="error-message">{error}</div>}

      <form onSubmit={adicionar} className="apartamento-form">
        <label htmlFor="Numero_AP">Número do Apartamento</label>
        <input
          id="Numero_AP"
          name="Numero_AP"
          type="text"
          value={form.Numero_AP}
          onChange={handleChange}
          required
        />
        <div className="checkbox-group">
          {['Ocupado', 'Alugado', 'Venda'].map((campo) => (
            <label key={campo}>
              <input
                type="checkbox"
                name={campo}
                checked={form[campo]}
                onChange={handleChange}
              />
              {campo}
            </label>
          ))}
        </div>
        <button
          className="add-apartamento-btn"
          disabled={loading}
        >
          {loading ? '⏳ Salvando...' : '➕ Adicionar Apartamento'}
        </button>
      </form>

      <h3>Apartamentos Cadastrados ({apartamentos.length})</h3>
      {loading && <div className="loading-spin"><span>⏳ Carregando...</span></div>}
      <div className="apartamento-list">
        {apartamentos.map((a) => (
          <div key={a.Numero_AP} className="apartamento-card">
            <h4>AP {a.Numero_AP}</h4>
            <div className="checkbox-group">
              {['Ocupado', 'Alugado', 'Venda'].map((campo) => (
                <label key={campo}>
                  <input
                    type="checkbox"
                    checked={a[campo]}
                    onChange={() => alternar(a, campo)}
                  />
                  {campo}
                </label>
              ))}
            </div>
            <button onClick={() => remover(a.Numero_AP)}>🗑️ Remover</button>
            {/* Moradores Card */}
            <div className="moradores-container-apto">
              <strong>Moradores:</strong>
              {a.moradores && a.moradores.length > 0 ? (
                <div className="morador-list-apto">
                  {a.moradores.map((m) => (
                    <div className="morador-card-apto" key={m.id}>
                      <span className="morador-nome">{m.nome}</span>
                      <span className="morador-id">ID: {m.id}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="morador-sem">Nenhum morador</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Apartamentos;
