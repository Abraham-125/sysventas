import { useState } from "react";
import ModalEfectivo from "./ModalEfectivo";

const ModalEfectivoTest = () => {
  const [visible, setVisible] = useState(true);
  const [showClass, setShowClass] = useState(true);
  const [montoEfectivo, setMontoEfectivo] = useState("");

  const total = 15000;

  return (
    <div>
      <button onClick={() => setVisible(true)}>Abrir Modal</button>
      <ModalEfectivo
        visible={visible}
        showClass={showClass}
        total={total}
        montoEfectivo={montoEfectivo}
        setMontoEfectivo={setMontoEfectivo}
        onCancelar={() => setVisible(false)}
        onConfirmar={() => alert("Venta confirmada")}
      />
    </div>
  );
};

export default ModalEfectivoTest;
