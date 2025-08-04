type Props = {
  visible: boolean;
  showClass: boolean;
  mensaje: string;
  onCerrar: () => void;
};

const ModalValidacion = ({ visible, showClass, mensaje, onCerrar }: Props) => {
  if (!visible) return null;

  return (
    <dialog
      className={`modal fade${showClass ? " show" : ""}`}
      tabIndex={-1}
      style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
      aria-modal="true"
      role="dialog"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Error de validación</h5>
          </div>
          <div className="modal-body">
            <p>{mensaje}</p>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCerrar}
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default ModalValidacion;
