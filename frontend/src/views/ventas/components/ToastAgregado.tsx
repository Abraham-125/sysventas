import { useEffect, useRef } from "react";
import { Toast } from "bootstrap";
import "./ToastAgregado.css";
type Props = {
  id: number;
  message: string;
  onClose: (id: number) => void;
};

const ToastAgregado: React.FC<Props> = ({ id, message, onClose }) => {
  const toastRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (toastRef.current) {
      const bsToast = new Toast(toastRef.current, {
        animation: true,
        autohide: true,
        delay: 3000,
      });
      bsToast.show();

      // Eliminar toast cuando termina
      toastRef.current.addEventListener("hidden.bs.toast", () => onClose(id));
    }
  }, [id, onClose]);

  return (
    <div
      ref={toastRef}
      className="toast fade"
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div className="toast-body">
        <strong className="titulo">Agregado</strong>
        <span className="mensaje"> {message}</span>
      </div>
    </div>
  );
};

export default ToastAgregado;
