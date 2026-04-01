import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Home() {
  const context = useContext(AuthContext);
  const navigate = useNavigate();

  function handleFindCoach() {
    navigate("/trainers");
  }
  function handleBecomeCoach() {
    if (!context.auth.user) {
      navigate("/register");
    } else {
      navigate("/profile");
    }
  }

  return (
    <div className="home-page">
      <h1>Добро пожаловать в MyCoach!</h1>
      <p>
        Найдите профессионального тренера для достижения ваших спортивных целей или станьте тренером и помогите другим достичь успеха
      </p>
      <div className="home-buttons">
        <button 
          className="btn btn-primary btn-large" 
          onClick={handleFindCoach}
        >
          Найти тренера
        </button>
        <button 
          className="btn btn-second btn-large" 
          onClick={handleBecomeCoach}
        >
          Стать тренером
        </button>
      </div>
    </div>
  );
}

export default Home;
