// БАЗОВИЙ КЛАС
class User {
    static nextId = 1;
    #password; // приватний пароль

    constructor(name, email, password) {
        this.id = User.nextId++;
        this.name = name;
        this.email = email;
        this.role = "User";
        this.#password = password;

        this.warnings = 0;
        this.isMuted = false;
    }

    // Інформація про користувача
    getInfo() {
        return `ID: ${this.id}, Ім'я: ${this.name}, Email: ${this.email}, Роль: ${this.role}`;
    }

    // Перевірка пароля
    checkPassword(input) {
        return this.#password === input;
    }

    getRole() {
        return this.role;
    }

    // Зміна пароля
    setPassword(newPassword) {
        this.#password = newPassword;
    }
}

// ADMIN
class Admin extends User {
    constructor(name, email, password) {
        super(name, email, password);
        this.role = "Admin";
    }

    // Видалення користувача
    deleteUser(user, users) {
        if (user.getRole() === "SuperAdmin") {
            return "Не можна видалити SuperAdmin";
        }

        if (user.id === this.id) {
            return "Не можна видалити самого себе";
        }

        const index = users.indexOf(user);
        if (index !== -1) {
            users.splice(index, 1);
            return `Адмін ${this.name} видалив ${user.name}`;
        }

        return "Користувача не знайдено";
    }

    // Зміна пароля
    resetPassword(user, newPassword) {
        if (user.getRole() === "SuperAdmin") {
            return "Не можна змінити пароль SuperAdmin";
        }

        user.setPassword(newPassword);
        return `Адмін ${this.name} змінив пароль ${user.name}`;
    }

    // Попередження
    warnUser(user) {
        if (user.getRole() !== "User") {
            return "Можна попереджати тільки User";
        }

        user.warnings++;
        return `Адмін ${this.name} попередив ${user.name}`;
    }

    // Блокування
    muteUser(user, duration) {
        if (user.getRole() !== "User") {
            return "Можна блокувати тільки User";
        }

        user.isMuted = true;
        return `Адмін ${this.name} заблокував ${user.name}`;
    }
}

// MODERATOR
class Moderator extends User {
    constructor(name, email, password) {
        super(name, email, password);
        this.role = "Moderator";
    }

    warnUser(user) {
        if (user.getRole() !== "User") {
            return "Можна попереджати тільки User";
        }

        user.warnings++;
        return `Модератор ${this.name} попередив ${user.name}`;
    }

    muteUser(user, duration) {
        if (user.getRole() !== "User") {
            return "Можна блокувати тільки User";
        }

        user.isMuted = true;
        return `Модератор ${this.name} заблокував ${user.name}`;
    }
}

// SUPER ADMIN
class SuperAdmin extends Admin {
    constructor(name, email, password) {
        super(name, email, password);
        this.role = "SuperAdmin";
    }

    // Створення нового адміністратора
    createAdmin(name, email, password) {
        return new Admin(name, email, password);
    }
}

// ДАНІ
const users = [
    new SuperAdmin("Андрій", "super@gmail.com", "1111"),
    new Admin("Петро", "admin@gmail.com", "1234"),
    new Moderator("Олена", "mod@gmail.com", "2222"),
    new User("Іван", "ivan@gmail.com", "3333"),
    new User("Марія", "maria@gmail.com", "4444")
];

let currentActor = users[0];

// ЖУРНАЛ (10 записів)
const logs = [];

function writeLog(text) {
    const time = new Date().toLocaleTimeString();
    logs.unshift(`[${time}] ${text}`);

    if (logs.length > 10) logs.pop();

    renderLogs();
}

function renderLogs() {
    document.getElementById("log").innerHTML =
        logs.map(item => `<div>${item}</div>`).join("");
}

// ЗМІНА РОЛІ
function changeActor() {
    const id = Number(document.getElementById("actorSelect").value);
    currentActor = users.find(u => u.id === id);
    render();
}

// ДОДАВАННЯ КОРИСТУВАЧА
function addUser() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const role = document.getElementById("role").value;

    if (!name || !email || !password) {
        alert("Заповніть усі поля");
        return;
    }

    let newUser;

    if (role === "Admin") {
        if (currentActor instanceof SuperAdmin) {
            newUser = currentActor.createAdmin(name, email, password);
        } else {
            alert("Admin створює тільки SuperAdmin");
            return;
        }
    } else if (role === "Moderator") {
        newUser = new Moderator(name, email, password);
    } else {
        newUser = new User(name, email, password);
    }

    users.push(newUser);
    writeLog(`Додано ${newUser.name}`);
    render();
}

// ДІЇ
function warnUser(id) {
    const user = users.find(u => u.id === id);

    if (!(currentActor instanceof Moderator || currentActor instanceof Admin)) {
        alert("Немає прав");
        return;
    }

    writeLog(currentActor.warnUser(user));
    render();
}

function muteUser(id) {
    const user = users.find(u => u.id === id);

    if (!(currentActor instanceof Moderator || currentActor instanceof Admin)) {
        alert("Немає прав");
        return;
    }

    writeLog(currentActor.muteUser(user, 60));
    render();
}

function resetPassword(id) {
    const user = users.find(u => u.id === id);

    if (!(currentActor instanceof Admin)) {
        alert("Тільки Admin");
        return;
    }

    const newPassword = prompt("Новий пароль:");
    if (!newPassword) return;

    writeLog(currentActor.resetPassword(user, newPassword));
    render();
}

function deleteUser(id) {
    const user = users.find(u => u.id === id);

    if (!(currentActor instanceof Admin)) {
        alert("Тільки Admin");
        return;
    }

    writeLog(currentActor.deleteUser(user, users));
    render();
}

// ВІДОБРАЖЕННЯ
function render() {
    const select = document.getElementById("actorSelect");
    select.innerHTML = "";

    users.forEach(user => {
        select.innerHTML += `
            <option value="${user.id}" ${user.id === currentActor.id ? "selected" : ""}>
                ${user.name} (${user.getRole()})
            </option>
        `;
    });

    document.getElementById("actorInfo").textContent =
        `Поточна роль: ${currentActor.getRole()}`;

    const table = document.getElementById("usersTable");
    table.innerHTML = "";

    users.forEach(user => {
        let actions = "";

        // warn + mute
        if (
            (currentActor instanceof Moderator || currentActor instanceof Admin) &&
            user.getRole() === "User"
        ) {
            actions += `<button onclick="warnUser(${user.id})">Попередити</button>`;
            actions += `<button onclick="muteUser(${user.id})">Мут</button>`;
        }

        // admin дії
        if (
            currentActor instanceof Admin &&
            user.id !== currentActor.id &&
            user.getRole() !== "SuperAdmin"
        ) {
            actions += `<button onclick="resetPassword(${user.id})">Пароль</button>`;
            actions += `<button onclick="deleteUser(${user.id})">Видалити</button>`;
        }

        table.innerHTML += `
            <tr>
                <td>${user.id}</td>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td>${user.getRole()}</td>
                <td>${user.warnings}</td>
                <td>${user.isMuted ? "Так" : "Ні"}</td>
                <td>${actions || "-"}</td>
            </tr>
        `;
    });

    renderLogs();
}

render();