import { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";

// Utilidad para obtener semana ISO
function getISOWeek(date: Date): number {
  const temp = new Date(date.getTime());
  temp.setHours(0, 0, 0, 0);
  temp.setDate(temp.getDate() + 3 - ((temp.getDay() + 6) % 7));
  const week1 = new Date(temp.getFullYear(), 0, 4);
  return (
    1 +
    Math.round(
      ((temp.getTime() - week1.getTime()) / 86400000 -
        3 +
        ((week1.getDay() + 6) % 7)) /
        7
    )
  );
}

// Utilidad para obtener lunes y domingo de una semana ISO
function getRangoSemanaISO(
  year: number,
  week: number
): { lunes: Date; domingo: Date } {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay(); // 0 (domingo) a 6 (sábado)
  const monday = new Date(simple);
  monday.setDate(simple.getDate() - ((dow + 6) % 7));

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return { lunes: monday, domingo: sunday };
}

// Utilidad para obtener el total por día
function obtenerTotalPorDia(diaIso: string, ventas: any[]): number {
  const resultado = ventas.find((venta) => venta.dia === diaIso);
  return resultado?.total ?? 0;
}

const BarChart = ({ token }: { token: string | null }) => {
  const [data, setData] = useState<any>(null);
  const [semanaSeleccionada, setSemanaSeleccionada] = useState<string>(() => {
    const hoy = new Date();
    const año = hoy.getFullYear();
    const semana = getISOWeek(hoy);
    return `${año}-W${semana.toString().padStart(2, "0")}`;
  });

  const [anio, semana] = semanaSeleccionada.split("-W").map(Number);
  const { lunes, domingo } = getRangoSemanaISO(anio, semana);

  const rangoTexto = `${lunes.toLocaleDateString("es-CL", {
    day: "numeric",
    month: "short",
  })} – ${domingo.toLocaleDateString("es-CL", {
    day: "numeric",
    month: "short",
  })}`;
  let contenidoGrafico;
  if (!data) {
    contenidoGrafico = <p>Cargando...</p>;
  } else if (data.totalSemana === 0) {
    contenidoGrafico = (
      <p className="text-center text-muted">No hubo ventas esta semana.</p>
    );
  } else {
    contenidoGrafico = <Bar data={data.chartData} />;
  }

  const tituloGrafico = `Semana ${semana}`;

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch(
        `http://localhost:3001/api/ventas/por-semana?semana=${semanaSeleccionada}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const result = await res.json();
      console.log("Datos recibidos:", result);

      const diasSemana = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(lunes);
        d.setDate(lunes.getDate() + i);
        return {
          fecha: d.toLocaleDateString("es-CL", {
            day: "2-digit",
            month: "2-digit",
          }),
          nombre: d.toLocaleDateString("es-CL", { weekday: "long" }),
          iso: d.toLocaleDateString("sv-SE"),
        };
      });

      const labels = diasSemana.map((d) => `${d.nombre} (${d.fecha})`);
      const dataDiaria = diasSemana.map((d) =>
        obtenerTotalPorDia(d.iso, result)
      );

      const chartData = {
        labels,
        datasets: [
          {
            label: "Total diario ($)",
            data: dataDiaria,
            backgroundColor: "#0aaf62ff",
          },
        ],
      };

      const totalSemana = dataDiaria.reduce((acc, val) => acc + val, 0);

      setData({ chartData, totalSemana });
    };

    fetchData();
  }, [token, semanaSeleccionada]);

  return (
    <div className="container">
      {/* 🟩 Fila 1: Selector de semana + rango + total semanal */}
      <div className="row mb-3">
        <div className="col-md-6 d-flex align-items-center">
          <label htmlFor="semana" className="me-2 mb-0">
            Semana:
          </label>
          <input
            id="semana"
            type="week"
            value={semanaSeleccionada}
            onChange={(e) => setSemanaSeleccionada(e.target.value)}
            className="form-control w-auto"
          />
          <small className="text-muted ms-3">({rangoTexto})</small>
        </div>
      </div>

      {/* 🟦 Fila 2: Título del gráfico */}
      {data && (
        <div className="row mb-3">
          <div className="col">
            <h5 className="text-center fw-bold">{tituloGrafico}</h5>
          </div>
        </div>
      )}

      {/* 🟨 Fila 3: Gráfico o mensaje */}
      <div className="row">
        <div className="col barras d-flex justify-content-center">
          {contenidoGrafico}
        </div>
      </div>
    </div>
  );
};

export default BarChart;
