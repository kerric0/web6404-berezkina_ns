// Класс заявки фермера: хранит введённые данные формы
class FarmerApplication {
  constructor(name, email, password, season, farm, about, agree) {
    this.name = name;
    this.email = email;
    this.password = password;
    this.season = season;
    this.farm = farm;
    this.about = about;
    this.agree = agree;
  }

  //вывод данных на консоль
  print() {
    console.log("===== Заявка нового фермера =====");
    console.log(`Имя фермера:      ${this.name}`);
    console.log(`Почта:            ${this.email}`);
    console.log(`Пароль:           ${"*".repeat(this.password.length)}`);
    console.log(`Любимый сезон:    ${this.season}`);
    console.log(`Тип фермы:        ${this.farm}`);
    console.log(`О себе:           ${this.about || "не указано"}`);
    console.log(`Согласие на ПД:   ${this.agree ? "да" : "нет"}`);
    console.log("=================================");
  }
}

const form = document.getElementById("farmer-form");
const message = document.getElementById("form-message");
const submitButton = form.querySelector('button[type="submit"]');
const rules = {
  name: (field) => field.value.trim() ? "" : "Введите имя фермера.",
  email: (field) => field.validity.valid ? "" : "Введите электронную почту, например Pam@stardew.com.",
  password: (field) => field.value.length >= field.minLength ? "" : "Введите пароль из 4 или более символов.",
  agree: (field) => field.checked ? "" : "Подтвердите согласие на обработку данных.",
};

function validateField(field) {
  const error = rules[field.name](field);
  const hint = document.getElementById(field.id + "-hint");

  hint.hidden = !error;
  hint.textContent = error;
  if (error) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }
  return !error;
}

function showMessage(text, isError = false) {
  message.hidden = false;
  message.classList.toggle("form__message_error", isError);
  message.textContent = text;
}

form.noValidate = true;
const fields = Object.keys(rules).map((name) => form.elements.namedItem(name));
for (const field of fields) {
  const event = field.type === "checkbox" ? "change" : "input";
  field.addEventListener(event, () => validateField(field));
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  message.hidden = true;
  const invalidFields = fields.filter((field) => !validateField(field));
  if (invalidFields.length) {
    invalidFields[0].focus();
    return;
  }

  const data = new FormData(form);
  const application = new FarmerApplication(
    data.get("name").trim(),
    data.get("email"),
    data.get("password"),
    data.get("season"),
    data.get("farm"),
    data.get("about"),
    data.has("agree")
  );

  submitButton.disabled = true;
  showMessage("Отправляем заявку…");
  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(application),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    application.print();
    showMessage("Заявка отправлена!");
  } catch (error) {
    console.error("Ошибка отправки заявки:", error);
    showMessage("Не удалось отправить заявку. Проверьте, запущен ли сервер, и попробуйте снова.", true);
  } finally {
    submitButton.disabled = false;
  }
});
