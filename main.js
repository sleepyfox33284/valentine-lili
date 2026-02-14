// Створюємо зірки на фоні
function createStars() {
  const starsContainer = document.getElementById('stars')
  if (starsContainer) {
    for (let i = 0; i < 100; i++) {
      const star = document.createElement('div')
      star.className = 'star'
      const size = Math.random() * 3
      star.style.width = size + 'px'
      star.style.height = size + 'px'
      star.style.left = Math.random() * 100 + '%'
      star.style.top = Math.random() * 100 + '%'
      star.style.animationDelay = Math.random() * 3 + 's'
      starsContainer.appendChild(star)
    }
  }
}
createStars()

var particles = []

// Функція для визначення масштабу серця в залежності від розміру екрану
function getHeartScale() {
  const width = window.innerWidth
  const height = window.innerHeight

  // Базова ширина екрану для розрахунку
  const baseWidth = 1200
  const baseHeight = 800

  // Якщо ширина менше 500 пікселів, використовуємо фіксований масштаб
  if (width <= 500) {
    return 0.65 // Фіксований масштаб для дуже малих екранів
  }

  // Розраховуємо масштаб на основі ширини та висоти
  const widthScale = width / baseWidth
  const heightScale = height / baseHeight

  // Беремо менший масштаб, щоб серце завжди поміщалось на екрані
  let scale = Math.min(widthScale, heightScale, 1.2)

  // Обмежуємо масштаб для різних розмірів екранів (тільки для > 500px)
  if (width <= 768) {
    scale = scale * 0.8 // Для планшетів
  } else if (width <= 1024) {
    scale = scale * 0.9 // Для невеликих десктопів
  }

  return Math.max(0.65, Math.min(scale, 1.2)) // Мінімум 0.65
}

Math.range = function (min, max) {
  if (!max) {
    max = min
    min = 0
  }
  return min + Math.random() * (max - min)
}

Math.chance = function (probability) {
  if (!probability) {
    probability = 0.5
  }
  return Math.random() < probability
}

function toRGB(hex) {
  var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null
}

function Particle() {
  this.isActive = Math.chance(0.5)
}

Particle.COLORS = [
  '#ff0000',
  '#daede6',
  '#a3d9cc',
  '#738076',
  '#734357',
  '#f5496b',
  '#e3b1be',
]

Particle.prototype.init = function () {
  // Зменшуємо початковий радіус для малих екранів
  const scale = getHeartScale()
  this.radius = scale < 0.7 ? 0.7 : 1

  this.color = toRGB(
    Particle.COLORS[Math.round(Math.random() * (Particle.COLORS.length - 1))],
  )
  this.alpha = 1
  this.fade = Math.range(0.005, 0.25)
  this.grow = this.fade > 0.01 ? Math.range(0.25, 0.5) : Math.range(0.05, 0.4)

  if (!this.isActive) {
    this.x += Math.range(-10, 10)
    this.y += Math.range(-10, 10)
  }
}

Particle.prototype.update = function () {
  if (this.isActive) {
    this.alpha -= this.fade
    this.radius += this.grow
  }
  if (this.alpha <= 0) {
    this.init()
  }
}

Particle.prototype.draw = function (ctx) {
  ctx.beginPath()
  ctx.arc(this.x, this.y, this.radius, 0, 2 * Math.PI, false)
  ctx.fillStyle =
    'rgba(' +
    this.color.r +
    ', ' +
    this.color.g +
    ', ' +
    this.color.b +
    ', ' +
    this.alpha +
    ')'
  ctx.fill()
}

var sketch = Sketch.create({
  container: document.body,

  setup: function () {
    var particle
    particles = []

    // Отримуємо масштаб для серця
    const scale = getHeartScale()

    // Зменшуємо кількість частинок для малих екранів для кращої продуктивності
    const particleCount =
      window.innerWidth <= 500 ? 220 : window.innerWidth <= 768 ? 300 : 400

    // Знаходимо мінімальні та максимальні координати серця для центрування
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity
    const tempPoints = []

    // Спочатку обчислюємо всі точки для визначення розмірів серця
    for (var i = 0; i < particleCount; i++) {
      var t = i * (0.05 * (400 / particleCount)) // Адаптуємо крок для різної кількості частинок
      var x = 16 * Math.pow(Math.sin(t), 3)
      var y =
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)

      tempPoints.push({ x, y })

      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }

    // Обчислюємо центр серця
    const heartCenterX = (minX + maxX) / 2
    const heartCenterY = (minY + maxY) / 2

    // Розмір серця - фіксований для екранів <= 500px
    let heartSize
    if (window.innerWidth <= 500) {
      heartSize = 9 // Фіксований розмір для дуже малих екранів
    } else {
      heartSize = 12 * scale
    }

    // Центруємо серце на екрані
    const screenCenterX = this.width / 2
    // Для малих екранів піднімаємо серце вище
    const screenCenterY =
      window.innerWidth <= 500 ? this.height / 2 - 15 : this.height / 2 - 20

    for (var i = 0; i < particleCount; i++) {
      particle = new Particle()

      const point = tempPoints[i]

      // Зміщуємо точку так, щоб центр серця був у центрі екрану
      particle.x = screenCenterX + (point.x - heartCenterX) * heartSize
      particle.y = screenCenterY + (point.y - heartCenterY) * -heartSize // Інвертуємо Y

      particle.init()
      particles.push(particle)
    }
  },

  draw: function () {
    this.clear()

    for (var i = 0, length = particles.length; i < length; i++) {
      particles[i].update()
      particles[i].draw(this)
    }
  },

  keyup: function (event) {
    var key = event.which || event.keyCode
    if (key == 32) {
      this.toggle()
      updateButtonText()
    }
  },
})

function updateButtonText() {
  var btn = document.querySelector('.toggle-btn')
  if (sketch && sketch.running) {
    btn.textContent = 'Зупинити анімацію'
  } else {
    btn.textContent = 'Запустити анімацію'
  }
}

function toggleAnimation() {
  if (sketch) {
    sketch.toggle()
    updateButtonText()
  }
}

// Додаємо resize подію для перемальовування частинок при зміні розміру вікна
window.addEventListener('resize', function () {
  if (sketch) {
    sketch.setup()
  }
})
