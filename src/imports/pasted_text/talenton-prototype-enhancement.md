Mejora el prototipo web existente de TALENTON sin rediseñarlo desde cero. Mantén el branding, colores, estilo visual, identidad moderna HR Tech, enfoque social y la estructura principal ya creada. Ahora quiero que el prototipo se vuelva mucho más funcional, navegable e interactivo, simulando una plataforma real con tres roles principales: Estudiante, Organización y Administrador.

No cambies la esencia visual del proyecto. Solo mejora, ordena, completa y conecta todas las pantallas para que el usuario pueda vivir una experiencia real dentro de TALENTON.

OBJETIVO DE ESTA MEJORA:
Convertir el prototipo actual en una plataforma funcional simulada donde:

1. El estudiante pueda registrarse, iniciar sesión, crear su perfil, completar habilidades, explorar oportunidades, postular, ver el estado de sus postulaciones y visualizar su progreso.
2. La organización pueda registrarse, iniciar sesión, crear su perfil institucional, publicar oportunidades, revisar postulantes, aceptar o rechazar candidatos y visualizar impacto.
3. El administrador pueda iniciar sesión, gestionar usuarios, validar organizaciones, revisar oportunidades publicadas, aprobar o rechazar contenido y ver métricas generales de la plataforma.

IMPORTANTE:
No permitir el acceso a dashboards, postulaciones, publicación de oportunidades, edición de perfiles ni funciones internas sin haber iniciado sesión o registrado una cuenta. Si un usuario intenta entrar a una función privada sin sesión, mostrar un modal o pantalla que diga:
“Para continuar, inicia sesión o crea una cuenta en TALENTON.”
Botones:
“Iniciar sesión”
“Crear cuenta”

REGLA DE ACCESO POR ROLES:
Crear una navegación protegida por roles.

Rol Estudiante:
Puede acceder a:
Dashboard de estudiante
Mi perfil
Oportunidades
Detalle de oportunidad
Postular
Mis postulaciones
Certificaciones
Mi impacto
Configuración

No puede acceder a:
Panel de organización
Publicar oportunidades
Gestión de postulantes
Panel de administrador

Rol Organización:
Puede acceder a:
Dashboard de organización
Perfil de organización
Publicar oportunidad
Mis oportunidades
Postulantes
Participantes seleccionados
Reportes de impacto
Configuración

No puede acceder a:
Postular como estudiante
Mis postulaciones de estudiante
Panel de administrador

Rol Administrador:
Puede acceder a:
Dashboard administrador
Gestión de estudiantes
Gestión de organizaciones
Validación de organizaciones
Revisión de oportunidades
Métricas generales
Moderación de contenido
Configuración

No puede postular como estudiante ni publicar oportunidades como organización, salvo desde una acción administrativa simulada.

AUTENTICACIÓN:
Mejorar las pantallas de login y registro.

Pantalla de login:
Campos:
Correo electrónico
Contraseña

Opciones:
Recordarme
¿Olvidaste tu contraseña?
Botón: “Iniciar sesión”

Agregar selector o detección simulada de rol según cuenta:
Estudiante
Organización
Administrador

Cuentas simuladas para el prototipo:
Estudiante: [estudiante@talenton.pe](mailto:estudiante@talenton.pe)
Organización: [organizacion@talenton.pe](mailto:organizacion@talenton.pe)
Administrador: [admin@talenton.pe](mailto:admin@talenton.pe)

Al iniciar sesión como estudiante, dirigir al Dashboard de estudiante.
Al iniciar sesión como organización, dirigir al Dashboard de organización.
Al iniciar sesión como administrador, dirigir al Dashboard administrador.

Pantalla de registro:
Crear registro por tipo de cuenta.

Primero mostrar:
“¿Cómo quieres usar TALENTON?”
Opciones en cards:
Soy estudiante
Soy organización

No permitir registro público como administrador.

Formulario para estudiante:
Nombre completo
Correo electrónico
Contraseña
Confirmar contraseña
Carrera o especialidad
Universidad o instituto
Habilidades principales
Intereses
Disponibilidad
Modalidad preferida: remoto, presencial o híbrido

Formulario para organización:
Nombre de la organización
Tipo de organización: ONG, empresa, startup, emprendimiento, comunidad, organización estudiantil, proyecto social
Rubro o causa
Correo institucional
Persona responsable
Teléfono
Descripción breve de la organización
Ubicación
Sitio web o red social

Validaciones visuales:
Campos obligatorios
Correo válido
Contraseña mínima de 8 caracteres
Confirmación de contraseña igual
Mensajes de error debajo de cada campo
Botón desactivado si faltan datos obligatorios
Mensaje de éxito al registrarse

Después del registro:
Si es estudiante, llevar a completar perfil.
Si es organización, mostrar estado:
“Tu organización está pendiente de validación por el administrador.”
Permitir entrar al dashboard, pero bloquear la publicación de oportunidades hasta que el administrador apruebe la organización.

DASHBOARD DE ESTUDIANTE:
Mejorar el dashboard para que sea funcional y personalizado.

Encabezado:
“Hola, Valeria. Sigue construyendo experiencia real.”

Cards principales:
Perfil completado: 82%
Talent Score: 78/100
Social Impact Score: 84/100
Proyectos activos: 2
Postulaciones enviadas: 5
Horas registradas: 36

Secciones:

1. Oportunidades recomendadas
   Mostrar tarjetas con botón “Ver detalle” y “Postular”.

2. Mi progreso
   Mostrar barras de progreso:
   Perfil profesional
   Habilidades registradas
   Participación en proyectos
   Certificaciones
   Impacto social

3. Mis postulaciones recientes
   Mostrar tabla o cards:
   Nombre de oportunidad
   Organización
   Fecha de postulación
   Estado: En revisión, Aceptado, Rechazado, Finalizado

4. Certificaciones
   Mostrar certificados obtenidos y pendientes.

5. Actividad reciente
   Ejemplos:
   “Postulaste a Diseño de piezas gráficas para campaña social”
   “Completaste tu perfil al 82%”
   “Recibiste una certificación por voluntariado educativo”

PERFIL DE ESTUDIANTE:
Crear pantalla editable.

Campos:
Foto de perfil
Nombre completo
Carrera
Universidad o instituto
Correo
Ubicación
Descripción personal
Habilidades
Intereses
Disponibilidad
Modalidad preferida
CV o portafolio simulado
LinkedIn o GitHub
Experiencia previa
Proyectos realizados
Certificaciones

Funcionalidades simuladas:
Editar perfil
Guardar cambios
Agregar habilidad
Eliminar habilidad
Subir CV simulado
Ver porcentaje de perfil completado
Mostrar recomendaciones:
“Agrega tu portafolio para mejorar tu perfil”
“Registra más habilidades para recibir mejores oportunidades”

OPORTUNIDADES:
Mejorar la página de oportunidades para que funcione como una plataforma real.

Filtros:
Tipo de oportunidad:
Todos
Voluntariado
Micropráctica
Reto
Colaboración
Proyecto

Modalidad:
Remoto
Presencial
Híbrido

Área:
Tecnología
Marketing
Educación
Diseño
Comunicación
Administración
Impacto social

Duración:
1 semana
2 semanas
1 mes
Más de 1 mes

Buscar por palabra clave.

Cada tarjeta debe mostrar:
Título de oportunidad
Organización
Tipo
Modalidad
Área
Habilidades requeridas
Duración
Vacantes disponibles
Beneficio: certificado, experiencia verificable, portafolio, recomendación
Estado: abierta, cerrada, próxima
Botón “Ver detalle”

DETALLE DE OPORTUNIDAD:
Crear pantalla completa de detalle.

Información:
Título
Organización
Descripción
Objetivo del proyecto
Actividades a realizar
Habilidades requeridas
Modalidad
Duración
Vacantes
Fecha límite
Beneficios
Certificación
Horas estimadas
Nivel de dificultad
Botón “Postular”

Reglas:
Si el usuario no inició sesión, mostrar modal de login.
Si el usuario inició sesión como estudiante, permitir postular.
Si el usuario inició sesión como organización, mostrar mensaje:
“Las organizaciones no pueden postular a oportunidades.”
Si el usuario ya postuló, cambiar botón a:
“Postulación enviada”
Mostrar estado:
“En revisión”

FLUJO DE POSTULACIÓN:
Al hacer clic en “Postular”, abrir modal.

Modal:
Título:
“Postular a esta oportunidad”

Campos:
Mensaje breve para la organización
¿Por qué te interesa esta oportunidad?
Disponibilidad
Confirmar habilidades relacionadas

Botones:
“Cancelar”
“Enviar postulación”

Al enviar:
Mostrar toast:
“Postulación enviada correctamente.”
Actualizar estado de la oportunidad a “Postulación enviada”.
Agregar la oportunidad a “Mis postulaciones”.

MIS POSTULACIONES:
Crear pantalla para estudiante.

Estados:
En revisión
Aceptado
Rechazado
Finalizado

Cada postulación debe tener:
Nombre de oportunidad
Organización
Fecha
Estado
Botón “Ver detalle”

Si fue aceptado:
Mostrar botón:
“Registrar avance”
“Ver instrucciones”

Si fue finalizado:
Mostrar:
“Certificado disponible”
“Horas registradas”
“Impacto generado”

DASHBOARD DE ORGANIZACIÓN:
Mejorar el dashboard de organización.

Encabezado:
“Bienvenido, ONG Manos Unidas. Gestiona tus oportunidades y mide tu impacto.”

Cards principales:
Oportunidades activas: 8
Postulaciones recibidas: 64
Participantes seleccionados: 21
Horas de impacto: 320
Proyectos completados: 12
Social Impact Score promedio: 87/100

Secciones:

1. Mis oportunidades activas
   Mostrar lista con estado:
   Pendiente de aprobación
   Publicada
   Cerrada
   Finalizada

2. Postulantes recientes
   Mostrar nombre, carrera, habilidades, Talent Score y botones:
   Ver perfil
   Aceptar
   Rechazar

3. Impact Analytics
   Mostrar gráficos simples:
   Horas por proyecto
   Participantes activos
   Proyectos completados
   Impacto por área

4. Acciones rápidas
   Botones:
   Publicar oportunidad
   Ver postulantes
   Generar reporte
   Editar perfil de organización

PERFIL DE ORGANIZACIÓN:
Crear pantalla editable.

Campos:
Logo
Nombre de organización
Tipo de organización
Rubro o causa
Descripción
Ubicación
Correo institucional
Responsable
Teléfono
Sitio web
Redes sociales
Misión
Público beneficiado

Estado de validación:
Pendiente
Aprobada
Rechazada

Si está pendiente:
Mostrar aviso:
“Tu organización está pendiente de validación. Podrás publicar oportunidades cuando sea aprobada.”

Si está aprobada:
Mostrar aviso verde:
“Organización validada por TALENTON.”

PUBLICAR OPORTUNIDAD:
Crear formulario funcional para organizaciones.

Campos:
Título de oportunidad
Tipo: voluntariado, micropráctica, reto, colaboración, proyecto
Área
Modalidad
Ubicación
Duración
Fecha de inicio
Fecha límite de postulación
Cantidad de vacantes
Descripción
Objetivo
Actividades principales
Habilidades requeridas
Beneficios
Certificación: sí/no
Horas estimadas
Nivel de dificultad
Requisitos adicionales

Botones:
Guardar borrador
Enviar para revisión

Reglas:
Si la organización no está validada, bloquear el formulario y mostrar mensaje:
“Tu organización debe ser validada por el administrador antes de publicar oportunidades.”

Al enviar:
Mostrar estado:
“Pendiente de aprobación”
Mostrar toast:
“Oportunidad enviada para revisión del administrador.”

MIS OPORTUNIDADES:
Crear pantalla para organizaciones.

Tabla o cards:
Título
Tipo
Fecha
Postulaciones
Estado
Acciones

Estados:
Borrador
Pendiente de aprobación
Publicada
Rechazada
Cerrada
Finalizada

Acciones:
Ver detalle
Editar
Ver postulantes
Cerrar oportunidad
Duplicar

GESTIÓN DE POSTULANTES:
Crear pantalla para que la organización revise postulantes.

Cada postulante debe mostrar:
Nombre
Carrera
Universidad
Habilidades
Disponibilidad
Talent Score
Social Impact Score
Mensaje de postulación
Botones:
Ver perfil
Aceptar
Rechazar

Al aceptar:
Mostrar modal:
“¿Deseas aceptar a este postulante?”
Botón:
“Aceptar postulante”
Actualizar estado a “Aceptado”.

Al rechazar:
Mostrar modal:
“¿Deseas rechazar esta postulación?”
Campo opcional:
Motivo
Botón:
“Rechazar”

REPORTES DE IMPACTO PARA ORGANIZACIÓN:
Crear pantalla con métricas:
Horas de voluntariado registradas
Participantes activos
Proyectos completados
Oportunidades publicadas
Social Impact Score promedio
Áreas con mayor participación

Mostrar gráficos simples:
Barras
Línea de evolución
Cards de resumen

Botón:
“Descargar reporte simulado”

DASHBOARD ADMINISTRADOR:
Crear panel interno para administrador.

Encabezado:
“Panel de administración TALENTON”

Cards principales:
Usuarios registrados
Estudiantes activos
Organizaciones registradas
Organizaciones pendientes
Oportunidades pendientes
Postulaciones totales
Horas de impacto
Proyectos completados

Sidebar:
Inicio
Usuarios
Organizaciones
Oportunidades
Postulaciones
Reportes
Moderación
Configuración

GESTIÓN DE USUARIOS:
Crear tabla con:
Nombre
Correo
Rol
Estado
Fecha de registro
Acciones

Roles:
Estudiante
Organización
Administrador

Estados:
Activo
Pendiente
Suspendido

Acciones:
Ver perfil
Activar
Suspender
Eliminar simulado

GESTIÓN DE ORGANIZACIONES:
Crear pantalla para validar organizaciones.

Cada organización debe mostrar:
Nombre
Tipo
Correo institucional
Responsable
Estado
Fecha de registro
Botones:
Ver detalle
Aprobar
Rechazar

Al aprobar:
Mostrar modal:
“Organización aprobada correctamente.”
Cambiar estado a “Aprobada”.
Permitir que publique oportunidades.

Al rechazar:
Mostrar modal con campo:
“Motivo del rechazo”
Cambiar estado a “Rechazada”.

REVISIÓN DE OPORTUNIDADES:
Crear pantalla para administrador.

Tabla:
Título
Organización
Tipo
Fecha
Estado
Acciones

Estados:
Pendiente de aprobación
Aprobada
Rechazada
Publicada
Cerrada

Acciones:
Ver detalle
Aprobar
Rechazar
Editar observación

Al aprobar:
La oportunidad pasa a estado “Publicada” y aparece en la página de oportunidades.

Al rechazar:
Pedir motivo del rechazo.
Mostrar estado “Rechazada”.

MODERACIÓN:
Agregar sección simple para revisar:
Reportes de usuarios
Contenido inapropiado
Oportunidades denunciadas
Organizaciones observadas

Estados:
Pendiente
Revisado
Resuelto

NOTIFICACIONES:
Agregar sistema visual de notificaciones dentro del prototipo.

Para estudiante:
Postulación enviada
Postulación aceptada
Postulación rechazada
Certificado disponible
Nueva oportunidad recomendada

Para organización:
Nueva postulación recibida
Oportunidad aprobada
Oportunidad rechazada
Organización validada
Reporte de impacto actualizado

Para administrador:
Nueva organización pendiente
Nueva oportunidad pendiente
Usuario reportado

Mostrar ícono de campana en dashboards con contador.

MEJORAS GENERALES DE FUNCIONALIDAD:
Agregar estados vacíos:
Si no hay postulaciones:
“Aún no has postulado a ninguna oportunidad.”
Botón:
“Explorar oportunidades”

Si la organización no tiene oportunidades:
“Aún no has publicado oportunidades.”
Botón:
“Publicar oportunidad”

Si el administrador no tiene pendientes:
“No hay solicitudes pendientes por revisar.”

Agregar toasts:
Inicio de sesión correcto
Registro exitoso
Cambios guardados
Postulación enviada
Oportunidad enviada
Organización aprobada
Error de validación

Agregar modales:
Confirmar postulación
Confirmar cierre de oportunidad
Confirmar aprobación
Confirmar rechazo
Solicitar inicio de sesión

Agregar badges:
Nuevo
En revisión
Aceptado
Rechazado
Publicado
Pendiente
Aprobado
Finalizado

Agregar breadcrumbs en pantallas internas:
Inicio > Oportunidades > Detalle
Inicio > Organización > Postulantes
Inicio > Admin > Validación

Agregar buscadores y filtros en:
Oportunidades
Postulantes
Usuarios
Organizaciones
Oportunidades del administrador

ANIMACIONES E INTERACCIONES:
Mantener animaciones suaves y profesionales.
Agregar:
Fade up al cargar secciones
Hover en cards
Hover en botones
Transición entre pestañas
Cambio de estado activo en filtros
Contadores animados en dashboards
Barras de progreso animadas
Modales con aparición suave
Toasts deslizándose desde la parte superior derecha
Sidebar con indicador activo
Microinteracción en campana de notificaciones
Efecto de carga en botones al enviar formularios
Animación de check cuando una acción se completa correctamente

No usar animaciones exageradas. Todo debe sentirse moderno, ligero y profesional.

RESPONSIVE:
Ajustar todo a desktop, tablet y móvil.
En mobile:
Sidebar debe convertirse en menú inferior o menú hamburguesa.
Las tablas deben convertirse en cards.
Los formularios deben verse en una sola columna.
Los botones deben ser grandes.
Los dashboards deben apilar métricas verticalmente.

ACCESIBILIDAD Y USABILIDAD:
Mejorar contraste de textos.
Usar tamaños legibles.
Agregar estados de error claros.
Agregar estados de éxito.
Usar etiquetas visibles en formularios.
Mantener botones principales claros.
Evitar saturar las pantallas.
Usar lenguaje simple y directo.

DATOS SIMULADOS:
Usar datos ficticios realistas para que el prototipo parezca funcional.

Estudiantes:
Valeria Mendoza - Ingeniería de Sistemas
Luis Ramírez - Marketing
Camila Torres - Psicología
Diego Salazar - Administración

Organizaciones:
ONG Manos Unidas
Emprende Norte
Comunidad Tech U
Aula Solidaria
EcoImpacto Perú

Oportunidades:
Diseño de piezas gráficas para campaña social
Apoyo en redes sociales para emprendimiento local
Desarrollo web básico para proyecto estudiantil
Voluntariado educativo para niños
Reto de análisis de datos para proyecto social

FLUJO PRINCIPAL QUE DEBE FUNCIONAR EN EL PROTOTIPO:

1. Usuario entra a la landing.
2. Hace clic en “Crear perfil”.
3. Elige “Soy estudiante”.
4. Se registra.
5. Completa su perfil.
6. Entra al dashboard.
7. Explora oportunidades.
8. Abre una oportunidad.
9. Postula.
10. Ve su postulación en “Mis postulaciones”.

FLUJO DE ORGANIZACIÓN:

1. Usuario entra a la landing.
2. Hace clic en “Publicar oportunidad”.
3. Si no inició sesión, mostrar modal de login o registro.
4. Se registra como organización.
5. Completa perfil institucional.
6. Queda pendiente de validación.
7. Administrador aprueba la organización.
8. Organización publica oportunidad.
9. La oportunidad queda pendiente de aprobación.
10. Administrador aprueba la oportunidad.
11. La oportunidad aparece publicada.
12. Estudiantes pueden postular.
13. Organización revisa postulantes.
14. Organización acepta o rechaza postulantes.
15. Se actualizan métricas de impacto.

FLUJO DE ADMINISTRADOR:

1. Admin inicia sesión.
2. Entra al dashboard administrador.
3. Revisa organizaciones pendientes.
4. Aprueba o rechaza organización.
5. Revisa oportunidades pendientes.
6. Aprueba o rechaza oportunidad.
7. Revisa métricas generales.
8. Puede suspender usuarios o moderar contenido simulado.

REGLAS FINALES:
No rehacer la web desde cero.
Mantener el branding visual de TALENTON.
Agregar funcionalidad simulada realista.
Crear navegación coherente por roles.
Proteger las rutas internas si no hay sesión iniciada.
No permitir acciones que no correspondan al rol.
Hacer que botones, formularios, filtros, modales, dashboards y estados se sientan funcionales.
Mejorar la experiencia para estudiante, organización y administrador.
El resultado debe verse como una plataforma completa y lista para presentarse como prototipo funcional del MVP.
