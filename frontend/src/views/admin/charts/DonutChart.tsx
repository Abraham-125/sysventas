import { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";

// Utilidades compartidas
function getRangoSemanaISO(
  year: number,
  week: number
): { lunes: Date; domingo: Date } {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const monday = new Date(simple);
  monday.setDate(simple.getDate() - ((dow + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return { lunes: monday, domingo: sunday };
}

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

const PieChart = ({ token }: { token: string | null }) => {
  const [semanaSeleccionada, setSemanaSeleccionada] = useState<string>(() => {
    const hoy = new Date();
    const año = hoy.getFullYear();
    const semana = getISOWeek(hoy);
    return `${año}-W${semana.toString().padStart(2, "0")}`;
  });

  const [data, setData] = useState<any>(null);

  const [anio, semana] = semanaSeleccionada.split("-W").map(Number);
  const { lunes, domingo } = getRangoSemanaISO(anio, semana);

  const desde = lunes.toISOString().split("T")[0];
  const hasta = domingo.toISOString().split("T")[0];

  const rangoTexto = `${lunes.toLocaleDateString("es-CL", {
    day: "numeric",
    month: "short",
  })} – ${domingo.toLocaleDateString("es-CL", {
    day: "numeric",
    month: "short",
  })}`;

  const tituloGrafico = `Semana ${semana}`;

  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch(
        `http://localhost:3001/api/ventas/por-cajero?desde=${desde}&hasta=${hasta}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const result = await res.json();

      const chartData = {
        labels: result.map((v: any) => v.nombre), // ✅ correcto
        datasets: [
          {
            label: "Ventas por categoría",
            data: result.map((v: any) => v.total),
            backgroundColor: ["#FF6384", "#36A2EB", "#FFCE56", "#4BC0C0"],
          },
        ],
      };

      setData(chartData);
    };

    fetchData();
  }, [token, desde, hasta]);

  return (
    <div className="container">
      {/* Selector de semana */}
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

      {/* Título */}
      {data && (
        <div className="row mb-3">
          <div className="col">
            <h5 className="text-center fw-bold">{tituloGrafico}</h5>
          </div>
        </div>
      )}

      {/* Gráfico */}
      <div className="row">
        <div className="col pie d-flex justify-content-center">
          {data ? (
            <Doughnut data={data} />
          ) : (
            <p>Cargando ventas por categoría...</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default PieChart;
