import React, { useEffect, useState } from "react";
import Menu from "./Menu";
import type { Producto } from "../../../types";

type MenuData = { [subCategoria: string]: Producto[] };

const MenuContainer: React.FC = () => {
  const [menu, setMenu] = useState<MenuData>({});
  const [subCategoria, setSubCategoria] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Cambia esta categoría según lo que quieras mostrar
  const categoria = "Sushi";

  // Función para agregar producto al carrito (simple ejemplo)
  const agregarAlCarrito = (producto: Producto) => {
    console.log("Agregar al carrito:", producto);
    // Aquí iría tu lógica para el carrito
  };

  useEffect(() => {
    setLoading(true);
    fetch(`/api/productos?categoria=${categoria}`)
      .then((res) => {
        if (!res.ok) throw new Error("Error al cargar productos");
        return res.json();
      })
      .then((data: MenuData) => {
        setMenu(data);
        // Selecciona la primera subcategoría por defecto
        const primerasub = Object.keys(data)[0] || "";
        setSubCategoria(primerasub);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [categoria]);

  if (loading) return <p>Cargando menú...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!subCategoria) return <p>No hay productos para mostrar.</p>;

  return (
    <Menu
      menu={menu}
      titulo={`Menú de ${categoria}`}
      subCategoria={subCategoria}
      setSubCategoria={setSubCategoria}
      agregarAlCarrito={agregarAlCarrito}
    />
  );
};

export default MenuContainer;
