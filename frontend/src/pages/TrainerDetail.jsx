import React, { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getTrainer, getSchedules, createBooking } from "../api/api";
import { AuthContext } from "../context/AuthContext";

function TrainerDetail() {
  const { id } = useParams();
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const [trainer, setTrainer] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const tr = await getTrainer(id);
        setTrainer(tr);
        
        // Если тренер зашел на свою страницу, перенаправляем в профиль
        if (auth.user && auth.user.is_trainer && tr.user?.id === auth.user.id) {
          navigate("/profile");
          return;
        }

        // Пытаемся загрузить расписание только если пользователь авторизован
        if (auth.access) {
          try {
            const sc = await getSchedules();
            const schedulesList = Array.isArray(sc) ? sc : (sc.results || []);
            const availableSchedules = schedulesList.filter(
              s => s.trainer?.id === parseInt(id) && s.is_available
            );
            setSchedules(availableSchedules);
          } catch (scheduleErr) {
            if (scheduleErr.response?.status === 401) {
              console.warn("Не удалось загрузить расписание (нет авторизации)");
              setSchedules([]);
            } else {
              console.error("Ошибка загрузки расписания:", scheduleErr);
              setError("Ошибка загрузки расписания тренера");
            }
          }
        } else {
          setSchedules([]);
        }
      } catch (err) {
        console.error("Ошибка загрузки данных тренера:", err);
        setError("Ошибка загрузки данных тренера");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id, auth.user, navigate]);

  async function handleBook(schedule) {
    if (!auth.user) {
      navigate("/login");
      return;
    }

    // пытается записаться к самому себе
    if (auth.user.is_trainer && trainer?.user?.id === auth.user.id) {
      setError("Вы не можете записаться к самому себе");
      return;
    }

    try {
      setError(null);
      await createBooking({
        schedule_id: schedule.id,
        trainer_id: trainer.id
      });
      alert("Бронирование создано успешно!");
      navigate("/profile");
    } catch (err) {
      let errorMsg = "Ошибка создания бронирования";
      setError(errorMsg);
      console.error("Ошибка создания бронирования:", err);
    }
  }

  function formatDateTime(dateTimeString) {
    if (!dateTimeString) return "-";
    const date = new Date(dateTimeString);
    return date.toLocaleString("ru-RU", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit", 
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (loading) return <div className="trainer-detail-page">Загрузка...</div>;
  if (!trainer) return <div className="trainer-detail-page">Тренер не найден</div>;

  const name = trainer.user?.first_name 
    ? trainer.user.first_name + " " + (trainer.user.last_name || "") 
    : trainer.user?.username;

  return (
    <div className="trainer-detail-page">
      <div className="trainer-header">
        <h1>{name}</h1>
        {trainer.price && <p className="trainer-price-large">Цена: {trainer.price} ₽/час</p>}
        {trainer.bio && <p className="trainer-bio">{trainer.bio}</p>}
        {trainer.sports && trainer.sports.length > 0 && (
          <div className="trainer-sports">
            <strong>Виды спорта: </strong>
            {trainer.sports.map(sport => (
              <span key={sport.id} className="sport-tag">{sport.name}</span>
            ))}
          </div>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      <section className="schedule-section">
        <h2>Доступные слоты для записи</h2>
        {schedules.length === 0 ? (
          <p>Нет доступных слотов для записи</p>
        ) : (
          <div className="schedules-list">
            {schedules.map(sc => (
              <div key={sc.id} className="schedule-card">
                <div className="schedule-info">
                  <p><strong>Начало:</strong> {formatDateTime(sc.start)}</p>
                  <p><strong>Окончание:</strong> {formatDateTime(sc.end)}</p>
                </div>
                <button 
                  className="btn btn-primary"
                  onClick={() => handleBook(sc)}
                  disabled={!auth.user}
                >
                  {auth.user ? "Записаться" : "Войти для записи"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default TrainerDetail;
