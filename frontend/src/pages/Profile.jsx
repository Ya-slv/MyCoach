import React, { useContext, useState, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { 
  getSchedules, 
  createSchedule, 
  deleteSchedule, 
  getBookings,
  updateBooking,
  getMyTrainerProfile
} from "../api/api";

function Profile() {
  const { auth } = useContext(AuthContext);
  const user = auth.user;
  
  const [schedules, setSchedules] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [trainerProfile, setTrainerProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  

  const [slotForm, setSlotForm] = useState({
    start: "",
    end: "",
  });
  const [showSlotForm, setShowSlotForm] = useState(false);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      
      // Загружаем бронирования
      const bookingsData = await getBookings();
      setBookings(bookingsData.results || bookingsData || []);
      
      // загружаем расписание и профиль
      if (user.is_trainer) {
        try {
          const myProfile = await getMyTrainerProfile();
          setTrainerProfile(myProfile);

          const schedulesData = await getSchedules();
          const allSchedules = schedulesData.results || schedulesData || [];
 
          const mySchedules = allSchedules.filter(s => s.trainer?.id === myProfile.id);
          setSchedules(mySchedules);
        } catch (err) {
          console.warn("Trainer profile not found:", err);
          setTrainerProfile(null);
          setSchedules([]);
        }
      }
    } catch (err) {
      setError("Ошибка загрузки данных");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateSlot(e) {
    e.preventDefault();
    if (!user.is_trainer) {
      setError("Только тренеры могут создавать слоты");
      return;
    }

    try {
      setError(null);
      const slotData = {
        start: slotForm.start,
        end: slotForm.end,
        is_available: true,
      };
      
      await createSchedule(slotData);
      setSlotForm({ start: "", end: "" });
      setShowSlotForm(false);
      await loadData();
    } catch (err) {
      setError("Ошибка создания слота");
    }
  }

  async function handleDeleteSchedule(id) {
    if (!window.confirm("Вы уверены, что хотите удалить этот слот?")) {
      return;
    }

    try {
      setError(null);
      await deleteSchedule(id);
      await loadData(); 
    } catch (err) {
      setError("Ошибка удаления слота");
    }
  }

  async function handleUpdateBookingStatus(bookingId, newStatus) {
    try {
      setError(null);
      await updateBooking(bookingId, { status: newStatus });
      await loadData(); // Перезагружаем данные
    } catch (err) {
      setError("Ошибка обновления статуса: " + (err.response?.data?.detail || err.message || "Неизвестная ошибка"));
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

  function getStatusLabel(status) {
    const statusMap = {
      pending: "Ожидание",
      confirmed: "Подтверждено",
      cancelled: "Отменено",
    };
    return statusMap[status] || status;
  }

  function getStatusClass(status) {
    const classMap = {
      pending: "status-pending",
      confirmed: "status-confirmed",
      cancelled: "status-cancelled",
    };
    return classMap[status] || "";
  }

  if (!user) return <div className="profile-page">Загрузка...</div>;
  if (loading) return <div className="profile-page">Загрузка данных...</div>;

  // Разделяем бронирования для тренеров
  const trainerBookings = user.is_trainer 
    ? bookings.filter(b => b.trainer?.id === trainerProfile?.id) // Бронирования на слоты тренера
    : [];
  
  const clientBookings = user.is_trainer
    ? bookings.filter(b => b.client?.id === user.id && b.trainer?.id !== trainerProfile?.id) // Бронирования тренера как клиента
    : bookings.filter(b => b.client?.id === user.id); // Бронирования обычного клиента

  return (
    <div className="profile-page">
      <h1>Мой профиль</h1>

      {error && <div className="error-message">{error}</div>}

      <section className="profile-section">
        <h2>Личная информация</h2>
        <div className="profile-info">
          <p><strong>Логин:</strong> {user.username}</p>
          <p><strong>Email:</strong> {user.email || "-"}</p>
          <p><strong>Телефон:</strong> {user.phone || "-"}</p>
          <p><strong>Имя:</strong> {user.first_name || "-"}</p>
          <p><strong>Фамилия:</strong> {user.last_name || "-"}</p>
          <p><strong>Роль:</strong> {user.is_trainer ? "Тренер" : "Клиент"}</p>
        </div>
      </section>

      {user.is_trainer && trainerProfile && (
        <section className="profile-section">
          <h2>Профиль тренера</h2>
          <div className="profile-info">
            <p><strong>О себе:</strong> {trainerProfile.bio || "-"}</p>
            <p><strong>Цена за час:</strong> {trainerProfile.price ? `${trainerProfile.price} ₽` : "-"}</p>
            <p><strong>Виды спорта:</strong> {
              trainerProfile.sports && trainerProfile.sports.length > 0
                ? trainerProfile.sports.map(s => s.name).join(", ")
                : "-"
            }</p>
          </div>
        </section>
      )}


      {user.is_trainer && (
        <section className="profile-section">
          <h2>Расписание</h2>
          
          <button 
            className="btn btn-primary"
            onClick={() => setShowSlotForm(!showSlotForm)}
          >
            {showSlotForm ? "Скрыть форму" : "Создать новый слот"}
          </button>

          {showSlotForm && (
            <form onSubmit={handleCreateSlot} className="slot-form">
              <div className="form-group">
                <label>Дата и время начала</label>
                <input
                  type="datetime-local"
                  value={slotForm.start}
                  onChange={(e) => setSlotForm({ ...slotForm, start: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Дата и время окончания</label>
                <input
                  type="datetime-local"
                  value={slotForm.end}
                  onChange={(e) => setSlotForm({ ...slotForm, end: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Создать слот
              </button>
            </form>
          )}

          <div className="schedules-list">
            <h3>Мои слоты</h3>
            {schedules.length === 0 ? (
              <p>У вас пока нет созданных слотов</p>
            ) : (
              <div className="schedules-grid">
                {schedules.map((schedule) => (
                  <div key={schedule.id} className="schedule-card">
                    <div className="schedule-info">
                      <p><strong>Начало:</strong> {formatDateTime(schedule.start)}</p>
                      <p><strong>Окончание:</strong> {formatDateTime(schedule.end)}</p>
                      <p><strong>Доступность:</strong> {schedule.is_available ? "Доступен" : "Занят"}</p>
                    </div>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleDeleteSchedule(schedule.id)}
                    >
                      Удалить
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {user.is_trainer && (
        <section className="profile-section">
          <h2>Бронирования на мои слоты</h2>
          {trainerBookings.length === 0 ? (
            <p>У вас пока нет бронирований на ваши слоты</p>
          ) : (
            <div className="bookings-list">
              {trainerBookings.map((booking) => (
                <div key={booking.id} className="booking-card">
                  <div className="booking-info">
                    <p><strong>Клиент:</strong> {booking.client?.username || "-"}</p>
                    <p><strong>Имя:</strong> {booking.client?.first_name || "-"} {booking.client?.last_name || ""}</p>
                    <p><strong>Телефон:</strong> {booking.client?.phone || "-"}</p>
                    <p><strong>Начало:</strong> {formatDateTime(booking.schedule?.start)}</p>
                    <p><strong>Окончание:</strong> {formatDateTime(booking.schedule?.end)}</p>
                    <p><strong>Статус:</strong> 
                      <span className={`status-badge ${getStatusClass(booking.status)}`}>
                        {getStatusLabel(booking.status)}
                      </span>
                    </p>
                    <p><strong>Дата создания:</strong> {new Date(booking.created_at).toLocaleDateString("ru-RU")}</p>
                  </div>
                  

                  {booking.status === "pending" && (
                    <div className="booking-actions">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => handleUpdateBookingStatus(booking.id, "confirmed")}
                      >
                        Подтвердить
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleUpdateBookingStatus(booking.id, "cancelled")}
                      >
                        Отменить
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}


      <section className="profile-section">
        <h2>{user.is_trainer ? "Мои бронирования как клиент" : "Мои бронирования"}</h2>
        {clientBookings.length === 0 ? (
          <p>У вас пока нет бронирований</p>
        ) : (
          <div className="bookings-list">
            {clientBookings.map((booking) => (
              <div key={booking.id} className="booking-card">
                <div className="booking-info">
                  <p><strong>Тренер:</strong> {booking.trainer?.user?.username || "-"}</p>
                  <p><strong>Цена:</strong> {booking.trainer?.price ? `${booking.trainer.price} ₽/час` : "-"}</p>
                  <p><strong>Начало:</strong> {formatDateTime(booking.schedule?.start)}</p>
                  <p><strong>Окончание:</strong> {formatDateTime(booking.schedule?.end)}</p>
                  <p><strong>Статус:</strong> 
                    <span className={`status-badge ${getStatusClass(booking.status)}`}>
                      {getStatusLabel(booking.status)}
                    </span>
                  </p>
                  <p><strong>Дата создания:</strong> {new Date(booking.created_at).toLocaleDateString("ru-RU")}</p>
                </div>
                
                {booking.status === "pending" && (
                  <div className="booking-actions">
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleUpdateBookingStatus(booking.id, "cancelled")}
                    >
                      Отменить бронирование
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Profile;
