export type Producto = {
  id: number;
  nombre: string;
  descripcion?: string;
  detalle?: string;
  precio: number;
  habilitado?: boolean;
  cocina?: string;
  cantidad?: number;
};

export type VentaResumida = {
  id_boleta: number;
  hora: string;
  tipo: string;
  metodoPago: string;
  total: number;
  vendedor: string;
  productos: {
    nombre: string;
    precio: number;
  }[];
  comentario?: string; // Add this line
  montoRecibido?: number; // Add this property
  vuelto?: number;
  sucursal: string;
  fecha: string;
};
