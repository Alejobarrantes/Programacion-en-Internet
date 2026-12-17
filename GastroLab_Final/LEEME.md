# GastroLab — instalación del tercer avance

La carpeta conserva el diseño de tu proyecto. No requiere Node.js ni PHP: utiliza HTML, CSS, JavaScript (módulos), Supabase JS y SweetAlert2 vía CDN. Sí necesita conexión a Internet.

## 1. Respalda y verifica la BD
1. Guarda una copia de tu carpeta original como respaldo y exporta/respalda las tablas de Supabase antes del cambio. Las políticas antiguas de las tablas del proyecto serán REEMPLAZADAS.
2. En https://supabase.com/dashboard selecciona tu proyecto y abre **SQL Editor > New query**.
3. Pega y ejecuta **01_verificar_base.sql**. Verifica que existan usuarios, recetas y comentarios con las columnas que el código original utiliza. Se asume que recetas.id y comentarios.id son IDs numéricos autogenerados, como en el JavaScript original. La migración es una propuesta basada en los HTML, no en un esquema SQL exportado. Si hay columnas obligatorias adicionales o tipos incompatibles, hay que ajustar el script antes de ejecutarlo.
4. Abre y ejecuta **02_migracion_gastrolab.sql** completo en otra consulta SQL. Si ocurre algún error, guarda el mensaje exacto; la transacción no se confirma. No ejecutes fragmentos al azar. El código añade exactamente 2 tablas físicas nuevas en public, no recrea las recetas ni los comentarios anteriores. Se conservan las instrucciones legacy y se copia su contenido como primer paso.
5. En Table Editor verifica receta_instrucciones y receta_identificadores. Puedes ejecutar **04_comprobar_resultados.sql** para consultarlas.

## 2. Configura Authentication
- En Authentication, verifica que esté activado el registro de usuarios por email y contraseña. Mantén la confirmación de correo si está habilitada.
- Configura Site URL y Redirect URLs (Authentication > URL Configuration) según la URL real del servidor local. Ejemplo: http://127.0.0.1:5500 y http://127.0.0.1:5500/registro.html. Si Live Server abre otra dirección o puerto, usa los que aparezcan en el navegador. Para una web publicada, agrega también su URL HTTPS.
- Registra cuentas de prueba NUEVAS con direcciones que puedas confirmar. Si se requiere confirmación, abre el enlace recibido por correo y luego usa el formulario de inicio de sesión. Los registros antiguos de public.usuarios no equivalen a cuentas de Supabase Auth: no se copian contraseñas ni se enlaza un correo antiguo automáticamente. Un perfil histórico que necesite acceso requiere migración individual autorizada y verificación de identidad.
- La app vincula al usuario autenticado con usuarios.auth_id (UUID). La función SQL siempre crea el perfil Creador. La contraseña nunca se escribe en public.usuarios.
- Para el Administrador: registra/inicia sesión con otra cuenta, abre 03_asignar_administrador.sql, cambia el correo de ejemplo por el de esa cuenta y ejecútalo desde SQL Editor. Debe retornar una fila con rol Administrador. Sal y vuelve a entrar. No hay clave ADMIN-2026 en el navegador.
- La columna antigua contrasena queda fuera del acceso de la app y nullable. Cuando ya hayas respaldado y confirmado el cambio, elimina los valores en texto plano con la instrucción opcional de 03. No reutilices contraseñas antiguas; solicita que se cambien si eran reales.

## 3. Ejecutar con Visual Studio Code
1. Extrae el archivo ZIP en una carpeta nueva.
2. Abre esa carpeta desde **File > Open Folder**.
3. Conserva supabase.js, que incluye la URL y clave PUBLICABLE que venían en el adjunto. Verifica que correspondan al proyecto en el que ejecutaste SQL. Nunca sustituyas la llave por service_role o secret.
4. Instala la extensión **Live Server** si no la tienes.
5. Clic derecho en index.html > Open with Live Server. No abras los HTML con doble clic (file://), porque JavaScript usa importaciones de módulos.

## 4. ¿Qué archivos cambiaron y por qué?
- seguridad.js: módulo nuevo compartido por todas las páginas. Obtiene sesión y rol comprobados; configura el menú, bloquea URL no autorizada, cierra sesión, maneja favoritas separadas por UUID.
- registro.html: agrega login; registro público solo de Creador mediante Authentication y entrada como visitante; el administrador se asigna en SQL.
- index.html: menú dinámico y acceso a sesión.
- crear_receta.html: exige perfil autorizado; usa textarea de pasos (una línea por paso); publica por RPC gastrolab_crear_receta.
- explorar_receta.html: consulta instrucciones y código relacionados con la receta; muestra pasos ordenados; botones favoritos/borrado según el rol. La búsqueda por texto filtra los resultados cargados (para un catálogo grande se recomienda paginación y búsqueda en servidor).
- recetas_favoritas.html: acceso restringido; guarda IDs por usuario en localStorage, consulta datos frescos de Supabase. No sincroniza entre diferentes navegadores; si se desea eso, debe crearse una tabla adicional de favoritos con RLS.
- comunidad.html: lectura pública; formulario restringido, autor vinculado a sesión; eliminación solo del propio comentario o cualquier comentario como administrador.
- estilos.css: regla [hidden] para que los elementos privados no aparezcan durante la carga, sin cambiar el diseño.
- supabase.js: no se cambió.
- 02_migracion_gastrolab.sql: dos tablas, relaciones, funciones de publicación y políticas RLS; restringe también tablas auxiliares del modelo si existen.
- pagina_web_recetas.mmd: diagrama ER inferido de la implementación tras migración (muestra las columnas relevantes, no todas las columnas o restricciones reales).
- diagrama_modelo_conceptual.mmd: modelo extendido a partir del diagrama original, incluyendo categorías/ingredientes/tabla intermedia como propuesta conceptual. El código original conserva ingredientes como texto; no se pretende afirmar que ya existan o estén conectadas esas tablas. Confirma el esquema real con 01.
- flujo_perfiles.mmd: flujo real propuesto para los permisos.
- diagrama_original.mmd: copia del diagrama que entregaste.

### Dos tablas solicitadas
1. receta_instrucciones: id (PK), receta_id (FK), numero_paso (entero positivo), instruccion (texto). Relación 1:N, y UNIQUE(receta_id,numero_paso) impide pasos duplicados.
2. receta_identificadores: receta_id (PK/FK), codigo (único y automático GL-ID), fecha_asignacion. Relación 1:1. recetas.id ya existe; no se debe reemplazar ni duplicar como otra PK desconectada. Se interpreta la petición del profesor como un código público asignado a cada receta. Ejemplo: recetas.id=23 produce GL-23.

La función SQL guarda receta e instrucciones juntas; un trigger genera su código automáticamente. Si falla el guardado de un paso, se revierte todo el registro. El rol nunca se acepta desde el navegador: el servidor verifica auth.uid() y usuarios.rol. El perfil no puede promoverse por JavaScript. Las políticas RLS y los GRANT controlan la lectura y el borrado de comentarios; las funciones SQL controlan la publicación y eliminación de recetas. La eliminación de una receta borra también comentarios, instrucciones y código. Si la base real tiene otras FK restrictivas, se deberá revisar el borrado antes de cambiar sus reglas de integridad.

## 5. Pruebas recomendadas para mostrar al profesor
| Prueba | Resultado esperado |
|---|---|
| Visitante: abrir catálogo y Comunidad | Puede consultar, no ve formulario de comentar, no ve botones de crear o favoritas |
| Visitante: escribir crear_receta.html o recetas_favoritas.html en la barra | Acceso restringido y redirección a registro |
| Creador A: registrarse e iniciar sesión | Menú muestra Creador, Crear Receta y Mis Favoritas |
| Creador A: publicar 3 pasos (una línea por paso) | Una receta, 3 instrucciones y un código GL-ID |
| Creador A: abrir detalle | Aparecen los pasos ordenados y el código |
| Creador A: guardar favorita y publicar comentario | Se guarda para su cuenta; autor verificado |
| Cerrar sesión e iniciar sesión con Creador B | No aparecen las favoritas de A ni el botón borrar su receta o comentario |
| Creador B: borrar contenido propio | Permitido |
| Administrador: iniciar sesión después de promoción SQL | Puede eliminar receta/comentario propios y ajenos |
| Cerrar sesión | El menú privado desaparece |
| Table Editor: ver las dos tablas | Códigos únicos y pasos vinculados a recetas |

Si editas el localStorage para fingir un rol, el acceso sigue denegado: no es la fuente de autorización. Si se intenta enviar directamente una petición a la base sin token válido, las operaciones de escritura quedan denegadas.

## 6. Presentación del diagrama
Abre el archivo Mermaid en VS Code (con una extensión de Mermaid) o copia su contenido a https://mermaid.live/ y exporta PNG/PDF si necesitas ponerlo en la exposición. El ER muestra PK, FK y cardinalidades; flujo_perfiles muestra decisiones de acceso.

**Importante:** las políticas y SQL se prepararon con base en los nombres inferidos de tus archivos. No se ejecutaron contra tu Supabase real. Debes verificar tipos, relaciones, restricciones adicionales y cualquier tabla, vista o función no incluida en los adjuntos antes de aplicar el cambio. Las pruebas reales de autenticación y permisos se realizan después de ejecutar la migración.

## Verificación realizada antes de la entrega
Se verificó la sintaxis de todos los módulos JavaScript, los ID de los controles HTML, los enlaces locales y las funciones de roles, favoritas, orden de pasos y escape HTML con pruebas unitarias. No pudo ejecutarse una prueba de navegador completa en el entorno de preparación, ni se ejecutó el SQL contra tu proyecto real. Completa las pruebas de la sección 5 en Live Server después de configurar Supabase.
