type Props = {
  visible: boolean;
  showClass: boolean;
  onConfirmar: () => void;
};

const ModalConfirmacion = ({ visible, showClass, onConfirmar }: Props) => {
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
            <h5 className="modal-title">Venta generada</h5>
          </div>
          <div className="modal-body">
            <p>Se ha generado una nueva venta.</p>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-primary"
              onClick={onConfirmar}
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
};

export default ModalConfirmacion;
