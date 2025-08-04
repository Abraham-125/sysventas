fetch("http://localhost:3001/api/cajeros/crear", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nombre, apellido, email, password }),
})
  .then((res) => res.json())
  .then((data) => {
    console.log(data);
    setMensaje("✅ Cajero creado con éxito");
  })
  .catch((error) => {
    console.error("Error:", error);
    setMensaje("❌ Hubo un error al crear el cajero");
  });
