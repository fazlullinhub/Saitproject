const userId = localStorage.getItem('userId');
const avatarLink = localStorage.getItem('avatarLink');

if (!userId || !avatarLink) {
  // Если данных нет — редиректим на login.html
  window.location.href = 'login.html';
} else {
  // Если есть — показываем страницу и загружаем данные
  document.getElementById('avatar').src = avatarLink; // например, вставляем аватар
  
  // Загружаем историю калькулятора
  fetch('/calchistory', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ userId: userId })
  })
  .then(res => res.json())
  .then(data => {
    // обработка истории
    console.log('История:', data);
    // например, отображаете историю
  })
  .catch(err => console.error('Ошибка загрузки истории:', err));
}

// Функция отправки аватара
function uploadAvatar(file) {
  const formData = new FormData();
  formData.append('userId', userId);
  formData.append('avatar', file);

  fetch('/avatar', {
    method: 'POST',
    body: formData
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      // Обновляем аватар в интерфейсе
      document.getElementById('avatar').src = data.avatarUrl;
    }
  })
  .catch(err => console.error('Ошибка загрузки аватара:', err));
}

// Обработка кнопки выхода
function logout() {
  fetch('/logout', {
    method: 'POST'
  })
  .then(res => res.json())
  .then(() => {
    // Очистка localStorage
    localStorage.removeItem('userId');
    localStorage.removeItem('avatarLink');
    // Перенаправление на login.html
    window.location.href = 'login.html';
  })
  .catch(err => console.error('Ошибка при выходе:', err));
}