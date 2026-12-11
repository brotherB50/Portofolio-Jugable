// Edita los textos y enlaces aquí. Los valores vacíos se representan como pendientes.
window.portfolio = {
  profile: {
    name: 'Badis Dadoush',
    studies: 'Estudiante de 2.º de DAM',
    location: 'Valencia',
    availability: 'Busco prácticas en Valencia',
    introduction: 'Me interesa el desarrollo de software, la automatización y la inteligencia artificial.',
    technology: ['Godot'],
    links: {
      linkedin: 'https://www.linkedin.com/in/badis-dadoush-12150a2a6/',
      github: '',
      email: ''
    }
  },
  projects: [
    {
      id: 'erebo',
      name: 'EREBO',
      type: 'Videojuego 2D',
      summary: 'Un juego 2D hecho con Godot. En el estudio puedes jugar una misión breve inspirada en EREBO.',
      challenge: 'Coordinar el movimiento, las áreas de detección y las transiciones entre escenas en un juego 2D.',
      contribution: 'Implementé el movimiento, las áreas de detección y los cambios de escena.',
      technology: ['Godot'],
      links: { repository: '', demo: '' },
      missionNotes: [
        { title: 'Movimiento', text: 'Implementé el desplazamiento del jugador en el espacio 2D.' },
        { title: 'Áreas de detección', text: 'Implementé áreas para detectar cuándo entra el jugador en determinadas zonas.' },
        { title: 'Cambios de escena', text: 'Implementé las transiciones para pasar de una escena a otra durante el juego.' }
      ]
      // Completa cada nota con los nodos, señales o scripts del proyecto original.
    },
    {
      id: 'tunning',
      name: 'TunningGarage',
      type: 'Aplicación móvil',
      summary: 'Un proyecto móvil de temática automovilística. En este portfolio puedes probar un selector de color para un coche.',
      challenge: 'El reto ilustrado por la microdemo es previsualizar el color de un coche antes de elegirlo.',
      contribution: 'Aplicacion de diseño de coches básica',
      technology: ['Android Studio / Kotlin'],
      links: { repository: '', demo: '' }
      // Confirma las funciones y el reto de la app original, además de tu contribución y su tecnología.
    },
    {
      id: 'clickfast',
      name: 'Click Fast!',
      type: 'Aplicación móvil',
      summary: 'Un proyecto móvil. Su dispositivo en el taller incluye una prueba de reacción creada para el portfolio.',
      challenge: 'La prueba de muestra mide cuánto tardas en pulsar al aparecer una señal.',
      contribution: '',
      technology: ['Android Studio / Kotlin'],
      links: { repository: '', demo: '' }
      // Añade la descripción y el reto de la app original, tu contribución y su tecnología.
    }
  ]
};
