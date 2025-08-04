type Props = {
  visible: boolean;
  showClass: boolean;
  total: number;
  montoEfectivo: string;
  setMontoEfectivo: (valor: string) => void;
  onCancelar: () => void;
  onConfirmar: () => void;
};

const ModalEfectivo = ({
  visible,
  showClass,
  total,
  montoEfectivo,
  setMontoEfectivo,
  onCancelar,
  onConfirmar,
}: Props) => {
  const vuelto = Number(montoEfectivo) - total;
  const esValido = !isNaN(vuelto) && vuelto >= 0;

  return (
    <div className={`modal ${visible ? "d-block" : "d-none"}`}>
      <div className={`modal-dialog ${showClass ? "show" : ""}`}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Pago en Efectivo</h5>
            <button className="btn-close" onClick={onCancelar}></button>
          </div>
          <div className="modal-body">
            <label htmlFor="monto">Monto recibido</label>
            <input
              id="monto"
              type="number"
              className="form-control"
              value={montoEfectivo}
              onChange={(e) => setMontoEfectivo(e.target.value)}
              autoFocus
            />
            <div className="mt-3">
              <strong>Total a pagar: </strong>
              {total.toLocaleString("es-CL", {
                style: "currency",
                currency: "CLP",
              })}
            </div>
            <div className="mt-2">
              <strong>Vuelto: </strong>
              {esValido
                ? vuelto.toLocaleString("es-CL", {
                    style: "currency",
                    currency: "CLP",
                  })
                : "Monto insuficiente"}
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onCancelar}>
              Cancelar
            </button>
            <button
              className="btn btn-primary"
              onClick={onConfirmar}
              disabled={!esValido}
            >
              Confirmar Pago
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default ModalEfectivo;
