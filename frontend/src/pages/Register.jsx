
import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser, getSports } from "../api/api";

function Register() {
  const navigate = useNavigate();


  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [first_name, setFirst_name] = useState("");
  const [last_name, setLast_name] = useState("");
  const [phone, setPhone] = useState("");
  const [is_trainer, setIs_trainer] = useState(false);

  const [bio, setBio] = useState("");
  const [price, setPrice] = useState("");
  const [sports, setSports] = useState([]);
  const [selectedSports, setSelectedSports] = useState([]);

  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // загрузка спортиков
  useEffect(() => {
    async function loadSports() {
      try {
        const data = await getSports();
        if (data.results) setSports(data.results);
      } catch {
        console.error("Ошибка загрузки видов спорта");
      }
    }
    loadSports();
  }, []);

  function toggleSport(id) {
    setSelectedSports((prev) =>
      prev.includes(id)
        ? prev.filter((s) => s !== id)
        : [...prev, id]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const userData = {
      username,
      email,
      password,
      first_name,
      last_name,
      phone,
      is_trainer,
    };

    if (is_trainer) {
      userData.bio = bio;
      userData.price = Number(price);
      userData.sports = selectedSports;
    }

    try {
      await registerUser(userData);
      alert("Регистрация успешна!");
      navigate("/login");
    } catch (err) {
      let msg = "Ошибка регистрации";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Регистрация</h2>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Логин</label>  
            <input value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Имя</label>
              <input value={first_name} onChange={(e) => setFirst_name(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Фамилия</label>
              <input value={last_name} onChange={(e) => setLast_name(e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label>Телефон</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </div>

          <div className="form-group">
            <label>Пароль</label>
            <input type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>

          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                checked={is_trainer}
                onChange={(e) => setIs_trainer(e.target.checked)}
              />
              Я хочу стать тренером
            </label>
          </div>
          {is_trainer && (
            <>
              <div className="form-group">
                <label>О себе</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                  required
                />
              </div>

              <div className="form-group">
                <label>Цена за час (₽)</label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  value={price}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (Number(value) >= 0) {
                      setPrice(value);
                    }
                  }}
                  required
                />
              </div>

              <div className="form-group">
                <label>Виды спорта</label>

                <div className="sports-list">
                  {sports.map((sport) => (
                    <label key={sport.id} className="sport-item">
                      <span>{sport.name}</span>
                      <input
                        type="checkbox"
                        checked={selectedSports.includes(sport.id)}
                        onChange={() => toggleSport(sport.id)}
                      />
                    </label>
                  ))}
                </div>
              </div>

            </>
          )}

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Регистрация..." : "Зарегистрироваться"}
          </button>
        </form>

        <p className="auth-link">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
