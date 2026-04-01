import React, { useEffect, useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getTrainers, getSports } from "../api/api";
import { AuthContext } from "../context/AuthContext";

function Trainers() {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const [trainers, setTrainers] = useState([]);
  const [sports, setSports] = useState([]);
  const [selectedSport, setSelectedSport] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const t = await getTrainers();
        const s = await getSports();
        // Фильтруем только тренеров
        const trainersList = Array.isArray(t) ? t : (t.results || []);
        const filteredTrainers = trainersList.filter(tr => tr.user?.is_trainer === true);
        setTrainers(filteredTrainers);
        setSports(Array.isArray(s) ? s : (s.results || []));
      } catch (err) {
        console.error("Ошибка загрузки данных:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  function handleTrainerClick(trainer) {
    if (auth.user && auth.user.is_trainer && trainer.user?.id === auth.user.id) {
      navigate("/profile");
    } else {
      navigate(`/trainer/${trainer.id}`);
    }
  }

  let filtered = trainers;
  if (selectedSport) {
    filtered = trainers.filter(tr => tr.sports?.some(sp => sp.id === parseInt(selectedSport)));
  }

  if (loading) return <div className="trainers-page">Загрузка...</div>;

  return (
    <div className="trainers-page">
      <h1>Каталог тренеров</h1>
      <div className="filter-section">
        <label htmlFor="sport-filter">Фильтр по виду спорта:</label>
        <select 
          id="sport-filter"
          value={selectedSport} 
          onChange={e => setSelectedSport(e.target.value)}
          className="filter-select"
        >
          <option value="">Все виды спорта</option>
          {sports.map(sp => <option key={sp.id} value={sp.id}>{sp.name}</option>)}
        </select>
      </div>
      {filtered.length === 0 ? (
        <p>Тренеры не найдены</p>
      ) : (
        <div className="trainers-grid">
          {filtered.map(tr => (
            <div 
              key={tr.id} 
              className="trainer-card"
              onClick={() => handleTrainerClick(tr)}
              style={{ cursor: 'pointer' }}
            >
              <h3>{tr.user?.first_name ? tr.user.first_name + " " + (tr.user.last_name || "") : tr.user?.username}</h3>
              {tr.price && <p className="trainer-price">Цена: {tr.price} ₽/час</p>}
              {tr.bio && <p className="trainer-bio">{tr.bio.substring(0, 100)}{tr.bio.length > 100 ? '...' : ''}</p>}
              {tr.sports && tr.sports.length > 0 && (
                <div className="trainer-sports">
                  {tr.sports.map(sport => (
                    <span key={sport.id} className="sport-tag">{sport.name}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Trainers;
