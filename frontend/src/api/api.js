
const API_BASE = "http://localhost:8000/api";

function getToken() {
  return localStorage.getItem("access");
}

// Основная функция для запросов
export async function apiFetch(path, method = "GET", body = null) {
  const url = API_BASE + path;
  const headers = {};
  
  // Добавляем токен
  const token = getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  // Добавляем Content-Type
  if (body) {
    headers["Content-Type"] = "application/json";
  }
  
  const options = {
    method: method,
    headers: headers,
  };
  
  if (body) {
    options.body = JSON.stringify(body);
  }
  
  try {
    const response = await fetch(url, options);
    
    // Пытаемся получить JSON, но если не получается, используем текст
    let data;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = { detail: text || "Произошла ошибка" };
    }
    
    if (!response.ok) {
      // Если токен битый/просрочен, чистим localStorage, чтобы не ломать все запросы
      if (
        response.status === 401 &&
        typeof data.detail === "string" &&
        data.detail.toLowerCase().includes("token")
      ) {
        localStorage.removeItem("access");
        localStorage.removeItem("refresh");
        localStorage.removeItem("user");
      }

      const error = new Error(data.detail || data.message || "Произошла ошибка");
      error.response = response;
      error.data = data;
      throw error;
    }
    
    return data;
  } catch (error) {
    // Если это уже наша ошибка, просто пробрасываем
    if (error.response) {
      throw error;
    }
    // Иначе это сетевая ошибка или другая проблема
    console.error("API Error:", error);
    const apiError = new Error(error.message || "Ошибка сети");
    apiError.originalError = error;
    throw apiError;
  }
}

// Плогинимся
export async function loginUser(username, password) {
  const response = await fetch(`${API_BASE}/token/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.detail || "Ошибка входа");
  }
  
  return data;
}
//мелкие запросы
// Регистрация пользователя
export async function registerUser(userData) {
  return apiFetch("/register/", "POST", userData);
}

// Получить текущего пользователя
export async function getCurrentUser() {

  return await apiFetch("/users/me/", "GET");
}

// списочек тренеров
export async function getTrainers() {
  return apiFetch("/trainers/", "GET");
}
// один типок
export async function getTrainer(id) {
  return apiFetch(`/trainers/${id}/`, "GET");
}

// Получить профиль тренера текущего пользователя
export async function getMyTrainerProfile() {
  return apiFetch("/trainers/me/", "GET");
}

//
export async function createTrainerProfile(data) {
  return apiFetch("/trainers/", "POST", data);
}

export async function updateTrainerProfile(id, data) {
  return apiFetch(`/trainers/${id}/`, "PUT", data);
}

// Расписание
export async function getSchedules() {
  return apiFetch("/schedule/", "GET");
}

export async function getSchedule(id) {
  return apiFetch(`/schedule/${id}/`, "GET");
}

export async function createSchedule(data) {
  return apiFetch("/schedule/", "POST", data);
}

export async function deleteSchedule(id) {
  return apiFetch(`/schedule/${id}/`, "DELETE");
}

// Бронирования
export async function getBookings() {
  return apiFetch("/bookings/", "GET");
}

export async function getBooking(id) {
  return apiFetch(`/bookings/${id}/`, "GET");
}

export async function createBooking(data) {
  return apiFetch("/bookings/", "POST", data);
}

export async function updateBooking(id, data) {
  return apiFetch(`/bookings/${id}/`, "PATCH", data);
}

// Виды спорта
export async function getSports() {
  return apiFetch("/sports/", "GET");
}
