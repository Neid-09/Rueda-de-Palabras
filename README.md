# 🎡 Ruleta de Vocabulario en Inglés

> Aplicación web interactiva para practicar vocabulario y pronunciación en inglés mediante una ruleta animada con reconocimiento y síntesis de voz.

---

## 📋 Descripción

**Ruleta de Vocabulario en Inglés** es una aplicación educativa que permite a los estudiantes:

1. Girar una ruleta con **20 palabras en inglés**.
2. **Escuchar** la pronunciación correcta (síntesis de voz).
3. **Pronunciar** la palabra con el micrófono.
4. Recibir **retroalimentación inmediata** (correcto / incorrecto).
5. Acumular **puntaje** y revisar el **historial de intentos**.

---

## 📁 Estructura del proyecto

```
app-par-db/
├── index.html          # Página principal (HTML5 semántico)
├── README.md           # Este archivo
├── css/
│   └── styles.css      # Estilos y diseño visual (CSS3)
└── js/
    └── app.js          # Lógica de la aplicación (JavaScript)
```

---

## 🚀 Cómo ejecutar el proyecto

### ✅ Opción 1 — Abrir directamente en el navegador (más simple)

1. Navega a la carpeta del proyecto:
   ```
   c:\Users\NeiderGM\Desktop\RE\app-par-db\
   ```
2. Haz **doble clic** en el archivo `index.html`.
3. Se abrirá automáticamente en tu navegador predeterminado.

> ⚠️ **Importante:** El reconocimiento de voz **solo funciona en Google Chrome o Microsoft Edge**. Firefox no soporta la API `SpeechRecognition`.

---

### ✅ Opción 2 — Servidor local con Python (recomendado)

Si experimentas problemas con permisos de micrófono al abrir el archivo directamente, usa un servidor local:

#### Requisito: tener Python instalado
Verifica con:
```bash
python --version
```

#### Pasos:

1. Abre una terminal (CMD o PowerShell) en la carpeta del proyecto:
   ```bash
   cd c:\Users\NeiderGM\Desktop\RE\app-par-db
   ```

2. Inicia el servidor:
   ```bash
   python -m http.server 8000
   ```

3. Abre el navegador y ve a:
   ```
   http://localhost:8000
   ```

4. Para detener el servidor presiona `Ctrl + C` en la terminal.

---

### ✅ Opción 3 — Extensión Live Server (VS Code)

Si usas **Visual Studio Code**:

1. Instala la extensión **Live Server** (de Ritwick Dey).
2. Abre la carpeta del proyecto en VS Code.
3. Haz clic derecho sobre `index.html` → **"Open with Live Server"**.
4. Se abrirá automáticamente en `http://127.0.0.1:5500`.

---

## 🎮 Cómo usar la aplicación

| Paso | Acción |
|------|--------|
| 1️⃣ | Haz clic en **¡GIRAR!** para girar la ruleta |
| 2️⃣ | Espera a que se detenga — la palabra se muestra y se pronuncia automáticamente |
| 3️⃣ | Haz clic en **🔊 Escuchar** para repetir la pronunciación |
| 4️⃣ | Haz clic en **🎤 Pronunciar** y habla al micrófono |
| 5️⃣ | Recibe tu retroalimentación y puntaje |
| 6️⃣ | ¡Gira de nuevo y sigue practicando! |

> La primera vez que uses el micrófono, el navegador pedirá **permiso de acceso** — haz clic en **"Permitir"**.

---

## 🌐 Compatibilidad de navegadores

| Navegador | Síntesis de voz (TTS) | Reconocimiento de voz (STT) |
|---|---|---|
| ✅ Google Chrome | Sí | Sí |
| ✅ Microsoft Edge | Sí | Sí |
| ⚠️ Firefox | Sí | **No** |
| ⚠️ Safari (iOS/Mac) | Sí | Parcial |

---

## 🛠️ Tecnologías utilizadas

- **HTML5** — Estructura semántica y accesible
- **CSS3** — Diseño visual, animaciones y diseño responsivo
- **JavaScript (ES6+)** — Lógica de la aplicación
- **Web Speech API** — `SpeechSynthesis` (voz) + `SpeechRecognition` (micrófono)
- **Canvas API** — Renderizado de la ruleta animada

---

## 📚 Vocabulario incluido (20 palabras)

| # | Inglés | Español |
|---|---|---|
| 1 | apple | manzana |
| 2 | dog | perro |
| 3 | cat | gato |
| 4 | house | casa |
| 5 | school | escuela |
| 6 | water | agua |
| 7 | book | libro |
| 8 | teacher | maestro/a |
| 9 | computer | computadora |
| 10 | music | música |
| 11 | flower | flor |
| 12 | bird | pájaro |
| 13 | sun | sol |
| 14 | moon | luna |
| 15 | friend | amigo/a |
| 16 | chair | silla |
| 17 | phone | teléfono |
| 18 | star | estrella |
| 19 | bread | pan |
| 20 | tree | árbol |

---

## 👤 Autor

**Neider Guindigua**
