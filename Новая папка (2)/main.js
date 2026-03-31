const form = document.querySelector('form');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  // Собираем данные
  const name = document.getElementById('name').value;
  const phone = document.getElementById('phone').value;
  const email = document.getElementById('email').value;
  const comment = document.getElementById('comment').value;

  // Формируем объект для отправки
  const formData = {
    name,
    phone,
    email,
    comment
  };

  try {
    // Отправляем POST-запрос
    const response = await fetch('https://localhost:7143/application', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });

    // Проверяем, успешен ли ответ
    if (!response.ok) {
      throw new Error(`Ошибка HTTP: ${response.status}`);
    }

    // Парсим ответ (если сервер что-то вернул)
    const result = await response.json();
    console.log('Успешно отправлено:', result);

    // Оповещаем пользователя
    alert('Спасибо! Ваша заявка отправлена.');
    form.reset(); // очищаем форму

  } catch (error) {
    console.error('Ошибка при отправке:', error);
    alert('Произошла ошибка. Попробуйте позже.');
  }
});


// 1. Находим форму калькулятора и блок для вывода результата по их ID
const calcForm = document.getElementById('calc-form');
const calcResult = document.getElementById('calc-result');

// 2. Вешаем слушатель события на отправку формы (submit)
// Функция "Регистрации / Входа"
async function login(username) {
    const res = await fetch('https://localhost:7143/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username })
    });
    const data = await res.json();
    
    // Сохраняем ID пользователя в память браузера
    localStorage.setItem('myUserId', data.userId);
    alert(`Вы вошли как ${data.username}. Ваш ID: ${data.userId}`);
}

// --- ЛОГИКА АВТОРИЗАЦИИ И ЛИЧНОГО КАБИНЕТА ---

// Находим элементы на странице
const loginBlock = document.getElementById('login-block');
const cabinetBlock = document.getElementById('cabinet-block');
const loginForm = document.getElementById('login-form');
const welcomeMessage = document.getElementById('welcome-message');
const userIdDisplay = document.getElementById('user-id-display');
const logoutBtn = document.getElementById('logout-btn');

// Функция проверки: вошел ли пользователь?
function checkAuthStatus() {
    // Пытаемся достать данные из памяти браузера
    const savedUserId = localStorage.getItem('myUserId');
    const savedUserName = localStorage.getItem('myUserName');

    if (savedUserId && savedUserName) {
        // Человек АВТОРИЗОВАН: прячем форму логина, показываем кабинет
        loginBlock.style.display = 'none';
        cabinetBlock.style.display = 'block';
        
        welcomeMessage.textContent = `Добро пожаловать, ${savedUserName}!`;
        userIdDisplay.textContent = savedUserId;

        // ВАЖНО: Загружаем историю, как только поняли, что человек авторизован
        loadHistory(savedUserId);
    } else {
        // Человек НЕ АВТОРИЗОВАН: показываем форму входа
        loginBlock.style.display = 'block';
        cabinetBlock.style.display = 'none';
    }
}

// Запускаем проверку сразу при открытии сайта
checkAuthStatus();

// Функция загрузки истории с сервера
async function loadHistory(userId) {
    const historyList = document.getElementById('history-list');
    historyList.innerHTML = '<li style="color: gray;">Загрузка истории...</li>'; // Показываем загрузку

    try {
        // Делаем GET запрос на наш новый маршрут в C#
        const response = await fetch(`https://localhost:7143/history/${userId}`);
        
        if (!response.ok) throw new Error("Не удалось загрузить историю");
        
        const data = await response.json(); // Получаем массив (список) объектов
        
        // Очищаем список перед добавлением новых элементов
        historyList.innerHTML = ''; 

        // Если история пустая
        if (data.length === 0) {
            historyList.innerHTML = '<li style="color: gray;">Вы еще ничего не считали.</li>';
            return;
        }

        // Перебираем каждый элемент истории и создаем для него тег <li>
        data.forEach(item => {
            const li = document.createElement('li');
            li.style.cssText = "padding: 10px; background: #e9ecef; margin-bottom: 5px; border-radius: 5px; font-family: monospace; font-size: 16px;";
            // Подставляем выражение и результат
            li.textContent = `${item.expression} = ${item.result}`;
            historyList.appendChild(li);
        });

    } catch (error) {
        console.error("Ошибка загрузки истории:", error);
        historyList.innerHTML = '<li style="color: red;">Ошибка при загрузке истории</li>';
    }
};

// Обработка отправки формы логина/регистрации
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const usernameValue = document.getElementById('username').value;

    try {
        // Отправляем запрос на наш C# сервер
        const res = await fetch('https://localhost:7143/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: usernameValue })
        });

        if (!res.ok) throw new Error("Сервер недоступен");

        const data = await res.json();
        
        // Сервер вернул ID. Сохраняем ID и Имя в память браузера
        localStorage.setItem('myUserId', data.userId);
        localStorage.setItem('myUserName', data.username);
        
        // Запускаем проверку интерфейса (она скроет форму и покажет кабинет)
        checkAuthStatus();
        
    } catch (error) {
        console.error('Ошибка входа:', error);
        alert('Не удалось связаться с сервером.');
    }
});

// Обработка кнопки "Выйти"
logoutBtn.addEventListener('click', () => {
    // Удаляем данные из памяти браузера
    localStorage.removeItem('myUserId');
    localStorage.removeItem('myUserName');
    
    // Очищаем поле ввода
    document.getElementById('username').value = '';
    
    // Обновляем интерфейс
    checkAuthStatus();
});
// Обновленный код отправки калькулятора
calcForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Проверяем, есть ли ID пользователя
    const currentUserId = localStorage.getItem('myUserId');
    if (!currentUserId) {
        alert("Сначала нужно войти в Личный кабинет!");
        // Плавно прокручиваем страницу к блоку авторизации
        document.getElementById('auth-section').scrollIntoView({behavior: "smooth"});
        return; // Останавливаем выполнение вычислений
    };

    const num1 = parseFloat(document.getElementById('num1').value);
    const num2 = parseFloat(document.getElementById('num2').value);
    const operation = document.getElementById('operation').value;

    try {
        const response = await fetch('https://localhost:7143/calculate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                userId: parseInt(currentUserId), // Передаем ID на сервер!
                num1: num1, 
                num2: num2, 
                operation: operation 
            })
        });

        const data = await response.json();
        calcResult.textContent = `Результат: ${data.result}`;
        calcResult.style.color = '#007bff';

    } catch (error) {
        console.error('Ошибка:', error);
    }
});