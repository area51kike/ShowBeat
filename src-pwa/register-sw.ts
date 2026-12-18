import { register } from "register-service-worker";
import { Notify } from "quasar";

register(import.meta.env.QUASAR_SERVICE_WORKER_FILE, {
  registered(registration) {
    // Busca actualizaciones cada hora y cada vez que abres la app
    setInterval(() => void registration.update(), 60 * 60 * 1000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") void registration.update();
    });
  },
  updated() {
    Notify.create({
      message: "Hay una versión nueva de ShowBeat",
      color: "amber-8",
      position: "top",
      timeout: 0,
      actions: [
        {
          label: "Actualizar",
          color: "white",
          handler: () => window.location.reload()
        }
      ]
    });
  }
});
