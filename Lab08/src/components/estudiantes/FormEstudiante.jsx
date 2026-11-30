function FormEstudiante({ form = {}, setForm, handleSubmit, handleCancel }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prevEstudiante) => ({
      ...prevEstudiante,
      [name]: value,
    }));
  };

  return (
    <>
      <h2>{form && form.id ? "Editar estudiante" : "Agregar estudiante"}</h2>

      <form onSubmit={handleSubmit}>
        <div style={{ display: "grid", gap: "10px", marginBottom: "20px" }}>
          <input
            type="text"
            name="nombre"
            placeholder="Nombre"
            value={form.nombre}
            onChange={handleChange}
          />

          <input
            type="text"
            name="apellido"
            placeholder="Apellido"
            value={form.apellido}
            onChange={handleChange}
          />

          <input
            type="email"
            name="correo"
            placeholder="Correo"
            value={form.correo}
            onChange={handleChange}
          />

          <input
            type="text"
            name="carrera"
            placeholder="Carrera"
            value={form.carrera}
            onChange={handleChange}
          />

          <input
            type="date"
            name="Fecha_nacimiento"
            value={form.Fecha_nacimiento}
            onChange={handleChange}
          />
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <button type="submit">{form.id ? "Actualizar" : "Agregar"}</button>
          <button type="button" onClick={handleCancel}>
            Cancelar
          </button>
        </div>
      </form>
      <hr />
    </>
  );
}

export default FormEstudiante;
