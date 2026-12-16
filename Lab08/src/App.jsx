import { BrowserRouter, Link, Routes, Route } from "react-router-dom";
import { EstudiantesPage } from "./pages/EstudiantesPage";

/*
  ============================================================
  App.jsx
  ============================================================

  Este componente muestra una versión básica de un CRUD
  de estudiantes usando React + un service separado.

  Aquí React se encarga de:
  - manejar estado
  - capturar eventos
  - renderizar la interfaz

  El service se encarga de:
  - consultar la base de datos
  - insertar
  - actualizar
  - eliminar
*/



function App(){

  return (
    <BrowserRouter>
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "20px" }}>
        <h1>Laboratorio 8 - React LMS</h1>
        <p>Introducción a React con separación de responsabilidades.</p>
     <nav>
      <Link to="/">Inicio</Link>
      <Link to="/cursos">Cursos</Link>
      <Link to="/estudiantes">Estudiantes</Link>
     </nav>
     <Routes>
      <Route path="/" element={<h2>Inicio</h2>} />
      <Route path="/cursos" element={<h2>Cursos</h2>} />
      <Route path="/estudiantes" element={<EstudiantesPage />} />
     </Routes>
      
    </div>
    </BrowserRouter>
  );

}
export default App;
